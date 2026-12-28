"use client"

import { ChoiceSelect } from "@/components/shared/choice-select"
import { Button } from "@/components/ui/button"
import { useAction } from "@/hooks/use-action"
import { useToday } from "@/hooks/use-today"
import { updateServerSettings } from "../actions"

const nameOf = (zone: string) => zone.replaceAll("_", " ")

type TimeZoneFieldProps = { timeZone: string; zones: string[] }

export function TimeZoneField({ timeZone, zones }: TimeZoneFieldProps) {
  const { run, isPending } = useAction(updateServerSettings)
  // The server doesn't know the reader's time zone, so the button waits for the browser.
  const isInBrowser = useToday() !== null
  const own = isInBrowser ? Intl.DateTimeFormat().resolvedOptions().timeZone : timeZone

  return (
    <div className="grid gap-4 rounded-xl border p-5">
      <div className="grid gap-1">
        <p className="font-medium">Time zone</p>
        <p className="text-sm text-muted-foreground">
          Decides when a day begins for automations about due dates.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <ChoiceSelect
          label="Time zone"
          options={zones.map((id) => ({ id, name: nameOf(id) }))}
          value={timeZone}
          placeholder={nameOf(timeZone)}
          onChange={(chosen) => run({ timeZone: chosen })}
          className="w-full sm:w-72"
        />
        {own !== timeZone && (
          <Button variant="outline" disabled={isPending} onClick={() => run({ timeZone: own })}>
            Use {nameOf(own)}
          </Button>
        )}
      </div>
    </div>
  )
}
