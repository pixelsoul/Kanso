"use client"

import { useState, type FormEvent } from "react"
import { useEditorState, type Editor } from "@tiptap/react"
import { Link } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { toLinkTarget } from "../link-target"
import { ToolbarButton } from "./toolbar-button"

/** Makes a link of the selected text, or changes the link the cursor is in. */
export function LinkButton({ editor }: { editor: Editor }) {
  const [isOpen, setIsOpen] = useState(false)
  const current = useEditorState({
    editor,
    selector: ({ editor }) => editor.getAttributes("link").href as string | undefined,
  })

  function save(address: string) {
    setIsOpen(false)
    const isNew = current === undefined && editor.state.selection.empty
    const link = { type: "link", attrs: { href: address } }
    if (isNew)
      editor
        .chain()
        .focus()
        .insertContent({ type: "text", text: address, marks: [link] })
        .run()
    else editor.chain().focus().extendMarkRange("link").setLink({ href: address }).run()
  }

  function remove() {
    setIsOpen(false)
    editor.chain().focus().extendMarkRange("link").unsetLink().run()
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <ToolbarButton label="Link" icon={Link} isActive={current !== undefined} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-80">
        <LinkForm address={current ?? ""} onSave={save} onRemove={current && remove} />
      </PopoverContent>
    </Popover>
  )
}

type LinkFormProps = {
  address: string
  onSave: (address: string) => void
  onRemove?: (() => void) | ""
}

function LinkForm({ address, onSave, onRemove }: LinkFormProps) {
  const [typed, setTyped] = useState(address)
  const target = toLinkTarget(typed)

  function submit(event: FormEvent) {
    event.preventDefault()
    // React also tells the forms this is drawn in, although it is not inside them on the page.
    event.stopPropagation()
    if (target) onSave(target)
  }

  return (
    <form className="grid gap-3" onSubmit={submit}>
      <Input
        autoFocus
        aria-label="Address"
        placeholder="https://example.com"
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
      />
      <div className="flex gap-2">
        <Button type="submit" size="sm" disabled={!target}>
          Save link
        </Button>
        {onRemove && (
          <Button variant="ghost" size="sm" onClick={onRemove}>
            Remove
          </Button>
        )}
      </div>
    </form>
  )
}
