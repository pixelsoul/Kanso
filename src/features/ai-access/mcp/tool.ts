import type { McpServer } from "@modelcontextprotocol/server"
import type { z } from "zod"
import { actVia } from "@/features/activity/via"
import { messageOf } from "@/lib/errors"
import type { KeyHolder } from "../queries"

type Tool<Schema extends z.ZodObject> = {
  name: string
  title: string
  /** For the AI: when to use it, and what the input can't say for itself. */
  description: string
  schema: Schema
  /** Whether it changes anything. Keys that can only read don't get these tools. */
  writes: boolean
  /** Whether it replaces something that can't be brought back. */
  overwrites?: boolean
  run: (userId: string, input: z.output<Schema>) => Promise<unknown>
}

/** Returns a function that adds tools to the server, acting for whoever the key belongs to. */
export const toolAdder =
  (server: McpServer, { userId, name: app, canWrite }: KeyHolder) =>
  <Schema extends z.ZodObject>(tool: Tool<Schema>) => {
    if (tool.writes && !canWrite) return
    // An AI that makes up a field should hear about it, instead of it being left out quietly.
    const schema = tool.schema.strict()
    server.registerTool(
      tool.name,
      {
        title: tool.title,
        description: tool.description,
        inputSchema: schema,
        annotations: {
          readOnlyHint: !tool.writes,
          destructiveHint: tool.overwrites ?? false,
          openWorldHint: false,
        },
      },
      async (input: unknown) => {
        try {
          const valid = schema.parse(input) as z.output<Schema>
          const result = await actVia(app, () => tool.run(userId, valid))
          return answer(JSON.stringify(result ?? "Done."))
        } catch (error) {
          return { ...answer(messageOf(error, "mcp")), isError: true }
        }
      },
    )
  }

export type AddTool = ReturnType<typeof toolAdder>

const answer = (text: string) => ({ content: [{ type: "text" as const, text }] })
