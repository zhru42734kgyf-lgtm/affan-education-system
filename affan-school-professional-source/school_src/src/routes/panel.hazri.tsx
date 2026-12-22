import { useMemo, useState } from "react";
import {
  Link,
  createFileRoute,
  getRouteApi,
  useBlocker,
} from "@tanstack/react-router";
import { CheckCheck, Save } from "lucide-react";
import { toast } from "sonner";
import { HazriGrid, MarkKey } from "@/components/hazri-grid";
import { Button } from "@/components/ui/button";
import type { Mark } from "@/data/fixtures";
import { formatDate, schoolDays, weekday } from "@/lib/dates";
import { useSchool } from "@/lib/school-store";

export const Route = createFileRoute("/panel/hazri")({
  component: HazriPage,
});

const panelRoute = getRouteApi("/panel");
const markKey = (studentId: string, date: string) => `${studentId}|${date}`;

function HazriPage() {
  const { class: classId } = panelRoute.useSearch();
  const { today } = panelRoute.useLoaderData();
  const { studentsIn, getMark, saveMarks } = useSchool();
  const [selectedDate, setSelectedDate] = useState(
    () => schoolDays(today, 1)[0] ?? today,
  );
  const [draftMarks, setDraftMarks] = useState<Record<string, Mark>>({});
  const students = studentsIn(classId);
  const days = schoolDays(selectedDate, 6);
  const openDay = days[days.length - 1];

  const currentMark = (studentId: string, date: string) =>
    draftMarks[markKey(studentId, date)] ?? getMark(studentId, date);
  const changes = useMemo(
    () =>
      Object.entries(draftMarks).map(([key, mark]) => {
        const [studentId, date] = key.split("|");
        return { studentId, date, mark };
      }),
    [draftMarks],
  );
  const marks = students.map(({ id }) => currentMark(id, openDay));
  const count = (mark: Mark) => marks.filter((value) => value === mark).length;
  const blankStudents = students.filter(
    (student) => !currentMark(student.id, openDay),
  );

  useBlocker({
    shouldBlockFn: () =>
      changes.length > 0 &&
      !window.confirm(
        "Unsaved hazri changes hain. Is page se bahar jana chahte hain?",
      ),
    enableBeforeUnload: () => changes.length > 0,
  });

  function changeMark(studentId: string, date: string, mark: Mark) {
    const key = markKey(studentId, date);
    setDraftMarks((current) => {
      const next = { ...current };
      if (getMark(studentId, date) === mark) delete next[key];
      else next[key] = mark;
      return next;
    });
  }

  function changeDate(date: string) {
    if (!date) return;
    if (
      changes.length &&
      !window.confirm("Unsaved hazri changes discard karein?")
    )
      return;
    setDraftMarks({});
    setSelectedDate(schoolDays(date, 1)[0] ?? date);
  }

  async function saveAttendance() {
    if (!changes.length) return;
    if (
      !window.confirm(
        `${changes.length} attendance changes ${formatDate(openDay)} ke liye save karein?`,
      )
    )
      return;
    try {
      await saveMarks(changes);
      setDraftMarks({});
      toast.success(`${changes.length} attendance records save ho gaye`);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Attendance save nahi hui.",
      );
    }
  }

  function markRemainingPresent() {
    setDraftMarks((current) => {
      const next = { ...current };
      for (const student of blankStudents)
        next[markKey(student.id, openDay)] = "P";
      return next;
    });
    if (blankStudents.length) {
      toast(
        `${blankStudents.length} students Present ke liye select hue. Save dabayein.`,
      );
    }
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
        <Button asChild variant="outline" className="mt-5">
          <Link to="/panel" search={{ class: classId }}>
            Students par jayein
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <section aria-label="Hazri">
      <div className="flex flex-wrap items-end justify-between gap-4 px-4 py-5 sm:px-6">
        <div>
          <label
            htmlFor="attendance-date"
            className="block text-sm font-semibold"
          >
            Attendance date
          </label>
          <input
            id="attendance-date"
            type="date"
            value={selectedDate}
            max={today}
            onChange={(event) => changeDate(event.target.value)}
            className="mt-1 h-11 rounded-md border bg-background px-3 text-lg font-bold tabular-nums"
          />
          <p aria-live="polite" className="mt-2 text-sm tabular-nums">
            {weekday(openDay)}, {formatDate(openDay)} · {count("P")} present,{" "}
            {count("A")} absent, {count("L")} leave,{" "}
            {students.length - count("P") - count("A") - count("L")} baaki
          </p>
          {changes.length > 0 && (
            <p
              role="status"
              className="mt-1 text-sm font-medium text-amber-700"
            >
              {changes.length} unsaved change{changes.length === 1 ? "" : "s"}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2 max-sm:w-full">
          <Button
            type="button"
            variant="outline"
            className="h-11 max-sm:flex-1"
            disabled={blankStudents.length === 0}
            onClick={markRemainingPresent}
          >
            <CheckCheck aria-hidden="true" />
            Baaki sab Present
          </Button>
          <Button
            type="button"
            className="h-11 max-sm:flex-1"
            disabled={changes.length === 0}
            onClick={() => void saveAttendance()}
          >
            <Save aria-hidden="true" />
            Changes save karein
          </Button>
        </div>
      </div>
      <div className="overflow-x-auto border-t-2 border-rule">
        <HazriGrid
          students={students}
          days={days}
          caption="Pichhle 6 school dinon ki hazri"
          getMark={currentMark}
          onMarkChange={changeMark}
        />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <MarkKey />
        <p className="text-sm text-muted-foreground">
          Status change karke review karein, phir save confirm karein.
        </p>
      </div>
    </section>
  );
}
