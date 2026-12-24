import { AppHeader } from "@/components/app-header"

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <AppHeader />
      <main className="relative flex min-h-0 flex-1 flex-col overflow-y-auto">{children}</main>
    </>
  )
}
