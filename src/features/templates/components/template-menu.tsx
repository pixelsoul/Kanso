"use client"

import { Users } from "lucide-react"
import { ManageMenu } from "@/components/shared/manage-menu"
import { DropdownMenuCheckboxItem } from "@/components/ui/dropdown-menu"
import { useAction } from "@/hooks/use-action"
import { deleteTemplate, updateTemplate } from "../actions"
import type { TemplateData } from "../queries"

export function TemplateMenu({ template }: { template: TemplateData }) {
  const update = useAction(updateTemplate)
  const remove = useAction(deleteTemplate)
  const templateId = template.id

  return (
    <ManageMenu
      kind="template"
      name={template.name}
      deleteWarning="Boards made from it stay as they are."
      isRenaming={update.isPending}
      onRename={(name, close) => update.run({ templateId, name }, { onSuccess: close })}
      onDelete={() => remove.run({ templateId })}
    >
      <DropdownMenuCheckboxItem
        checked={template.isShared}
        onCheckedChange={(isShared) => update.run({ templateId, isShared })}
      >
        <Users /> Share with everyone
      </DropdownMenuCheckboxItem>
    </ManageMenu>
  )
}
