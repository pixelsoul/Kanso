import { startRepeating } from "@/lib/repeat"
import { deliverEmails } from "./deliver"

/** Looks for emails to send. Several servers can do so at once. */
export const startEmailWorker = () => startRepeating("email", 10_000, deliverEmails)
