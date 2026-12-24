import * as React from "react"
import { ActivityIcon, BookUserIcon, HistoryIcon, ChartColumnIcon, CreditCardIcon, FilesIcon, FlameIcon, MegaphoneIcon, PanelLeftIcon, PencilIcon, SearchIcon, SettingsIcon, ShieldCheckIcon, UsersIcon, XIcon } from "@/components/icons"
import { motion } from "motion/react"

import { AccountMenu } from "@/components/account-menu"
import { AnimatedSidebar, AnimatedSidebarClose, AnimatedSidebarContent, AnimatedSidebarFooter, AnimatedSidebarGroup, AnimatedSidebarGroupContent, AnimatedSidebarGroupLabel, AnimatedSidebarHeader, AnimatedSidebarMenu, AnimatedSidebarMenuButton, AnimatedSidebarMenuItem, AnimatedSidebarTrigger } from "@/components/beui/animated-sidebar"
import { useAnimatedSidebar, useAnimatedSidebarPanel } from "@/components/beui/animated-sidebar/context"
import { LABEL_ENTER_TRANSITION, LABEL_EXIT_TRANSITION, SIDEBAR_MORPH_TRANSITION } from "@/components/beui/animated-sidebar/motion"
import { LimitMeter } from "@/components/limit-meter"
import { Choice } from "@/components/common"
import { Button } from "@/components/ui/button"
import { W, go, plans, useStore, win } from "@/lib/store"
import { cn } from "@/lib/utils"
import logo from "@/logo.svg"

// The whole menu is shown as in the product. The items are placeholders, only Campaigns and Pricing open.
const NAV = [
  ["Send", [[MegaphoneIcon, "Campaigns"], [FilesIcon, "Templates"], [BookUserIcon, "Contacts"], [SearchIcon, "Find new contacts"]]],
  ["Insights", [[ChartColumnIcon, "Analytics"], [ActivityIcon, "Activity"], [HistoryIcon, "Events"]]],
  ["Deliverability", [[ShieldCheckIcon, "Deliverability"], [FlameIcon, "Warm-up"]]],
  ["Workspace", [[UsersIcon, "Team"], [CreditCardIcon, "Pricing"], [SettingsIcon, "Settings"]]],
] as [string, [React.ElementType, string][]][]

/** Leaves when the sidebar folds, the same way as the menu labels. */
function Fades({ className, children }: { className?: string; children: React.ReactNode }) {
  const { collapsed } = useAnimatedSidebarPanel()
  const { reduce } = useAnimatedSidebar()
  return (
    <motion.span initial={false} aria-hidden={collapsed} animate={{ opacity: collapsed ? 0 : 1, x: collapsed && !reduce ? -4 : 0 }} transition={reduce ? { duration: 0 } : collapsed ? LABEL_EXIT_TRANSITION : LABEL_ENTER_TRANSITION} className={cn("min-w-0 truncate", className)}>
      {children}
    </motion.span>
  )
}

const trigger = "size-9 rounded-[11px] text-muted-foreground transition-colors hover:text-foreground"

/** The page header of the site: the name on the left, quiet gray buttons on the right. */
export function Navbar() {
  useStore()
  const { isMobile } = useAnimatedSidebar()
  return (
    <div className="relative z-30 flex h-16 shrink-0 items-center gap-2 px-4 sm:px-6 xl:px-7">
      <span className="mr-auto flex items-center gap-2 text-[17px] font-medium tracking-[-0.03em]">
        <img src={logo} alt="" className="size-7" /> <span className="max-sm:hidden">Email Marketing</span>
      </span>
      {/* Only for comparing the two places of the daily limit in this prototype. */}
      {W.page === "campaign" && (
        <>
          <Choice label="Place of the daily limit" className="shrink-0 max-sm:[&_button]:px-2" value={W.limit} onChange={(limit) => win({ limit: limit as typeof W.limit })} items={[{ value: "bottom", label: "Version 1" }, { value: "top", label: "Version 2" }]} />
          {W.limit === "top" && <LimitMeter />}
        </>
      )}
      {isMobile && (
        <AnimatedSidebarTrigger className={cn(trigger, "bg-(--ctl) shadow-[var(--shadow-control)] hover:bg-(--ctl-hover)")}>
          <PanelLeftIcon aria-hidden="true" className="size-4.5" />
        </AnimatedSidebarTrigger>
      )}
    </div>
  )
}

function Inside() {
  const { isMobile, setOpenMobile, reduce } = useAnimatedSidebar()
  const { collapsed: folded } = useAnimatedSidebarPanel()
  const open = (page: typeof W.page) => {
    setOpenMobile(false)
    go(page)
  }
  return (
    <>
      {/* Everything on the left keeps its place: the center of each icon is 34px from the edge, which is the middle of the folded sidebar. */}
      <AnimatedSidebarHeader className="gap-3 px-2.5 pt-2.5 pb-1.5">
        {isMobile && (
          <div className="flex h-9 items-center justify-between pl-3 text-[15px] font-medium">
            Menu
            <AnimatedSidebarClose className="size-9 text-muted-foreground hover:bg-sidebar-accent">
              <XIcon aria-hidden="true" className="size-4.5" />
            </AnimatedSidebarClose>
          </div>
        )}
        {/* The fold button stands next to New campaign. When the sidebar is folded, there is no room beside it, so it moves above. */}
        <motion.div className="relative" initial={false} animate={{ paddingTop: folded ? 44 : 0, paddingRight: folded || isMobile ? 0 : 42 }} transition={reduce ? { duration: 0 } : SIDEBAR_MORPH_TRANSITION}>
          <Button size="lg" variant="outline" aria-label="New campaign" className="w-full justify-start! gap-2.5! overflow-hidden rounded-[12px]! px-4!" onClick={() => open("campaign")}>
            <PencilIcon className="shrink-0 text-muted-foreground" /> <Fades>New campaign</Fades>
          </Button>
          {!isMobile && (
            <motion.span className="absolute" initial={false} animate={{ top: folded ? 0 : 2, right: folded ? 6 : 0 }} transition={reduce ? { duration: 0 } : SIDEBAR_MORPH_TRANSITION}>
              <AnimatedSidebarTrigger className={cn(trigger, "hover:bg-sidebar-accent")}>
                <PanelLeftIcon aria-hidden="true" className="size-4.5" />
              </AnimatedSidebarTrigger>
            </motion.span>
          )}
        </motion.div>
      </AnimatedSidebarHeader>
      <AnimatedSidebarContent className="gap-1 px-1.5 pt-1 pb-3 [scrollbar-width:none]">
        {NAV.map(([title, items]) => (
          <AnimatedSidebarGroup key={title}>
            <AnimatedSidebarGroupLabel className="mb-0 px-[17px] text-[13px] font-medium tracking-[-0.01em] normal-case">{title}</AnimatedSidebarGroupLabel>
            <AnimatedSidebarGroupContent>
              <AnimatedSidebarMenu hoverPillClassName="rounded-[10px] bg-sidebar-accent" hoverPillContainerClassName="h-[34px]">
                {items.map(([Icon, name]) => (
                  <AnimatedSidebarMenuItem key={name}>
                    <AnimatedSidebarMenuButton
                      icon={<Icon className="size-4" />}
                      className="min-h-[34px] rounded-[10px] px-[14px] text-[13.5px] font-normal tracking-[-0.01em] text-[#2f2f33] aria-[current=page]:font-medium"
                      isActive={name === (W.page === "pricing" ? "Pricing" : "Campaigns")}
                      closeOnSelect={name === "Pricing" || name === "Campaigns"}
                      onSelect={name === "Pricing" ? () => plans() : name === "Campaigns" ? () => go("campaigns") : undefined}
                    >
                      {name}
                    </AnimatedSidebarMenuButton>
                  </AnimatedSidebarMenuItem>
                ))}
              </AnimatedSidebarMenu>
            </AnimatedSidebarGroupContent>
          </AnimatedSidebarGroup>
        ))}
      </AnimatedSidebarContent>
      <AnimatedSidebarFooter className="px-2.5 pt-1.5 pb-2.5">
        <AccountMenu>
          {(text, end) => (
            <>
              <Fades className="flex-1">{text}</Fades>
              <Fades className="shrink-0">{end}</Fades>
            </>
          )}
        </AccountMenu>
      </AnimatedSidebarFooter>
    </>
  )
}

/** A gray card that stands on the white page. */
export function AppSidebar() {
  useStore()
  return (
    <AnimatedSidebar variant="inset" ariaLabel="Main menu" className="gray text-sidebar-foreground max-md:w-72 max-md:bg-sidebar md:pt-1 md:pb-4" panelClassName="gray m-0 h-full rounded-[22px] bg-sidebar shadow-[var(--shadow-frame)]">
      <Inside />
    </AnimatedSidebar>
  )
}
