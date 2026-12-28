import { createHash, randomBytes } from "node:crypto"

/** Keys are long and random, so a plain hash is enough to protect them. */
export const hashKey = (key: string) => createHash("sha256").update(key).digest("hex")

/** The start makes a leaked key easy to recognize. */
export const newKey = () => `kanso_${randomBytes(32).toString("base64url")}`
