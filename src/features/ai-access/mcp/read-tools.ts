import { z } from "zod"
import { findCards, findCardsSchema } from "./find-cards"
import { getCard, getCardSchema } from "./get-card"
import { listActivity, listActivitySchema } from "./list-activity"
import { listProjects } from "./list-projects"
import type { AddTool } from "./tool"

export function addReadTools(add: AddTool) {
  add({
    name: "list_projects",
    title: "List projects",
    description:
      "Lists the projects with their members, labels, boards and columns, and who you are acting for. Start here: the other tools need these ids.",
    schema: z.object({}),
    writes: false,
    run: listProjects,
  })
  add({
    name: "find_cards",
    title: "Find cards",
    description:
      "Finds cards across all projects, 50 at a time. Every filter is optional and they add up. Archived cards are left out unless you ask for them. For overdue cards, set dueTo to yesterday and isDone to false.",
    schema: findCardsSchema,
    writes: false,
    run: findCards,
  })
  add({
    name: "get_card",
    title: "Read a card",
    description: "Reads one card in full: description, subtasks, comments and names of files.",
    schema: getCardSchema,
    writes: false,
    run: getCard,
  })
  add({
    name: "list_activity",
    title: "Read the activity log",
    description: "Lists who did what in a project, newest first, 50 at a time.",
    schema: listActivitySchema,
    writes: false,
    run: listActivity,
  })
}
