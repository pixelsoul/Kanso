import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "@/db"
import * as schema from "@/db/schema"
import { RESET_EMAIL_MINUTES, sendResetEmail } from "@/features/auth/account-emails"
import { confirmNewAccount } from "@/features/auth/email-address-service"
import { claimServer } from "@/features/people/service"
import { APP_NAME } from "./app"
import { env } from "./env"

async function setUpAccount({ id, email }: { id: string; email: string }) {
  await claimServer(id)
  await confirmNewAccount(id, email)
}

export const auth = betterAuth({
  appName: APP_NAME,
  baseURL: env.APP_URL,
  secret: env.BETTER_AUTH_SECRET,
  trustedOrigins: env.TRUSTED_ORIGINS,
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: env.DISABLE_SIGNUPS,
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: RESET_EMAIL_MINUTES * 60,
    sendResetPassword: ({ user, token }) => sendResetEmail(user.id, token),
  },
  databaseHooks: { user: { create: { after: setUpAccount } } },
})
