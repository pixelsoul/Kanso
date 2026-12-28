import { Fragment, type ReactNode } from "react"
import { format, parseISO } from "date-fns"
import { PRIORITY_DISPLAY } from "@/features/cards/priorities"
import type { ActivityEvent } from "../events"

/** Writes a sentence in which everything filled in stands out. */
const say = (texts: TemplateStringsArray, ...values: string[]): ReactNode =>
  texts.map((text, index) => (
    <Fragment key={index}>
      {text}
      {index < values.length && (
        <strong className="font-medium text-foreground">{values[index]}</strong>
      )}
    </Fragment>
  ))

const day = (date: string) => format(parseISO(date), "MMM d, yyyy")

/** What someone did, to follow their name. */
export function EventText({ event }: { event: ActivityEvent }) {
  return <>{describe(event)}</>
}

function describe(event: ActivityEvent): ReactNode {
  switch (event.type) {
    case "project.created":
      return "created the project"
    case "project.imported":
      return "imported the project"
    case "project.renamed":
      return say`renamed the project from ${event.from} to ${event.to}`
    case "member.joined":
      return "joined the project"
    case "member.left":
      return "left the project"
    case "member.removed":
      return say`removed ${event.name} from the project`
    case "member.role":
      return event.role === "admin"
        ? say`made ${event.name} a project admin`
        : say`made ${event.name} a regular member`
    case "invite.created":
      return "created an invite link"
    case "invite.deleted":
      return "turned off the invite link"
    case "label.created":
      return say`created the label ${event.name}`
    case "label.renamed":
      return say`renamed the label ${event.from} to ${event.to}`
    case "label.recolored":
      return say`changed the color of the label ${event.name}`
    case "label.deleted":
      return say`deleted the label ${event.name}`
    case "board.created":
      return "created the board"
    case "board.imported":
      return "imported the board"
    case "board.renamed":
      return say`renamed the board from ${event.from} to ${event.to}`
    case "board.descriptions":
      return event.isShown ? "turned descriptions on cards on" : "turned descriptions on cards off"
    case "board.deleted":
      return "deleted the board"
    case "automation.created":
      return say`added the automation ${event.rule}`
    case "automation.changed":
      return say`changed an automation to ${event.rule}`
    case "automation.switched":
      return event.isOn
        ? say`turned on the automation ${event.rule}`
        : say`turned off the automation ${event.rule}`
    case "automation.deleted":
      return say`deleted the automation ${event.rule}`
    case "column.created":
      return say`added the column ${event.name}`
    case "column.renamed":
      return say`renamed the column ${event.from} to ${event.to}`
    case "column.recolored":
      return say`changed the color of the column ${event.name}`
    case "column.moved":
      return say`moved the column ${event.name}`
    case "column.done":
      return event.isDone
        ? say`marked the column ${event.name} as done`
        : say`marked the column ${event.name} as not done`
    case "column.archived":
      return say`archived all cards in ${event.name}`
    case "column.deleted":
      return say`deleted the column ${event.name}`
    case "card.created":
      return say`created the card in ${event.column}`
    case "card.moved":
      return say`moved the card from ${event.from} to ${event.to}`
    case "card.renamed":
      return say`changed the title from ${event.from} to ${event.to}`
    case "card.described":
      return "changed the description"
    case "card.priority":
      return say`changed the priority from ${PRIORITY_DISPLAY[event.from].label} to ${PRIORITY_DISPLAY[event.to].label}`
    case "card.due":
      if (!event.to) return "removed the due date"
      return event.from
        ? say`changed the due date from ${day(event.from)} to ${day(event.to)}`
        : say`set the due date to ${day(event.to)}`
    case "card.assigned":
      if (!event.to) return say`unassigned ${event.from ?? "the card"}`
      return event.from
        ? say`changed the assignee from ${event.from} to ${event.to}`
        : say`assigned the card to ${event.to}`
    case "card.labeled":
      return say`added the label ${event.name}`
    case "card.unlabeled":
      return say`removed the label ${event.name}`
    case "card.archived":
      return "archived the card"
    case "card.restored":
      return "restored the card from the archive"
    case "card.deleted":
      return say`deleted the card from ${event.column}`
    case "subtask.created":
      return say`added the subtask ${event.name}`
    case "subtask.done":
      return event.isDone
        ? say`checked off the subtask ${event.name}`
        : say`unchecked the subtask ${event.name}`
    case "subtask.deleted":
      return say`deleted the subtask ${event.name}`
    case "comment.created":
      return "commented"
    case "comment.deleted":
      return "deleted a comment"
    case "file.created":
      return say`attached ${event.name}`
    case "file.deleted":
      return say`deleted the file ${event.name}`
  }
}
