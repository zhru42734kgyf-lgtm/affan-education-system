import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck2,
  CircleUserRound,
  ClipboardList,
  Plus,
  UserRoundPlus,
} from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { formatDate, getToday } from "@/lib/dates";
import { useSchool } from "@/lib/school-store";

export const Route = createFileRoute("/")({
  loader: () => ({ today: getToday() }),
  head: () => ({ meta: [{ title: "Dashboard | Affan Education System" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { today } = Route.useLoaderData();
  const { profile, classes, students, attendance } = useSchool();
  const todayRecords = attendance.filter((record) => record.date === today);
  const present = todayRecords.filter(({ mark }) => mark === "P").length;
  const absent = todayRecords.filter(({ mark }) => mark === "A").length;
  const leave = todayRecords.filter(({ mark }) => mark === "L").length;
  const marked = present + absent + leave;
  const attendancePercent = marked ? Math.round((present / marked) * 100) : 0;
  const recentStudents = [...students]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);
  const classId = classes[0]?.id ?? "";

  const stats = [
    {
      label: "Total students",
      value: students.length,
      icon: CircleUserRound,
      color: "text-primary",
    },
    {
      label: "Classes you can access",
      value: classes.length,
      icon: BookOpen,
      color: "text-indigo-600",
    },
    {
      label: "Today present",
      value: present,
      icon: CalendarCheck2,
      color: "text-green-700",
    },
    {
      label: "Today absent / leave",
      value: `${absent} / ${leave}`,
      icon: ClipboardList,
      color: "text-amber-700",
    },
  ];

  return (
    <div className="min-h-svh bg-background">
      <header className="cloth bg-cloth-green text-white">
        <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6">
          <Brand />
          <p className="text-sm text-white/85">
            {profile?.school_name} · {formatDate(today)}
          </p>
        </div>
      </header>
      <main className="mx-auto max-w-content px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-primary">
              School overview
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight sm:text-4xl">
              Assalamu alaikum, {profile?.display_name || "Teacher"}
            </h1>
            <p className="mt-2 text-muted-foreground">
              Aaj ke class register aur attendance ka khulasa.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <Link to="/panel" search={{ class: classId }}>
                <UserRoundPlus aria-hidden="true" />
                Student add karein
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link to="/panel/hazri" search={{ class: classId }}>
                <CalendarCheck2 aria-hidden="true" />
                Hazri lein
              </Link>
            </Button>
          </div>
        </div>

        <section
          aria-label="School statistics"
          className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          {stats.map(({ label, value, icon: Icon, color }) => (
            <article
              key={label}
              className="rounded-xl border bg-card p-5 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">
                  {label}
                </p>
                <Icon aria-hidden="true" className={`size-5 ${color}`} />
              </div>
              <p className="mt-4 text-3xl font-bold tabular-nums">{value}</p>
            </article>
          ))}
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <article className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Aaj ki attendance</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {marked
                    ? `${marked} attendance records saved`
                    : "Abhi attendance record nahi hui"}
                </p>
              </div>
              <span className="text-2xl font-bold text-primary tabular-nums">
                {marked ? `${attendancePercent}%` : "—"}
              </span>
            </div>
            <div
              className="mt-5 h-2.5 overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-label="Today's present percentage"
              aria-valuenow={attendancePercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${attendancePercent}%` }}
              />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <span>
                <strong className="text-green-700">{present}</strong> Present
              </span>
              <span>
                <strong className="text-destructive">{absent}</strong> Absent
              </span>
              <span>
                <strong className="text-amber-700">{leave}</strong> Leave
              </span>
            </div>
            {!marked && (
              <Button asChild variant="outline" className="mt-5">
                <Link to="/panel/hazri" search={{ class: classId }}>
                  Aaj ki attendance shuru karein{" "}
                  <ArrowRight aria-hidden="true" />
                </Link>
              </Button>
            )}
          </article>

          <article className="rounded-xl border bg-card p-5 shadow-sm sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold">Recently added students</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Latest school records
                </p>
              </div>
              <Button asChild variant="ghost" size="sm">
                <Link to="/panel" search={{ class: classId }}>
                  Sab dekhein
                </Link>
              </Button>
            </div>
            {recentStudents.length ? (
              <ul className="mt-4 divide-y">
                {recentStudents.map((student) => {
                  const classroom = classes.find(
                    ({ id }) => id === student.classId,
                  );
                  return (
                    <li
                      key={student.id}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-semibold">{student.name}</p>
                        <p className="truncate text-sm text-muted-foreground">
                          {classroom
                            ? `${classroom.name} · ${classroom.section}`
                            : "Class"}{" "}
                          · Roll {student.roll}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {formatDate(student.createdAt.slice(0, 10))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-5 rounded-lg border border-dashed p-6 text-center">
                <p className="font-semibold">Abhi student records nahi hain</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pehla student add karke register shuru karein.
                </p>
                <Button asChild size="sm" className="mt-4">
                  <Link to="/panel" search={{ class: classId }}>
                    <Plus aria-hidden="true" /> Student add karein
                  </Link>
                </Button>
              </div>
            )}
          </article>
        </section>

        <section
          aria-label="Quick actions"
          className="mt-6 grid gap-3 sm:grid-cols-3"
        >
          <QuickAction
            to="/panel"
            classId={classId}
            title="Student register"
            detail="Student details add, search aur edit karein"
            icon={CircleUserRound}
          />
          <QuickAction
            to="/panel/classes"
            title="Class management"
            detail="School classes aur sections dekhein"
            icon={BookOpen}
          />
          <QuickAction
            to="/panel/reports"
            title="Attendance reports"
            detail="Saved attendance records review karein"
            icon={ClipboardList}
          />
        </section>
      </main>
    </div>
  );
}

function QuickAction({
  to,
  classId,
  title,
  detail,
  icon: Icon,
}: {
  to: "/panel" | "/panel/classes" | "/panel/reports";
  classId?: string;
  title: string;
  detail: string;
  icon: typeof BookOpen;
}) {
  return (
    <Link
      to={to}
      search={{ class: classId ?? "" }}
      className="group flex items-center gap-4 rounded-xl border bg-card p-4 shadow-sm transition-colors hover:border-primary/40 hover:bg-accent/40"
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-primary">
        <Icon aria-hidden="true" className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm text-muted-foreground">
          {detail}
        </span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1"
      />
    </Link>
  );
}
