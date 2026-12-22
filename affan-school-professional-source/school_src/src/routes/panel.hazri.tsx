import { Link, createFileRoute, getRouteApi } from '@tanstack/react-router'
import { CheckCheck } from 'lucide-react'
import { toast } from 'sonner'
import { HazriGrid, MarkKey } from '@/components/hazri-grid'
import { Button } from '@/components/ui/button'
import { formatDate, schoolDays, weekday } from '@/lib/dates'
import { useSchool } from '@/lib/school-store'

export const Route = createFileRoute('/panel/hazri')({
  component: HazriPage,
})

const panelRoute = getRouteApi('/panel')

function HazriPage() {
  const { class: classId } = panelRoute.useSearch()
  const { today } = panelRoute.useLoaderData()
  const { studentsIn, getMark, fillPresent, clearMarks } = useSchool()
  const students = studentsIn(classId)
  const days = schoolDays(today, 6)
  const openDay = days[days.length - 1]

  const marks = students.map(({ id }) => getMark(id, openDay, openDay))
  const count = (mark: 'P' | 'A' | 'L') =>
    marks.filter((value) => value === mark).length
  const blankIds = students
    .filter((_, index) => !marks[index])
    .map(({ id }) => id)

  function fillRest() {
    fillPresent(blankIds, openDay)
    toast.success(`${blankIds.length} students ko Present lagaya`, {
      action: {
        label: 'Wapas karein',
        onClick: () => clearMarks(blankIds, openDay),
      },
    })
  }

  if (students.length === 0) {
    return (
      <div className="px-4 py-16 text-center">
        <h2 className="text-xl font-bold">
          Is class mein koi student nahi hai
        </h2>
        <p className="mt-2 text-muted-foreground">
          Hazri lagane se pehle student add karein.
        </p>
        <Button asChild variant="outline" className="mt-5 h-11">
          <Link to="/panel" search={{ class: classId }}>
            Students par jayein
          </Link>
        </Button>
      </div>
    )
  }

  return (
    <section aria-label="Hazri">
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <div>
          <h2 className="text-xl font-bold">
            {weekday(openDay)}, {formatDate(openDay)}
          </h2>
          <p aria-live="polite" className="mt-1 tabular-nums">
            {count('P')} present, {count('A')} absent, {count('L')} leave,{' '}
            {blankIds.length} baaki
          </p>
        </div>
        <Button
          size="lg"
          className="h-11 max-sm:w-full"
          disabled={blankIds.length === 0}
          onClick={fillRest}
        >
          <CheckCheck aria-hidden="true" />
          {blankIds.length === 0
            ? 'Hazri poori ho gayi'
            : 'Baaki sab ko Present lagayein'}
        </Button>
      </div>
      <div className="border-t-2 border-rule">
        <HazriGrid
          students={students}
          days={days}
          caption="Pichhle 6 school dinon ki hazri"
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <MarkKey />
        <p className="text-sm text-muted-foreground">
          Khaana dabane se nishaan badalta hai.
        </p>
      </div>
    </section>
  )
}
