import { connection } from "next/server"
import { env } from "@/lib/env"
import { AuthLink } from "./auth-link"

export async function SignUpLink() {
  // Read the setting when the page is opened, not when the image was built.
  await connection()
  if (env.DISABLE_SIGNUPS) return null
  return <AuthLink href="/sign-up">Create an account</AuthLink>
}
