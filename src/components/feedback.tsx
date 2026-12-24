import * as React from "react"
import { AnimatePresence, motion, useReducedMotion } from "motion/react"

import { CheckIcon, StarIcon } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/uistacks/textarea"
import { set, useStore } from "@/lib/store"

const WORDS = ["Very hard", "Hard", "Okay", "Easy", "Very easy"]

/** Asked right after sending: five stars, and a comment once there is a rating. Nothing is sent anywhere in the prototype. */
export function Feedback() {
  const S = useStore()
  const reduce = useReducedMotion()
  const [over, setOver] = React.useState(0)
  const { stars, comment, rated } = S.feedback
  const put = (p: Partial<typeof S.feedback>) => set({ feedback: { ...S.feedback, ...p } })
  const lit = over || stars
  return (
    <section id="feedback" aria-label="Feedback" className="mt-10 w-full max-w-md border-t pt-7">
      {rated ? (
        <p role="status" className="flex items-center justify-center gap-2 text-[15px] font-medium">
          <CheckIcon aria-hidden className="size-4.5 text-[#237a4b]" /> Thank you for your feedback
        </p>
      ) : (
        <>
          <h2 id="feedback-title" className="text-[15px] font-medium">How easy was it to create this campaign?</h2>
          <div role="radiogroup" aria-labelledby="feedback-title" className="mt-2 flex justify-center" onMouseLeave={() => setOver(0)}>
            {WORDS.map((word, i) => (
              <label key={word} title={word} className="cursor-pointer rounded-[10px] p-1.5 has-focus-visible:ring-2 has-focus-visible:ring-ring" onMouseEnter={() => setOver(i + 1)}>
                <input type="radio" name="stars" className="sr-only" aria-label={`${i + 1} of 5, ${word}`} checked={stars === i + 1} onChange={() => put({ stars: i + 1 })} />
                <StarIcon aria-hidden className={`size-7 transition-colors duration-150 ${i < lit ? "text-[#e8b04a] [&_path]:fill-current" : "text-[#c9c9ce]"}`} />
              </label>
            ))}
          </div>
          <p className="mt-1 h-5 text-[13px] text-muted-foreground">{lit ? WORDS[lit - 1] : ""}</p>
          <AnimatePresence initial={false}>
            {stars > 0 && (
              <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }} className="-mx-1 overflow-hidden px-1">
                <div className="grid gap-3 pt-3 pb-1 text-left">
                  <Textarea id="feedback-comment" aria-label="Comment" minRows={3} maxRows={8} placeholder={stars > 3 ? "What did you like? What can be better?" : "What was hard? What can be better?"} value={comment} onValueChange={(v) => put({ comment: v })} />
                  <Button variant="outline" className="justify-self-center" onClick={() => put({ rated: true })}>
                    Send feedback
                  </Button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </section>
  )
}
