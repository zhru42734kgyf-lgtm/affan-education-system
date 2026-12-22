import { useMemo, useState } from "react";
import { createFileRoute, getRouteApi } from "@tanstack/react-router";
import { Download, Printer, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDate } from "@/lib/dates";
import { useSchool } from "@/lib/school-store";

export const Route = createFileRoute("/panel/reports")({
  component: ReportsPage,
});

const panelRoute = getRouteApi("/panel");

function firstOfMonth(date: string) {
  return `${date.slice(0, 7)}-01`;
}

function csvCell(value: string | number) {
  return `"${String(value).replaceAll('"', '""')}"`;
}

function ReportsPage() {
  const { classes, students, attendance } = useSchool();
  const { today } = panelRoute.useLoaderData();
  const [startDate, setStartDate] = useState(firstOfMonth(today));
  const [endDate, setEndDate] = useState(today);
  const [classId, setClassId] = useState("");
  const [section, setSection] = useState("");
  const [query, setQuery] = useState("");

  const selectedClass = classes.find((classroom) => classroom.id === classId);
  const sections = classes
    .filter((classroom) => !classId || classroom.name === selectedClass?.name)
    .map(({ section: name }) => name);
  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase();
    const studentMap = new Map(
      students.map((student) => [student.id, student]),
    );
    const classMap = new Map(
      classes.map((classroom) => [classroom.id, classroom]),
    );
    return attendance
      .filter(
        (record) =>
          record.date >= startDate &&
          record.date <= endDate &&
          record.date <= today,
      )
      .flatMap((record) => {
        const student = studentMap.get(record.studentId);
        const classroom = student ? classMap.get(student.classId) : undefined;
        if (!student || !classroom) return [];
        if (classId && classroom.id !== classId) return [];
        if (section && classroom.section !== section) return [];
        if (
          needle &&
          ![
            student.name,
            student.admissionNo,
            student.guardianPhone,
            student.fatherName,
            String(student.roll),
          ].some((value) => value.toLocaleLowerCase().includes(needle))
        )
          return [];
        return [{ ...record, student, classroom }];
      })
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) ||
          a.classroom.name.localeCompare(b.classroom.name) ||
          a.student.roll - b.student.roll,
      );
  }, [
    attendance,
    classes,
    classId,
    endDate,
    query,
    section,
    startDate,
    students,
    today,
  ]);

  const totals = filtered.reduce(
    (result, record) => {
      result[record.mark] += 1;
      return result;
    },
    { P: 0, A: 0, L: 0 },
  );
  const recorded = totals.P + totals.A + totals.L;
  const percentage = recorded ? Math.round((totals.P / recorded) * 100) : 0;
  const savedDays = new Set(filtered.map(({ date }) => date)).size;

  function exportCsv() {
    if (!filtered.length) return;
    const rows = [
      [
        "Date",
        "Class",
        "Section",
        "Roll",
        "Student",
        "Admission number",
        "Status",
      ],
      ...filtered.map((record) => [
        record.date,
        record.classroom.name,
        record.classroom.section,
        record.student.roll,
        record.student.name,
        record.student.admissionNo,
        record.mark === "P"
          ? "Present"
          : record.mark === "A"
            ? "Absent"
            : "Leave",
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(
      new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" }),
    );
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `affan-attendance-${startDate}-to-${endDate}.csv`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section aria-labelledby="reports-heading" className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="reports-heading" className="text-2xl font-bold">
            Attendance reports
          </h2>
          <p className="mt-1 text-muted-foreground">
            Saved attendance only. Future days are not counted as absent.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => window.print()}
          >
            <Printer aria-hidden="true" /> Print
          </Button>
          <Button type="button" onClick={exportCsv} disabled={!filtered.length}>
            <Download aria-hidden="true" /> Export CSV
          </Button>
        </div>
      </div>

      <div className="mt-5 grid gap-3 rounded-xl border bg-muted/30 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <label className="space-y-1 text-sm font-medium">
          From
          <Input
            type="date"
            value={startDate}
            max={today}
            onChange={(event) => setStartDate(event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm font-medium">
          To
          <Input
            type="date"
            value={endDate}
            min={startDate}
            max={today}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm font-medium">
          Class
          <select
            className="h-10 w-full rounded-md border border-input bg-background px-3"
            value={classId}
            onChange={(event) => {
              setClassId(event.target.value);
              setSection("");
            }}
          >
            <option value="">All accessible classes</option>
            {classes.map((classroom) => (
              <option key={classroom.id} value={classroom.id}>
                {classroom.name} · {classroom.section}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium">
          Section
          <select
            className="h-10 w-full rounded-md border border-input bg-background px-3"
            value={section}
            onChange={(event) => setSection(event.target.value)}
          >
            <option value="">All sections</option>
            {Array.from(new Set(sections)).map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium">
          Search student
          <span className="relative block">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-3 size-4 text-muted-foreground"
            />
            <Input
              className="pl-9"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Name, roll, admission..."
            />
          </span>
        </label>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <SummaryCard label="Present days" value={totals.P} />
        <SummaryCard label="Absent days" value={totals.A} />
        <SummaryCard label="Leave days" value={totals.L} />
        <SummaryCard label="Recorded attendance days" value={savedDays} />
        <SummaryCard
          label="Present / recorded"
          value={recorded ? `${percentage}%` : "—"}
        />
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Working-day calendar: Sunday ko chhutti maana gaya hai. Summary sirf un
        dates par saved records ginti hai; school holidays ka calendar
        configured nahi hai.
      </p>

      {filtered.length ? (
        <div className="mt-5 overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <caption className="sr-only">
              Attendance records for the selected filters
            </caption>
            <thead className="bg-muted/70">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Date
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Student
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Admission no.
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Class
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Roll
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {filtered.map((record) => (
                <tr key={record.id}>
                  <td className="whitespace-nowrap px-4 py-3">
                    {formatDate(record.date)}
                  </td>
                  <th scope="row" className="px-4 py-3 font-medium">
                    {record.student.name}
                  </th>
                  <td className="px-4 py-3">
                    {record.student.admissionNo || "—"}
                  </td>
                  <td className="px-4 py-3">
                    {record.classroom.name} · {record.classroom.section}
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    {record.student.roll}
                  </td>
                  <td className="px-4 py-3">
                    {record.mark === "P"
                      ? "Present"
                      : record.mark === "A"
                        ? "Absent"
                        : "Leave"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 rounded-xl border border-dashed p-10 text-center">
          <h3 className="font-semibold">
            Is filter ke liye attendance nahi mili
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Date range ya class filter badal kar dekhein.
          </p>
        </div>
      )}
    </section>
  );
}

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number | string;
}) {
  return (
    <article className="rounded-lg border bg-card p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
    </article>
  );
}
