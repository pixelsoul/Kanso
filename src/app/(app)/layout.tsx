import { Suspense } from "react"
import { NavContent } from "@/features/navigation/components/nav-content"
import { SideNav } from "@/features/navigation/components/side-nav"
import { TopBar } from "@/features/navigation/components/top-bar"

export default function AppLayout({ children }: LayoutProps<"/">) {
  const nav = (
    <Suspense>
      <NavContent />
    </Suspense>
  )
  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      <TopBar>{nav}</TopBar>
      <SideNav>{nav}</SideNav>
      <main className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto">{children}</main>
    </div>
  )
}
