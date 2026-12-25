import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { db } from "@/db"
import * as schema from "@/db/schema"
import { claimServer } from "@/features/people/service"
import { APP_NAME } from "./app"
import { env } from "./env"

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
  },
  databaseHooks: { user: { create: { after: ({ id }) => claimServer(id) } } },
})
