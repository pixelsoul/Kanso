"use client"

import { useId, type ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type FormDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  submitLabel: string
  isPending: boolean
  onSubmit: (data: FormData) => void
  className?: string
  children: ReactNode
}

/** A dialog holding one short form. Its fields unmount when it closes, so they start fresh. */
export function FormDialog({
  open,
  onOpenChange,
  title,
  description,
  submitLabel,
  isPending,
  onSubmit,
  className,
  children,
}: FormDialogProps) {
  const formId = useId()
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={className} {...(description ? {} : { "aria-describedby": undefined })}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <form
          id={formId}
          className="grid gap-6"
          onSubmit={(event) => {
            event.preventDefault()
            // React also passes this on to a form this dialog was opened from, submitting both.
            event.stopPropagation()
            onSubmit(new FormData(event.currentTarget))
          }}
        >
          {children}
        </form>
        <DialogFooter>
          <Button type="submit" form={formId} disabled={isPending}>
            {submitLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
