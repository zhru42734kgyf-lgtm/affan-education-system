import { useState } from "react";
import {
  createFileRoute,
  getRouteApi,
  Link,
  useNavigate,
} from "@tanstack/react-router";
import { ArrowLeft, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { StudentForm } from "@/components/student-form";
import { Button } from "@/components/ui/button";
import type { Student } from "@/data/fixtures";
import { formatDate } from "@/lib/dates";
import { useSchool } from "@/lib/school-store";

export const Route = createFileRoute("/panel/students/$studentId")({
  component: StudentProfilePage,
});

const panelRoute = getRouteApi("/panel");

function StudentProfilePage() {
  const { studentId } = Route.useParams();
  const { class: classId } = panelRoute.useSearch();
  const navigate = useNavigate();
  const { classes, students, attendance, updateStudent, removeStudent } =
    useSchool();
  const [editing, setEditing] = useState(false);
  const student = students.find((record) => record.id === studentId);
  const classroom = classes.find(({ id }) => id === student?.classId);
  const history = attendance
    .filter((record) => record.studentId === studentId)
    .sort((a, b) => b.date.localeCompare(a.date));
  const present = history.filter(({ mark }) => mark === "P").length;
  const absent = history.filter(({ mark }) => mark === "A").length;
  const leave = history.filter(({ mark }) => mark === "L").length;
  const rate = history.length
    ? Math.round((present / history.length) * 100)
    : 0;

  if (!student) {
    return (
      <section className="p-8 text-center">
        <h2 className="text-xl font-bold">Student record nahi mila</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Ho sakta hai record delete hua ho ya aapko access na ho.
        </p>
        <Button asChild variant="outline" className="mt-4">
          <Link to="/panel" search={{ class: classId }}>
            Student list par wapas
          </Link>
        </Button>
      </section>
    );
  }

  async function deleteRecord(record: Student) {
    if (
      !window.confirm(
        `${record.name} ka record aur attendance history delete karein? Yeh wapas nahi ho sakta.`,
      )
    )
      return;
    try {
      await removeStudent(record.id);
      toast.success("Student record delete ho gaya");
      await navigate({ to: "/panel", search: { class: record.classId } });
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Student delete nahi ho saka.",
      );
    }
  }

  if (editing) {
    return (
      <section className="p-4 sm:p-6">
        <Button variant="ghost" asChild className="mb-3">
          <Link to="/panel" search={{ class: student.classId }}>
            <ArrowLeft aria-hidden="true" /> Student list
          </Link>
        </Button>
        <h2 className="mb-4 text-2xl font-bold">Student details edit karein</h2>
        <StudentForm
          student={student}
          nextRoll={student.roll}
          onCancel={() => setEditing(false)}
          onSave={async (input) => {
            await updateStudent(student.id, input);
            setEditing(false);
            toast.success("Student details update ho gayin");
          }}
        />
      </section>
    );
  }

  const details = [
    ["Admission number", student.admissionNo],
    [
      "Class / section",
      classroom ? `${classroom.name} · ${classroom.section}` : "—",
    ],
    ["Roll number", String(student.roll)],
    ["Father ka naam", student.fatherName],
    ["Guardian", student.guardianName || student.guardian],
    ["Guardian phone", student.guardianPhone || student.phone],
    ["Date of birth", student.dob ? formatDate(student.dob) : ""],
    ["Gender", student.gender],
    ["Address", student.address],
    [
      "Admission date",
      student.admissionDate ? formatDate(student.admissionDate) : "",
    ],
    ["Status", student.status],
    ["School notes", student.notes],
  ];

  return (
    <article className="p-4 sm:p-6">
      <Button variant="ghost" asChild className="-ml-3 mb-4">
        <Link to="/panel" search={{ class: student.classId }}>
          <ArrowLeft aria-hidden="true" /> Student list
        </Link>
      </Button>
      <header className="flex flex-wrap items-start justify-between gap-4 rounded-xl border bg-card p-5 shadow-sm sm:p-6">
        <div>
          <p className="text-sm font-semibold text-primary">Student profile</p>
          <h2 className="mt-1 text-3xl font-bold">{student.name}</h2>
          <p className="mt-1 text-muted-foreground">
            {classroom?.name} · Section {classroom?.section} · Roll{" "}
            {student.roll}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setEditing(true)}>
            <Pencil aria-hidden="true" /> Edit
          </Button>
          <Button
            variant="outline"
            className="text-destructive hover:text-destructive"
            onClick={() => void deleteRecord(student)}
          >
            <Trash2 aria-hidden="true" /> Delete
          </Button>
        </div>
      </header>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1fr_0.8fr]">
        <section className="rounded-xl border bg-card p-5 shadow-sm">
          <h3 className="text-lg font-bold">Basic information</h3>
          <dl className="mt-4 divide-y">
            {details.map(([label, value]) => (
              <div
                key={label}
                className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]"
              >
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="font-medium break-words">
                  {value || "Not provided"}
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="space-y-5">
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="text-lg font-bold">Attendance summary</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {history.length} recorded attendance days
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Summary label="Present" value={present} />
              <Summary
                label="Attendance rate"
                value={history.length ? `${rate}%` : "—"}
              />
              <Summary label="Absent" value={absent} />
              <Summary label="Leave" value={leave} />
            </div>
          </div>
          <div className="rounded-xl border bg-card p-5 shadow-sm">
            <h3 className="text-lg font-bold">Attendance history</h3>
            {history.length ? (
              <ul className="mt-3 max-h-[28rem] divide-y overflow-y-auto">
                {history.map((record) => (
                  <li
                    key={record.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <span>{formatDate(record.date)}</span>
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${record.mark === "P" ? "bg-green-100 text-green-800" : record.mark === "A" ? "bg-red-100 text-red-800" : "bg-amber-100 text-amber-800"}`}
                    >
                      {record.mark === "P"
                        ? "Present"
                        : record.mark === "A"
                          ? "Absent"
                          : "Leave"}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                Abhi attendance history save nahi hui.
              </p>
            )}
          </div>
        </section>
      </div>
    </article>
  );
}

function Summary({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-lg bg-muted/50 p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold tabular-nums">{value}</p>
    </div>
  );
}
