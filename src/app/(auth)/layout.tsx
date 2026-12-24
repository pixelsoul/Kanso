import { APP_NAME } from "@/lib/app"

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-muted/40 p-6">
      <p className="text-2xl font-semibold">{APP_NAME}</p>
      <div className="w-full max-w-md">{children}</div>
    </main>
  )
}
