import { setCardArchived } from "@/features/cards/archive-service"
import { createComment } from "@/features/cards/comment-service"
import * as schemas from "@/features/cards/schemas"
import { createCard, moveCard, updateCard } from "@/features/cards/service"
import { createSubtask, updateSubtask } from "@/features/cards/subtask-service"
import { createLabelSchema, setCardLabelSchema } from "@/features/labels/schemas"
import { createLabel, setCardLabel } from "@/features/labels/service"
import { summarizeCard } from "./find-cards"
import type { AddTool } from "./tool"

/** Runs a change to a card, then shows the card as it is now. */
const thenShowCard =
  <Input extends { cardId: string }>(change: (userId: string, input: Input) => Promise<unknown>) =>
  async (userId: string, input: Input) => {
    await change(userId, input)
    return summarizeCard(userId, input.cardId)
  }

/** The same services as the app's own screens use. Nothing here deletes. */
export function addWriteTools(add: AddTool) {
  add({
    name: "create_card",
    title: "Add a card",
    description:
      "Adds a card to a column. Set assigneeId to null for nobody; if left out, the server's settings decide. It goes to the bottom of the column unless place is top. The description can have Markdown.",
    schema: schemas.createCardSchema,
    writes: true,
    run: async (userId, input) => summarizeCard(userId, (await createCard(userId, input)).id),
  })
  add({
    name: "update_card",
    title: "Change a card",
    description:
      "Changes the fields you give and leaves the others alone. A new description replaces the whole old one, so read the card first to keep what is there. It can have Markdown. Null clears dueDate or assigneeId.",
    schema: schemas.updateCardSchema,
    writes: true,
    overwrites: true,
    run: thenShowCard(updateCard),
  })
  add({
    name: "move_card",
    title: "Move a card",
    description:
      "Moves a card to a column of the same board. It goes before the card in beforeCardId, or to the bottom if that is null. Moving it to a column with isDone finishes the card.",
    schema: schemas.moveCardSchema,
    writes: true,
    run: thenShowCard(moveCard),
  })
  add({
    name: "set_card_archived",
    title: "Archive a card",
    description:
      "Takes a card off its board and keeps it in the archive, or puts it back in the column it was in. Nothing on it is lost.",
    schema: schemas.setCardArchivedSchema,
    writes: true,
    run: thenShowCard(setCardArchived),
  })
  add({
    name: "set_card_label",
    title: "Label a card",
    description: "Puts one of the project's labels on a card, or takes it off.",
    schema: setCardLabelSchema,
    writes: true,
    run: thenShowCard(setCardLabel),
  })
  add({
    name: "create_label",
    title: "Create a label",
    description: "Creates a label in a project. Check that it has no fitting one already.",
    schema: createLabelSchema,
    writes: true,
    run: createLabel,
  })
  add({
    name: "add_comment",
    title: "Comment on a card",
    description:
      "Adds a comment in the name of the person you act for, marked as made through you. Others on the card may be notified. It can have Markdown.",
    schema: schemas.createCommentSchema,
    writes: true,
    run: createComment,
  })
  add({
    name: "add_subtask",
    title: "Add a subtask",
    description: "Adds a subtask to the end of a card's list.",
    schema: schemas.createSubtaskSchema,
    writes: true,
    run: createSubtask,
  })
  add({
    name: "set_subtask_done",
    title: "Check off a subtask",
    description: "Checks off a subtask, or unchecks it. Read the card for the ids of its subtasks.",
    schema: schemas.updateSubtaskSchema,
    writes: true,
    run: updateSubtask,
  })
}
