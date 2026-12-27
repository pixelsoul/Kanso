import type { Metadata } from "next"
import { Suspense } from "react"
import { PageSkeleton } from "@/components/shared/page-skeleton"
import { CalendarNav } from "@/features/calendar/components/calendar-nav"
import { FeedButton } from "@/features/calendar/components/feed-button"
import { MonthAgenda } from "@/features/calendar/components/month-agenda"
import { MonthGrid } from "@/features/calendar/components/month-grid"
import { groupByDay } from "@/features/calendar/group-by-day"
import { describeMonth, parseMonth } from "@/features/calendar/month"
import { getFeedToken, listCardsDueBetween } from "@/features/calendar/queries"
import { feedUrl } from "@/features/calendar/urls"
import { requireUser } from "@/lib/session"

type Props = PageProps<"/calendar">

export const metadata: Metadata = { title: "Calendar" }

export default function CalendarPage({ searchParams }: Props) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <CalendarContent searchParams={searchParams} />
    </Suspense>
  )
}

async function CalendarContent({ searchParams }: Pick<Props, "searchParams">) {
  const user = await requireUser()
  const month = parseMonth((await searchParams).month)
  const { title, previous, next, days } = describeMonth(month)
  const [cards, token] = await Promise.all([
    listCardsDueBetween(user.id, days[0], days[days.length - 1]),
    getFeedToken(user.id),
  ])
  const cardsByDay = groupByDay(cards)

  return (
    // At least as tall as the screen, so the weeks can share all of it.
    <div className="flex shrink-0 grow flex-col gap-8 px-page py-8">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="text-3xl font-semibold">{title}</h1>
        <CalendarNav previous={previous} next={next} />
        <div className="ml-auto">
          <FeedButton url={token && feedUrl(token)} />
        </div>
      </div>
      <div className="hidden grow flex-col md:flex">
        <MonthGrid month={month} days={days} cardsByDay={cardsByDay} />
      </div>
      <div className="md:hidden">
        <MonthAgenda month={month} cardsByDay={cardsByDay} />
      </div>
    </div>
  )
}
