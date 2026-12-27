"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Hint } from "@/components/shared/hint"
import { isWithin, NAV_LABEL, NAV_ROW } from "../nav-row"

type NavLinkProps = { href: string; icon: ReactNode; label: string }

export function NavLink({ href, icon, label }: NavLinkProps) {
  const isCurrent = isWithin(usePathname(), href)
  return (
    <Hint text={label} side="right" onlyIfCut>
      <Link href={href} aria-current={isCurrent ? "page" : undefined} className={NAV_ROW}>
        {icon}
        <span className={NAV_LABEL}>{label}</span>
      </Link>
    </Hint>
  )
}
