import Link from "next/link"
import { connection } from "next/server"
import { isEmailOn } from "@/features/email/queries"

/** Without email a person has to help, so then it only says who to ask. */
export async function ForgotPassword() {
  await connection()
  if (await isEmailOn()) {
    return (
      <Link
        href="/forgot-password"
        className="w-fit text-sm text-muted-foreground hover:text-foreground"
      >
        Forgot your password?
      </Link>
    )
  }
  return (
    <details className="text-sm text-muted-foreground">
      <summary className="w-fit cursor-pointer hover:text-foreground">
        Forgot your password?
      </summary>
      <p className="pt-2">Ask the person who runs this server to send you a reset link.</p>
    </details>
  )
}
