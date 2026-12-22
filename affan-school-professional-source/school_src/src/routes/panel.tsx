import {
  Link,
  Outlet,
  createFileRoute,
  useLocation,
  useNavigate,
} from '@tanstack/react-router'
import { ChevronDown } from 'lucide-react'
import { Brand } from '@/components/brand'
import { classrooms, defaultClassId } from '@/data/fixtures'
import { getToday } from '@/lib/dates'
import { useSchool } from '@/lib/school-store'

export const Route = createFileRoute('/panel')({
  validateSearch: (search: Record<string, unknown>): { class: string } => ({
    class:
      classrooms.find(({ id }) => id === search.class)?.id ?? defaultClassId,
  }),
  loader: () => ({ today: getToday() }),
  head: () => ({ meta: [{ title: 'Teacher panel | Affan Education System' }] }),
  component: PanelLayout,
})

const tabClass =
  'rounded-t-md px-5 py-3 font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-inset sm:px-7'
const activeTab = { className: 'bg-card text-foreground' }
const inactiveTab = {
  className: 'bg-white/12 text-white hover:bg-white/22',
}

function PanelLayout() {
  const { class: classId } = Route.useSearch()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const { studentsIn } = useSchool()
  const classroom = classrooms.find(({ id }) => id === classId) ?? classrooms[0]

  return (
    <div className="min-h-svh pb-16">
      <div className="cloth bg-cloth-green text-white">
        <header className="mx-auto max-w-content px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <Brand />
            <label className="flex items-center gap-3 max-sm:w-full">
              <span className="shrink-0 text-sm">Class badlein</span>
              <span className="relative max-sm:flex-1">
                <select
                  value={classId}
                  onChange={(event) =>
                    void navigate({
                      to: pathname.includes('/hazri')
                        ? '/panel/hazri'
                        : '/panel',
                      search: { class: event.target.value },
                    })
                  }
                  className="h-11 w-full appearance-none rounded-md border border-white/40 bg-white/10 pr-10 pl-3 text-base font-semibold outline-none focus-visible:ring-2 focus-visible:ring-mustard"
                >
                  {classrooms.map(({ id, name, teacher }) => (
                    <option key={id} value={id} className="text-foreground">
                      {name}, {teacher}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none absolute top-3.5 right-3 size-4"
                />
              </span>
            </label>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-6 pt-6">
            <div className="pb-5">
              <h1 className="title-wide text-4xl sm:text-5xl">
                {classroom.name}
              </h1>
              <p className="mt-2 text-white/85">
                Class teacher: {classroom.teacher}, {studentsIn(classId).length}{' '}
                students
              </p>
            </div>
            <nav aria-label="Register ke pages" className="flex gap-1.5">
              <Link
                to="/panel"
                search={{ class: classId }}
                activeOptions={{ exact: true }}
                className={tabClass}
                activeProps={activeTab}
                inactiveProps={inactiveTab}
              >
                Students
              </Link>
              <Link
                to="/panel/hazri"
                search={{ class: classId }}
                className={tabClass}
                activeProps={activeTab}
                inactiveProps={inactiveTab}
              >
                Hazri
              </Link>
            </nav>
          </div>
        </header>
      </div>

      <main className="mx-auto max-w-content sm:px-6">
        <div className="bg-card shadow-[0_18px_40px_-28px_rgb(8_32_25/0.6)] sm:rounded-b-lg">
          <p
            role="note"
            className="border-b border-rule bg-highlight px-4 py-2.5 text-sm sm:px-6"
          >
            <strong>Yeh demo hai.</strong> Yahan likha data abhi save nahi hota,
            page refresh karne par sample data wapas aa jata hai. Asli students
            ki details abhi na likhein.
          </p>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
