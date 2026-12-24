import { ImportProjectButton } from "@/features/transfer/components/import-project-button"
import { CreateProjectButton } from "./create-project-button"

type GreetingProps = { name: string; hasProjects: boolean }

export function Greeting({ name, hasProjects }: GreetingProps) {
  const [firstName] = name.trim().split(/\s+/)
  return (
    <div className="flex flex-col items-start justify-center gap-6 py-2">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold break-words sm:text-4xl">
          Hi, {firstName} <span aria-hidden>👋</span>
        </h1>
        <p className="text-lg text-muted-foreground">
          {hasProjects
            ? "What are you up to today?"
            : "Create your first project, then add boards to it."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <CreateProjectButton />
        <ImportProjectButton />
      </div>
    </div>
  )
}
