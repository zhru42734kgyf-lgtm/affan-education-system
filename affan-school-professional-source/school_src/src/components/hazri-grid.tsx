import type { Mark, Student } from "@/data/fixtures";
import { formatDate, weekday } from "@/lib/dates";
import { cn } from "@/lib/utils";

const markNames: Record<Mark, string> = {
  P: "Present",
  A: "Absent",
  L: "Leave",
};
const nextMark: Record<Mark, Mark> = { P: "A", A: "L", L: "P" };

export function MarkInk({ mark }: { mark: Mark | undefined }) {
  if (!mark) {
    return <span className="size-1.5 rounded-full bg-input" />;
  }
  return (
    <span
      key={mark}
      className={cn(
        "grid size-8 place-items-center rounded-full pt-1 font-ink text-xl leading-none font-bold animate-in duration-150 zoom-in-50 motion-reduce:animate-none",
        mark === "P" && "-rotate-6 text-ink",
        mark === "A" && "rotate-3 border-2 border-margin-line text-destructive",
        mark === "L" && "-rotate-3 text-leave",
      )}
    >
      {mark}
    </span>
  );
}

/**
 * The attendance page of the register. The last day is the one being filled
 * in; earlier columns can still be corrected. Phones show the last three days.
 */
export function HazriGrid({
  students,
  days,
  caption,
  getMark,
  onMarkChange,
}: {
  students: Student[];
  days: string[];
  caption: string;
  getMark: (studentId: string, date: string) => Mark | undefined;
  onMarkChange: (studentId: string, date: string, mark: Mark) => void;
}) {
  const openDay = days[days.length - 1];

  return (
    <table className="w-full table-fixed border-collapse text-left">
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b-2 border-rule text-sm">
          <th
            scope="col"
            className="w-11 border-r-2 border-margin-line/60 text-center font-semibold sm:w-14"
          >
            Roll
          </th>
          <th scope="col" className="px-3 font-semibold">
            Naam
          </th>
          {days.map((day, index) => (
            <th
              key={day}
              scope="col"
              className={cn(
                "w-12 border-l border-rule py-2 text-center font-medium sm:w-16",
                index < days.length - 3 && "hidden sm:table-cell",
                day === openDay && "bg-highlight",
              )}
            >
              <span className="block text-xs text-muted-foreground">
                {weekday(day)}
              </span>
              <span className="block text-base leading-tight font-bold tabular-nums">
                {Number(day.slice(8))}
              </span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {students.map((student) => (
          <tr key={student.id} className="border-b border-rule">
            <td className="border-r-2 border-margin-line/60 text-center text-sm text-muted-foreground tabular-nums">
              {student.roll}
            </td>
            <th
              scope="row"
              className="truncate px-3 font-medium"
              title={student.name}
            >
              {student.name}
            </th>
            {days.map((day, index) => {
              const mark = getMark(student.id, day);
              return (
                <td
                  key={day}
                  className={cn(
                    "border-l border-rule p-0",
                    index < days.length - 3 && "hidden sm:table-cell",
                    day === openDay && "bg-highlight",
                  )}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onMarkChange(student.id, day, mark ? nextMark[mark] : "P")
                    }
                    aria-label={`${student.name}, ${formatDate(day)}: ${mark ? markNames[mark] : "khaali"}. Badalne ke liye dabayein.`}
                    className="grid h-12 w-full place-items-center transition-colors outline-none hover:bg-ink/8 focus-visible:ring-2 focus-visible:ring-ink focus-visible:ring-inset active:bg-ink/15"
                  >
                    <MarkInk mark={mark} />
                  </button>
                </td>
              );
            })}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function MarkKey() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
      {(Object.keys(markNames) as Mark[]).map((mark) => (
        <li key={mark} className="flex items-center gap-1">
          <MarkInk mark={mark} />
          {markNames[mark]}
        </li>
      ))}
    </ul>
  );
}
