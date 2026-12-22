import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Classroom } from "@/data/fixtures";
import type { ClassInput } from "@/lib/school-store";
import { useSchool } from "@/lib/school-store";

export const Route = createFileRoute("/panel/classes")({
  component: ClassesPage,
});

function ClassesPage() {
  const { classes, students, profile, addClass, updateClass, removeClass } =
    useSchool();
  const [editing, setEditing] = useState<Classroom | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const isAdmin = profile?.role === "admin";

  async function saveClass(input: ClassInput) {
    setSaving(true);
    try {
      if (editing) {
        await updateClass(editing.id, input);
        toast.success("Class details update ho gayin");
      } else {
        await addClass(input);
        toast.success("Nayi class add ho gayi");
      }
      setEditing(null);
      setShowForm(false);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Class save nahi ho saki.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function deleteClass(classroom: Classroom) {
    const count = students.filter(
      (student) => student.classId === classroom.id,
    ).length;
    if (count > 0) {
      toast.error(
        "Is class mein students hain. Pehle students ko doosri class mein transfer karein.",
      );
      return;
    }
    if (
      !window.confirm(`${classroom.name} · ${classroom.section} delete karein?`)
    )
      return;
    try {
      await removeClass(classroom.id);
      toast.success("Class delete ho gayi");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Class delete nahi ho saki.",
      );
    }
  }

  return (
    <section aria-labelledby="classes-heading" className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 id="classes-heading" className="text-2xl font-bold">
            Classes aur sections
          </h2>
          <p className="mt-1 text-muted-foreground">
            School ki classes aur unke student counts.
          </p>
        </div>
        {isAdmin && (
          <Button
            onClick={() => {
              setEditing(null);
              setShowForm((open) => !open);
            }}
          >
            <Plus aria-hidden="true" /> Class add karein
          </Button>
        )}
      </div>

      {showForm && isAdmin && (
        <ClassForm
          key={editing?.id ?? "new"}
          classroom={editing ?? undefined}
          saving={saving}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
          onSave={saveClass}
        />
      )}

      {classes.length ? (
        <ul className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((classroom) => {
            const count = students.filter(
              (student) => student.classId === classroom.id,
            ).length;
            return (
              <li
                key={classroom.id}
                className="rounded-xl border bg-card p-5 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                      <BookOpen aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate font-bold">{classroom.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        Section {classroom.section}
                      </p>
                    </div>
                  </div>
                  {isAdmin && (
                    <div className="flex shrink-0 gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`${classroom.name} edit karein`}
                        onClick={() => {
                          setEditing(classroom);
                          setShowForm(true);
                        }}
                      >
                        <Pencil aria-hidden="true" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        aria-label={`${classroom.name} delete karein`}
                        className="text-destructive hover:text-destructive"
                        onClick={() => void deleteClass(classroom)}
                      >
                        <Trash2 aria-hidden="true" />
                      </Button>
                    </div>
                  )}
                </div>
                <div className="mt-5 flex items-center justify-between border-t pt-4 text-sm">
                  <span>
                    <strong className="text-foreground">{count}</strong>{" "}
                    students
                  </span>
                  <Link
                    to="/panel"
                    search={{ class: classroom.id }}
                    className="font-semibold text-primary underline underline-offset-4"
                  >
                    Class kholein
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="mt-6 rounded-xl border border-dashed p-10 text-center">
          <h3 className="font-semibold">Koi class nahi mili</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            School admin class create kar sakta hai.
          </p>
        </div>
      )}
    </section>
  );
}

function ClassForm({
  classroom,
  saving,
  onCancel,
  onSave,
}: {
  classroom?: Classroom;
  saving: boolean;
  onCancel: () => void;
  onSave: (input: ClassInput) => Promise<void>;
}) {
  const [name, setName] = useState(classroom?.name ?? "");
  const [section, setSection] = useState(classroom?.section ?? "A");
  const [teacher, setTeacher] = useState(classroom?.teacher ?? "");
  const [error, setError] = useState("");

  return (
    <form
      className="mt-5 grid gap-4 rounded-xl border bg-muted/40 p-4 sm:grid-cols-3 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        if (!name.trim() || !section.trim()) {
          setError("Class aur section ka naam likhein.");
          return;
        }
        void onSave({ name, section, teacher }).catch((saveError: unknown) => {
          setError(
            saveError instanceof Error
              ? saveError.message
              : "Class save nahi ho saki.",
          );
        });
      }}
    >
      <div className="space-y-1.5">
        <Label htmlFor="class-name">Class name</Label>
        <Input
          id="class-name"
          required
          maxLength={80}
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Class 1"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="class-section">Section</Label>
        <Input
          id="class-section"
          required
          maxLength={20}
          value={section}
          onChange={(event) => setSection(event.target.value)}
          placeholder="A"
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="class-teacher">Class teacher (optional)</Label>
        <Input
          id="class-teacher"
          maxLength={120}
          value={teacher}
          onChange={(event) => setTeacher(event.target.value)}
        />
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive sm:col-span-3">
          {error}
        </p>
      )}
      <div className="flex gap-2 sm:col-span-3">
        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving..."
            : classroom
              ? "Changes save karein"
              : "Class add karein"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
