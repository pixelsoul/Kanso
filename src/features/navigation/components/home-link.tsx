import Link from "next/link"
import { SquareKanban } from "lucide-react"
import { APP_NAME } from "@/lib/app"
import { NAV_LABEL } from "../nav-row"

export function HomeLink() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-semibold">
      <SquareKanban className="size-5" /> <span className={NAV_LABEL}>{APP_NAME}</span>
    </Link>
  )
}
