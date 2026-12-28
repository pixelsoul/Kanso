"use client"

import { useState } from "react"
import { RichTextField } from "@/features/rich-text/components/rich-text-field"
import { StartWriting } from "@/features/rich-text/components/start-writing"

type NewCardDescriptionProps = {
  isDisabled: boolean
  onChange: (description: string) => void
  onSubmit: () => void
}

/** A single line until someone wants to write, as most cards start with just a title. */
export function NewCardDescription(props: NewCardDescriptionProps) {
  const [isWriting, setIsWriting] = useState(false)
  if (!isWriting) {
    return (
      <StartWriting disabled={props.isDisabled} onClick={() => setIsWriting(true)}>
        Description (optional)
      </StartWriting>
    )
  }
  return <RichTextField label="Description" placeholder="Description (optional)" {...props} />
}
