import { useState } from 'react'
import { createFileRoute, getRouteApi } from '@tanstack/react-router'
import { Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { MarkInk } from '@/components/hazri-grid'
import { StudentForm } from '@/components/student-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import type { Student } from '@/data/fixtures'
import { formatDate, schoolDays, weekday } from '@/lib/dates'
import { useSchool } from '@/lib/school-store'

export const Route = createFileRoute('/panel/')({
  component: StudentsPage,
})

const panelRoute = getRouteApi('/panel')

function StudentsPage() {
  const { class: classId } = panelRoute.useSearch()
  // A new class starts with a fresh search box.
  return <StudentsRegister key={classId} classId={classId} />
}

function StudentsRegister({ classId }: { classId: string }) {
  const school = useSchool()
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [mode, setMode] = useState<'view' | 'edit' | 'add'>('view')
  const [selectedId, setSelectedId] = useState<string>()

  const students = school.studentsIn(classId)
  const selected = students.find(({ id }) => id === selectedId)
  const needle = query.trim().toLowerCase()
  const visible = students.filter(
    ({ name, guardian, roll }) =>
      name.toLowerCase().includes(needle) ||
      guardian.toLowerCase().includes(needle) ||
      String(roll) === needle,
  )
  const nextRoll = Math.max(0, ...students.map(({ roll }) => roll)) + 1

  function show(student: Student) {
    setSelectedId(student.id)
    setMode('view')
    setOpen(true)
  }

  function add() {
    setSelectedId(undefined)
    setMode('add')
    setOpen(true)
  }

  function remove(student: Student) {
    setOpen(false)
    school.removeStudent(student.id)
    toast(`${student.name} ko register se hata diya`, {
      action: {
        label: 'Wapas layein',
        onClick: () => school.restoreStudent(student),
      },
    })
  }

  return (
    <section aria-label="Students ki list">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <div className="relative w-full sm:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 left-3 size-4 text-muted-foreground"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Student dhoondein"
            placeholder="Naam ya roll number likhein"
            className="h-11 pl-9"
          />
        </div>
        <Button size="lg" className="h-11 max-sm:w-full" onClick={add}>
          <Plus aria-hidden="true" />
          Student add karein
        </Button>
      </div>

      {visible.length > 0 ? (
        <table className="w-full table-fixed border-collapse border-t-2 border-rule text-left">
          <caption className="sr-only">Is class ke students</caption>
          <thead>
            <tr className="h-11 border-b-2 border-rule text-sm">
              <th
                scope="col"
                className="w-14 border-r-2 border-margin-line/60 text-center font-semibold sm:w-20"
              >
                Roll
              </th>
              <th scope="col" className="px-4 font-semibold">
                Naam
              </th>
              <th
                scope="col"
                className="hidden px-4 font-semibold md:table-cell"
              >
                Walid / guardian
              </th>
              <th
                scope="col"
                className="hidden w-44 px-4 font-semibold sm:table-cell"
              >
                Phone
              </th>
              <th
                scope="col"
                className="hidden w-40 px-4 font-semibold lg:table-cell"
              >
                Date of birth
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.map((student) => (
              <tr
                key={student.id}
                className="relative h-14 border-b border-rule transition-colors hover:bg-ink/5"
              >
                <td className="border-r-2 border-margin-line/60 text-center text-muted-foreground tabular-nums">
                  {student.roll}
                </td>
                <th scope="row" className="px-4 py-2 font-semibold">
                  <button
                    type="button"
                    onClick={() => show(student)}
                    className="block max-w-full truncate text-left outline-none after:absolute after:inset-0 focus-visible:after:ring-2 focus-visible:after:ring-ink focus-visible:after:ring-inset"
                  >
                    {student.name}
                  </button>
                  <span className="block truncate text-sm font-normal text-muted-foreground md:hidden">
                    {student.guardian}
                  </span>
                </th>
                <td className="hidden truncate px-4 md:table-cell">
                  {student.guardian}
                </td>
                <td className="hidden px-4 tabular-nums sm:table-cell">
                  {student.phone || 'Nahi likha'}
                </td>
                <td className="hidden px-4 tabular-nums lg:table-cell">
                  {student.dob ? formatDate(student.dob) : 'Nahi likha'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="border-t-2 border-rule px-4 py-16 text-center">
          <h2 className="text-xl font-bold">
            {students.length ? 'Koi student nahi mila' : 'Register khaali hai'}
          </h2>
          <p className="mt-2 text-muted-foreground">
            {students.length
              ? 'Naam ki spelling dekhein ya roll number se dhoondein.'
              : 'Pehla student add karke register shuru karein.'}
          </p>
          <Button
            variant="outline"
            className="mt-5 h-11"
            onClick={students.length ? () => setQuery('') : add}
          >
            {students.length ? 'Poori list dekhein' : 'Student add karein'}
          </Button>
        </div>
      )}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="w-full gap-2 overflow-y-auto bg-card sm:max-w-md">
          {mode === 'view' && selected && (
            <StudentDetails
              student={selected}
              onEdit={() => setMode('edit')}
              onRemove={() => remove(selected)}
            />
          )}
          {(mode === 'add' || (mode === 'edit' && selected)) && (
            <>
              <SheetHeader className="p-5 pr-12">
                <SheetTitle className="text-2xl font-bold">
                  {mode === 'add' ? 'Naya student' : 'Details badlein'}
                </SheetTitle>
                <SheetDescription>
                  Star (*) wale khaane bharna zaroori hai.
                </SheetDescription>
              </SheetHeader>
              <StudentForm
                key={selected?.id ?? 'new'}
                student={selected}
                nextRoll={nextRoll}
                takenRolls={students
                  .filter(({ id }) => id !== selected?.id)
                  .map(({ roll }) => roll)}
                onSave={(input) => {
                  if (selected) {
                    school.updateStudent(selected.id, input)
                    setMode('view')
                    toast.success('Details badal di gayin')
                  } else {
                    school.addStudent(classId, input)
                    setQuery('')
                    setOpen(false)
                    toast.success(`${input.name} ko register mein add kiya`)
                  }
                }}
                onCancel={() => (selected ? setMode('view') : setOpen(false))}
              />
            </>
          )}
        </SheetContent>
      </Sheet>
    </section>
  )
}

function StudentDetails({
  student,
  onEdit,
  onRemove,
}: {
  student: Student
  onEdit: () => void
  onRemove: () => void
}) {
  const { today } = panelRoute.useLoaderData()
  const { getMark } = useSchool()
  const days = schoolDays(today, 6)
  const openDay = days[days.length - 1]
  const details = [
    ['Walid / guardian', student.guardian],
    ['Phone', student.phone],
    ['Date of birth', student.dob && formatDate(student.dob)],
    ['Pata', student.address],
    ['Admission number', student.admissionNo],
    ['Zaroori baat', student.notes],
  ]

  return (
    <>
      <SheetHeader className="p-5 pr-12">
        <SheetTitle className="text-2xl leading-tight font-bold">
          {student.name}
        </SheetTitle>
        <SheetDescription>Roll number {student.roll}</SheetDescription>
      </SheetHeader>
      <dl className="border-t-2 border-rule">
        {details.map(([label, value]) => (
          <div
            key={label}
            className="grid grid-cols-[8.5rem_1fr] border-b border-rule"
          >
            <dt className="border-r-2 border-margin-line/60 py-3 pl-5 text-sm text-muted-foreground">
              {label}
            </dt>
            <dd className="min-w-0 px-4 py-2.5 font-medium break-words">
              {value || (
                <span className="font-normal text-muted-foreground">
                  Nahi likha
                </span>
              )}
            </dd>
          </div>
        ))}
      </dl>
      <div className="px-5 py-4">
        <h3 className="font-bold">Pichhle 6 din ki hazri</h3>
        <ul className="mt-3 grid grid-cols-6 border border-rule">
          {days.map((day) => (
            <li
              key={day}
              className="border-l border-rule pt-1.5 text-center first:border-l-0"
            >
              <span className="block text-xs text-muted-foreground">
                {weekday(day)} {Number(day.slice(8))}
              </span>
              <span className="grid h-11 place-items-center">
                <MarkInk mark={getMark(student.id, day, openDay)} />
                {!getMark(student.id, day, openDay) && (
                  <span className="sr-only">khaali</span>
                )}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto flex gap-3 p-5">
        <Button size="lg" className="h-11 flex-1" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          Details badlein
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="h-11 text-destructive hover:text-destructive"
          onClick={onRemove}
        >
          <Trash2 aria-hidden="true" />
          Hatayein
        </Button>
      </div>
    </>
  )
}
