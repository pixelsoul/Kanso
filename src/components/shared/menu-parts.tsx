"use client"

import { createContext, use, type ComponentProps, type ReactNode } from "react"
import * as context from "@/components/ui/context-menu"
import * as dropdown from "@/components/ui/dropdown-menu"

/**
 * Options that work in both a "…" menu and a right-click menu, so the two always offer the same.
 * They follow the kind of menu they are in.
 */
const MenuKindContext = createContext<"dropdown" | "context">("dropdown")

export const MenuKind = MenuKindContext.Provider

const useIsContext = () => use(MenuKindContext) === "context"

export function MenuItem(props: ComponentProps<typeof dropdown.DropdownMenuItem>) {
  return useIsContext() ? (
    <context.ContextMenuItem {...props} />
  ) : (
    <dropdown.DropdownMenuItem {...props} />
  )
}

export function MenuCheckboxItem(props: ComponentProps<typeof dropdown.DropdownMenuCheckboxItem>) {
  return useIsContext() ? (
    <context.ContextMenuCheckboxItem {...props} />
  ) : (
    <dropdown.DropdownMenuCheckboxItem {...props} />
  )
}

export function MenuRadioGroup(props: ComponentProps<typeof dropdown.DropdownMenuRadioGroup>) {
  return useIsContext() ? (
    <context.ContextMenuRadioGroup {...props} />
  ) : (
    <dropdown.DropdownMenuRadioGroup {...props} />
  )
}

export function MenuRadioItem(props: ComponentProps<typeof dropdown.DropdownMenuRadioItem>) {
  return useIsContext() ? (
    <context.ContextMenuRadioItem {...props} />
  ) : (
    <dropdown.DropdownMenuRadioItem {...props} />
  )
}

export function MenuSeparator() {
  return useIsContext() ? <context.ContextMenuSeparator /> : <dropdown.DropdownMenuSeparator />
}

type SubmenuProps = {
  /** An icon and a name. */
  label: ReactNode
  disabled?: boolean
  children: ReactNode
}

const SUBMENU_SIZE = "max-h-[min(24rem,90dvh)] max-w-72 min-w-44 overflow-y-auto"

export function Submenu({ label, disabled, children }: SubmenuProps) {
  return useIsContext() ? (
    <context.ContextMenuSub>
      <context.ContextMenuSubTrigger disabled={disabled}>{label}</context.ContextMenuSubTrigger>
      <context.ContextMenuPortal>
        <context.ContextMenuSubContent className={SUBMENU_SIZE}>
          {children}
        </context.ContextMenuSubContent>
      </context.ContextMenuPortal>
    </context.ContextMenuSub>
  ) : (
    <dropdown.DropdownMenuSub>
      <dropdown.DropdownMenuSubTrigger disabled={disabled}>{label}</dropdown.DropdownMenuSubTrigger>
      <dropdown.DropdownMenuPortal>
        <dropdown.DropdownMenuSubContent className={SUBMENU_SIZE}>
          {children}
        </dropdown.DropdownMenuSubContent>
      </dropdown.DropdownMenuPortal>
    </dropdown.DropdownMenuSub>
  )
}
