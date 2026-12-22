import { Link, createFileRoute } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { Brand } from '@/components/brand'
import { HazriGrid, MarkKey } from '@/components/hazri-grid'
import { classrooms, defaultClassId, type Classroom } from '@/data/fixtures'
import { formatDate, getToday, schoolDays } from '@/lib/dates'
import { useSchool } from '@/lib/school-store'
import { cn } from '@/lib/utils'

export const Route = createFileRoute('/')({
  loader: () => ({ today: getToday() }),
  component: Home,
})

const spineCloth: Record<Classroom['cloth'], string> = {
  green: 'bg-cloth-green text-white',
  navy: 'bg-cloth-navy text-white',
  maroon: 'bg-cloth-maroon text-white',
  mustard: 'bg-mustard text-foreground',
}
const spineHeights = [
  'md:h-80',
  'md:h-96',
  'md:h-[21rem]',
  'md:h-[23rem]',
  'md:h-[19rem]',
  'md:h-[22rem]',
  'md:h-96',
  'md:h-[20rem]',
]

function Home() {
  const { today } = Route.useLoaderData()
  const { studentsIn } = useSchool()
  const heroStudents = studentsIn(defaultClassId).slice(0, 5)
  const sample = studentsIn(defaultClassId)[1]
  const heroClass = classrooms.find(({ id }) => id === defaultClassId)

  return (
    <>
      <div className="cloth bg-cloth-green text-white">
        <header className="mx-auto flex max-w-content items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Brand />
          <Link
            to="/panel"
            search={{ class: defaultClassId }}
            className="hidden rounded-sm font-semibold underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-mustard sm:block"
          >
            Teacher panel
          </Link>
        </header>

        <section className="mx-auto grid max-w-content gap-10 px-4 pt-10 sm:px-6 lg:grid-cols-[5fr_6fr] lg:gap-14 lg:pt-16">
          <div className="lg:pb-24">
            <h1 className="title-wide text-[2.75rem] leading-[1.02] sm:text-6xl">
              Class ka poora register, ab online
            </h1>
            <p className="mt-6 max-w-[34rem] text-lg leading-relaxed text-white/85">
              Jo kaam teacher copy aur paper par likhte hain, woh yahan hota
              hai. Apni class kholein, students ki details likhein aur roz ki
              hazri lagayein.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Link
                to="/panel"
                search={{ class: defaultClassId }}
                className="inline-flex h-12 items-center gap-2 rounded-md bg-mustard px-6 text-base font-bold text-foreground transition-transform outline-none hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-cloth-green active:translate-y-0 motion-reduce:transition-none"
              >
                Teacher panel kholein
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <a
                href="#classes"
                className="rounded-sm font-semibold underline decoration-white/40 underline-offset-4 outline-none hover:decoration-white focus-visible:ring-2 focus-visible:ring-mustard"
              >
                Apni class chunein
              </a>
            </div>
          </div>

          <div className="-mb-16 self-end rounded-t-lg rounded-b-sm bg-card text-card-foreground shadow-[0_24px_48px_-20px_rgb(8_32_25/0.55)] lg:-mb-20">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 px-4 pt-4 pb-2">
              <h2 className="text-xl font-bold">{heroClass?.name} ki hazri</h2>
              <p className="text-sm text-muted-foreground">
                Khaane ko dabakar dekhein
              </p>
            </div>
            <HazriGrid
              students={heroStudents}
              days={schoolDays(today, 4)}
              caption={`${heroClass?.name} ki hazri ka sample`}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
              <MarkKey />
              <p className="text-sm text-muted-foreground">Sample data</p>
            </div>
          </div>
        </section>
      </div>

      <main>
        <section
          id="classes"
          className="mx-auto max-w-content scroll-mt-6 px-4 pt-32 pb-20 sm:px-6 lg:pt-40"
        >
          <h2 className="title-wide text-3xl sm:text-4xl">
            Apni class ka register uthaein
          </h2>
          <p className="mt-3 max-w-reading text-lg text-muted-foreground">
            Har class ka alag register hai, aur us par class teacher ka naam
            likha hai.
          </p>
          <ul className="mt-10 flex flex-col gap-1.5 md:flex-row md:items-end md:gap-2 md:border-b-8 md:border-[#8d6b45]">
            {classrooms.map((classroom, index) => (
              <li key={classroom.id} className="md:flex-1">
                <Link
                  to="/panel"
                  search={{ class: classroom.id }}
                  className={cn(
                    'cloth flex items-center justify-between gap-4 rounded-sm px-5 py-3.5 transition-transform duration-200 outline-none hover:translate-x-2 focus-visible:ring-3 focus-visible:ring-ink focus-visible:ring-offset-2 motion-reduce:transition-none md:flex-col md:rounded-b-none md:px-0 md:py-5 md:hover:translate-x-0 md:hover:-translate-y-4',
                    spineCloth[classroom.cloth],
                    spineHeights[index],
                  )}
                >
                  <span className="text-xl font-bold md:rotate-180 md:text-2xl md:[writing-mode:vertical-rl]">
                    {classroom.name}
                  </span>
                  <span className="text-right text-sm opacity-90 md:rotate-180 md:text-base md:[writing-mode:vertical-rl]">
                    {classroom.teacher}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {sample && (
          <section className="border-t bg-card">
            <div className="mx-auto grid max-w-content gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[6fr_5fr] lg:items-center lg:gap-16">
              <dl className="order-last border-t-2 border-rule lg:order-first">
                {[
                  ['Naam', sample.name],
                  ['Walid / guardian', sample.guardian],
                  ['Roll number', String(sample.roll)],
                  ['Date of birth', formatDate(sample.dob)],
                  ['Phone', sample.phone],
                  ['Pata', sample.address],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="grid grid-cols-[8.5rem_1fr] items-end border-b border-rule sm:grid-cols-[11rem_1fr]"
                  >
                    <dt className="border-r-2 border-margin-line/60 py-3 text-sm text-muted-foreground">
                      {label}
                    </dt>
                    <dd className="pt-3 pb-1.5 pl-4 font-ink text-lg leading-snug text-ink sm:text-xl">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
              <div>
                <h2 className="title-wide text-3xl sm:text-4xl">
                  Har student ka apna page
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                  Ghar ka pata, guardian ka number, date of birth aur zaroori
                  baatein ek hi jagah. Naam ya roll number likhein aur student
                  ka page khul jata hai.
                </p>
                <Link
                  to="/panel"
                  search={{ class: defaultClassId }}
                  className="mt-6 inline-flex items-center gap-2 rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  Students ki list dekhein
                  <ArrowRight aria-hidden="true" className="size-4" />
                </Link>
              </div>
            </div>
          </section>
        )}
      </main>

      <footer className="cloth bg-cloth-green text-white">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 px-4 py-8 sm:px-6">
          <Brand />
          <p className="text-sm text-white/80">Teachers ka online register</p>
        </div>
      </footer>
    </>
  )
}
