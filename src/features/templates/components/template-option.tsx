import type { ReactNode } from "react"
import { RadioCard } from "@/components/shared/radio-card"
import type { BoardSetup } from "../board-setup"
import { SetupPreview } from "./setup-preview"

type TemplateOptionProps = {
  id: string
  name: string
  setup: BoardSetup
  defaultChecked?: boolean
  /** Whose it is, if not the user's own. */
  ownerName?: string
  /** Shown in the corner. Not part of the choice, so clicking it doesn't choose the template. */
  menu?: ReactNode
}

export function TemplateOption({
  id,
  name,
  setup,
  defaultChecked,
  ownerName,
  menu,
}: TemplateOptionProps) {
  return (
    <div className="relative *:first:pr-14">
      <RadioCard name="template" value={id} title={name} defaultChecked={defaultChecked}>
        {ownerName && <span className="mb-1.5 block">By {ownerName}</span>}
        <SetupPreview columns={setup.columns} labels={setup.labels} />
      </RadioCard>
      {menu && <div className="absolute top-3 right-3">{menu}</div>}
    </div>
  )
}
