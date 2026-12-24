import { TodayDate } from "@/components/shared/today-date"
import { ImportProjectButton } from "@/features/transfer/components/import-project-button"
import { CreateProjectButton } from "./create-project-button"

type GreetingProps = { name: string; hasProjects: boolean }

export function Greeting({ name, hasProjects }: GreetingProps) {
  const [firstName] = name.trim().split(/\s+/)
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
      <div className="grid gap-2">
        <h1 className="text-3xl font-semibold break-words sm:text-4xl">Hi, {firstName}</h1>
        <p className="text-lg text-muted-foreground">
          {hasProjects ? <TodayDate /> : "Create your first project, then add boards to it."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <ImportProjectButton />
        <CreateProjectButton />
      </div>
    </div>
  )
}
