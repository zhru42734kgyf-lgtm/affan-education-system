import {
  Link,
  Outlet,
  createFileRoute,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import { ChevronDown, LogOut } from "lucide-react";
import { useEffect } from "react";
import { toast } from "sonner";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { getToday } from "@/lib/dates";
import { useSchool } from "@/lib/school-store";

export const Route = createFileRoute("/panel")({
  validateSearch: (search: Record<string, unknown>): { class: string } => ({
    class: typeof search.class === "string" ? search.class : "",
  }),
  loader: () => ({ today: getToday() }),
  head: () => ({ meta: [{ title: "Teacher panel | Affan Education System" }] }),
  component: PanelLayout,
});

const tabClass =
  "rounded-md px-3 py-2 text-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-mustard focus-visible:ring-inset sm:px-4";
const activeTab = { className: "bg-card text-foreground" };
const inactiveTab = {
  className: "text-white/85 hover:bg-white/12 hover:text-white",
};

function PanelLayout() {
  const { class: requestedClassId } = Route.useSearch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { classes, profile, studentsIn, signOut } = useSchool();
  const classroom =
    classes.find(({ id }) => id === requestedClassId) ?? classes[0];
  const classId = classroom?.id ?? "";
  const classLabel = classroom
    ? `${classroom.name}${classroom.section ? ` · ${classroom.section}` : ""}`
    : "No classes";
  const currentPage = pathname.includes("/hazri")
    ? "/panel/hazri"
    : pathname.includes("/classes")
      ? "/panel/classes"
      : pathname.includes("/reports")
        ? "/panel/reports"
        : "/panel";

  useEffect(() => {
    if (classroom && requestedClassId !== classroom.id) {
      void navigate({
        to: currentPage,
        search: { class: classroom.id },
        replace: true,
      });
    }
  }, [classroom, currentPage, navigate, requestedClassId]);

  return (
    <div className="min-h-svh pb-16">
      <div className="cloth bg-cloth-green text-white">
        <header className="mx-auto max-w-content px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 py-4">
            <Brand />
            <div className="flex items-center gap-3 max-sm:w-full sm:justify-end">
              <span className="hidden text-right text-sm sm:block">
                <span className="block font-semibold">
                  {profile?.school_name}
                </span>
                <span className="text-white/75">
                  {profile?.display_name || "Teacher"}
                </span>
              </span>
              <Button
                type="button"
                variant="outline"
                className="h-10 border-white/40 bg-white/10 text-white hover:bg-white/20 hover:text-white max-sm:ml-auto"
                onClick={() =>
                  void signOut().catch((error: unknown) =>
                    toast.error(
                      error instanceof Error
                        ? error.message
                        : "Sign out nahi ho saka.",
                    ),
                  )
                }
              >
                <LogOut aria-hidden="true" />
                Sign out
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5 pt-4 pb-5">
            <div>
              <h1 className="title-wide text-3xl sm:text-4xl">{classLabel}</h1>
              <label className="mt-3 flex items-center gap-3 text-sm">
                <span className="shrink-0">Class select karein</span>
                <span className="relative min-w-0 flex-1 sm:flex-none">
                  <select
                    value={classId}
                    disabled={classes.length === 0}
                    onChange={(event) =>
                      void navigate({
                        to: currentPage,
                        search: { class: event.target.value },
                      })
                    }
                    className="h-10 w-full appearance-none rounded-md border border-white/40 bg-white/10 pr-9 pl-3 font-semibold outline-none focus-visible:ring-2 focus-visible:ring-mustard sm:min-w-56"
                  >
                    {classes.map(({ id, name, section }) => (
                      <option key={id} value={id} className="text-foreground">
                        {name} · {section}
                      </option>
                    ))}
                    {classes.length === 0 && (
                      <option value="">No classes</option>
                    )}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 right-3 size-4"
                  />
                </span>
              </label>
              <p className="mt-2 text-sm text-white/80">
                {classroom?.teacher || profile?.display_name || "Class teacher"}{" "}
                · {classroom ? studentsIn(classroom.id).length : 0} students
              </p>
            </div>
            <nav aria-label="School pages" className="flex flex-wrap gap-1.5">
              <Link
                to="/"
                className={tabClass}
                activeProps={activeTab}
                inactiveProps={inactiveTab}
              >
                Dashboard
              </Link>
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
              <Link
                to="/panel/classes"
                search={{ class: classId }}
                className={tabClass}
                activeProps={activeTab}
                inactiveProps={inactiveTab}
              >
                Classes
              </Link>
              <Link
                to="/panel/reports"
                search={{ class: classId }}
                className={tabClass}
                activeProps={activeTab}
                inactiveProps={inactiveTab}
              >
                Reports
              </Link>
            </nav>
          </div>
        </header>
      </div>

      <main className="mx-auto max-w-content sm:px-6">
        <div className="bg-card shadow-[0_18px_40px_-28px_rgb(8_32_25/0.6)] sm:rounded-b-lg">
          {classes.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <h2 className="text-xl font-bold">
                Is school mein class available nahi hai
              </h2>
              <p className="mt-2 text-muted-foreground">
                School admin class create kar sakta hai.
              </p>
            </div>
          ) : (
            <Outlet />
          )}
        </div>
      </main>
    </div>
  );
}
