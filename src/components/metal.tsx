import * as React from "react"
import { METAL_BADGE_DEFAULTS, MetalFx, createInstance, destroyInstance, isMetalFxSupported, setSharedPreset, type MaskFn } from "metal-fx"

/** Liquid metal from libraries.dev/metal (metal-fx, MIT). All badges share one WebGL picture, each cuts its own shape out of it.
    Where WebGL is not available, the still gradient from globals.css stays. */
function useMetal(mask: (canvas: HTMLCanvasElement) => MaskFn | null, shaderScale: number, opacity: number, deps: unknown[] = []) {
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => {
    const canvas = ref.current
    const m = canvas && mask(canvas)
    if (!canvas || !m || !isMetalFxSupported()) return
    // Layout size: windows and menus open with a scale, which must not count.
    const { offsetWidth: w, offsetHeight: h } = canvas
    if (!w || !h) return
    setSharedPreset("chromatic", "light")
    const i = createInstance({ hostCanvas: canvas, cssWidth: w, cssHeight: h, cornerRadius: 0, kind: "pill", shaderScale, opacityMul: opacity, mask: m, paused: matchMedia("(prefers-reduced-motion: reduce)").matches })
    // Badges in a long list that is scrolled away do not need new frames.
    const io = new IntersectionObserver(([e]) => (i.visible = e.isIntersecting))
    io.observe(canvas)
    return () => {
      io.disconnect()
      destroyInstance(i)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
  return ref
}

const num = (e: Element, k: string) => +(e.getAttribute(k) || 0)
/** Draws the lines of an SVG icon, so that the metal stays only inside them. */
const lines = (svg: SVGSVGElement): MaskFn => {
  // The engine keeps only what one drawing call covers, so all the lines go into one path.
  const all = new Path2D()
  for (const e of svg.querySelectorAll("path, circle, ellipse, rect")) {
    const p = new Path2D(e.tagName === "path" ? e.getAttribute("d")! : undefined)
    if (e.tagName === "circle") p.arc(num(e, "cx"), num(e, "cy"), num(e, "r"), 0, 7)
    if (e.tagName === "ellipse") p.ellipse(num(e, "cx"), num(e, "cy"), num(e, "rx"), num(e, "ry"), 0, 0, 7)
    if (e.tagName === "rect") p.roundRect(num(e, "x"), num(e, "y"), num(e, "width"), num(e, "height"), num(e, "rx"))
    all.addPath(p)
  }
  return (ctx, w) => {
    ctx.save()
    ctx.scale(w / 24, w / 24)
    ctx.lineWidth = 2.3
    ctx.lineCap = ctx.lineJoin = "round"
    ctx.stroke(all)
    ctx.restore()
  }
}

/** The AI icon made of metal. Its color comes from MetalPaint, the moving light from the shader. */
export function MetalIcon({ children }: { children: React.ReactNode }) {
  // The shape is read again only when the icon itself changes.
  const icon = React.isValidElement<{ icon?: unknown }>(children) ? children : null
  const ref = useMetal((c) => {
    const svg = c.parentElement!.querySelector("svg")
    return svg && !svg.classList.contains("animate-spin") ? lines(svg) : null
  }, 0.4, 0.8, [icon?.type, icon?.props.icon])
  return (
    <span className="relative isolate flex">
      {children}
      <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full" />
    </span>
  )
}

const SIZE = 36
const RADIUS = 11
/** Our plate against the 25 px height of MetalBadge, which all its measures are set for. */
const K = SIZE / 25
const plate: MaskFn = (ctx, w, h, dpr) => {
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, RADIUS * dpr)
  ctx.fill()
}
/** MetalBadge ("New") from metal-fx with an icon in place of the word: white fill, metal rim, white light under a dark label.
    MetalBadge itself takes only text, so its layers are repeated here with its own numbers. Only for the main feature. */
export function MetalPlate({ children }: { children: React.ReactNode }) {
  const { core, glow, metalOpacity, shaderScale } = METAL_BADGE_DEFAULTS
  const soft = `inset 0 0 ${8.333 * K}px rgb(255 255 255 / ${glow})`
  return (
    <span aria-hidden className="metal-plate shrink-0">
      <MetalFx preset="chromatic" theme="light" strength={metalOpacity} shaderScale={shaderScale} mask={plate} glowMode="ring" borderRadius={RADIUS} paused={matchMedia("(prefers-reduced-motion: reduce)").matches} style={{ background: "#fff", borderRadius: RADIUS }}>
        <span className="relative grid place-items-center text-[#323232] [&_svg]:relative [&_svg]:size-5" style={{ width: SIZE, height: SIZE }}>
          <span className="absolute inset-0 rounded-[11px]" style={{ opacity: core.a, background: `radial-gradient(ellipse ${core.size}% ${core.size}% at 50% 50%, #fff ${core.r}%, transparent ${Math.min(100, core.r + core.blur)}%)` }} />
          <span className="absolute inset-0 rounded-[11px]" style={{ boxShadow: `${soft}, ${soft}, inset 0 0 0 ${0.833 * K}px rgb(255 255 255 / 0.5), inset 0 ${0.833 * K}px rgb(255 255 255 / 0.78)` }} />
          {children}
        </span>
      </MetalFx>
    </span>
  )
}

const TAG = 26
/** It stands 6px inside a button with a corner of 10, so its own corner is smaller. */
const TAG_RADIUS = 6
const tag: MaskFn = (ctx, w, h, dpr) => {
  ctx.beginPath()
  ctx.roundRect(0, 0, w, h, TAG_RADIUS * dpr)
  ctx.fill()
}
/** The same MetalBadge with a longer text: the original is 45 px wide and has room only for "New". */
export function MetalTag({ children }: { children: string }) {
  const { glow, metalOpacity, shaderScale } = METAL_BADGE_DEFAULTS
  const k = TAG / 25
  const soft = `inset 0 0 ${8.333 * k}px rgb(255 255 255 / ${glow})`
  return (
    <span className="metal-plate shrink-0 rounded-[6px]!">
      <MetalFx preset="chromatic" theme="light" strength={metalOpacity} shaderScale={shaderScale} mask={tag} glowMode="ring" borderRadius={TAG_RADIUS} paused={matchMedia("(prefers-reduced-motion: reduce)").matches} style={{ background: "#fff", borderRadius: TAG_RADIUS }}>
        <span className="relative flex items-center px-2.5 text-[13px] leading-none font-semibold tracking-[-0.015em] whitespace-nowrap text-[#323232]" style={{ height: TAG }}>
          {/* The white light follows the whole text, so that its ends stay readable too. */}
          <span className="absolute inset-x-2 inset-y-[5px] rounded-[6px] bg-white blur-[4px]" />
          <span className="absolute inset-x-1.5 inset-y-1 rounded-[6px] bg-white/60 blur-[5px]" />
          <span className="absolute inset-0 rounded-[6px]" style={{ boxShadow: `${soft}, ${soft}, inset 0 0 0 ${0.833 * k}px rgb(255 255 255 / 0.5), inset 0 ${0.833 * k}px rgb(255 255 255 / 0.78)` }} />
          <span className="relative">{children}</span>
        </span>
      </MetalFx>
    </span>
  )
}

/** The ring of the metal button from metal-fx, for the AI button while the big block is closed. */
export const MetalRing = ({ children }: { children: React.ReactNode }) => (
  <MetalFx preset="chromatic" theme="light" className="shrink-0" paused={matchMedia("(prefers-reduced-motion: reduce)").matches}>
    {children}
  </MetalFx>
)

/** Light and dark bands of steel. The lines of the AI icons are painted with them. */
export const MetalPaint = () => (
  <svg aria-hidden className="absolute size-0">
    <linearGradient id="metal-ai" gradientUnits="userSpaceOnUse" x1="2" y1="2" x2="22" y2="22">
      {["#2c3d5e", "#78accb", "#44598a", "#97c6dd", "#34476d"].map((c, i) => (
        <stop key={c} offset={i / 4} stopColor={c} />
      ))}
    </linearGradient>
  </svg>
)
