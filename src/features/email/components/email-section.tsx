"use client"

import { useState } from "react"
import { SettingsSection } from "@/components/shared/settings-section"
import { Button } from "@/components/ui/button"
import type { EmailSetup } from "../queries"
import { EmailSettingsDialog } from "./email-settings-dialog"
import { EmailStatus } from "./email-status"

export function EmailSection({ setup }: { setup: EmailSetup | null }) {
  const [isOpen, setIsOpen] = useState(false)
  return (
    <SettingsSection
      title="Email"
      description="Lets people hear about their cards without having the app open."
      action={
        <Button variant={setup ? "outline" : "default"} onClick={() => setIsOpen(true)}>
          {setup ? "Change" : "Set up email"}
        </Button>
      }
    >
      {setup && <EmailStatus setup={setup} />}
      <EmailSettingsDialog setup={setup} open={isOpen} onOpenChange={setIsOpen} />
    </SettingsSection>
  )
}
