import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Student } from "@/data/fixtures";
import { getToday } from "@/lib/dates";
import type { StudentInput } from "@/lib/school-store";

const schema = z.object({
  roll: z
    .string()
    .trim()
    .regex(/^[1-9]\d{0,3}$/, "Roll number 1 se 9999 tak likhein."),
  name: z.string().trim().min(2, "Student ka naam likhein."),
  fatherName: z.string().trim(),
  guardianName: z.string().trim().min(2, "Guardian ka naam likhein."),
  phone: z
    .string()
    .trim()
    .regex(
      /^$|^\+?[\d\s-]{7,16}$/,
      "Phone number mein sirf 7 se 16 digits likhein.",
    ),
  guardianPhone: z
    .string()
    .trim()
    .regex(
      /^$|^\+?[\d\s-]{7,16}$/,
      "Phone number mein sirf 7 se 16 digits likhein.",
    ),
  dob: z.string().refine((value) => !value || value <= getToday(), {
    message: "Date of birth future mein nahi ho sakti.",
  }),
  gender: z.enum(["female", "male", "other", "unspecified"]),
  address: z.string().trim(),
  admissionNo: z.string().trim().min(1, "Admission number likhein."),
  admissionDate: z
    .string()
    .min(1, "Admission date select karein.")
    .refine((value) => value <= getToday(), {
      message: "Admission date future mein nahi ho sakti.",
    }),
  status: z.enum(["active", "inactive", "graduated"]),
  notes: z.string().trim(),
});

type FormValues = z.infer<typeof schema>;

const textFields: {
  name:
    | "name"
    | "fatherName"
    | "guardianName"
    | "roll"
    | "admissionNo"
    | "phone"
    | "guardianPhone"
    | "dob"
    | "admissionDate"
    | "address";
  label: string;
  type?: string;
  required?: boolean;
  wide?: boolean;
}[] = [
  { name: "name", label: "Student ka naam", required: true, wide: true },
  {
    name: "fatherName",
    label: "Father ka naam",
    wide: true,
  },
  {
    name: "guardianName",
    label: "Guardian ka naam",
    required: true,
    wide: true,
  },
  { name: "roll", label: "Roll number", type: "number", required: true },
  { name: "admissionNo", label: "Admission number", required: true },
  { name: "phone", label: "Phone number", type: "tel" },
  { name: "guardianPhone", label: "Guardian phone", type: "tel" },
  { name: "dob", label: "Date of birth", type: "date" },
  {
    name: "admissionDate",
    label: "Admission date",
    type: "date",
    required: true,
  },
  { name: "address", label: "Pata (address)", wide: true },
];

export function StudentForm({
  student,
  nextRoll,
  onSave,
  onCancel,
}: {
  student?: Student;
  nextRoll: number;
  onSave: (input: StudentInput) => Promise<void>;
  onCancel: () => void;
}) {
  const [submitError, setSubmitError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      roll: String(student?.roll ?? nextRoll),
      name: student?.name ?? "",
      fatherName: student?.fatherName ?? "",
      guardianName: student?.guardianName ?? student?.guardian ?? "",
      phone: student?.phone ?? "",
      guardianPhone: student?.guardianPhone ?? "",
      dob: student?.dob ?? "",
      gender: student?.gender ?? "unspecified",
      address: student?.address ?? "",
      admissionNo: student?.admissionNo ?? "",
      admissionDate: student?.admissionDate ?? getToday(),
      status: student?.status ?? "active",
      notes: student?.notes ?? "",
    },
  });

  const submit = handleSubmit(async (values) => {
    setSubmitError("");
    try {
      await onSave({
        ...values,
        roll: Number(values.roll),
        guardian: values.guardianName,
        gender: values.gender,
        status: values.status,
        photoUrl: student?.photoUrl ?? null,
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Save nahi ho saka. Dobara koshish karein.",
      );
    }
  });

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid grid-cols-2 gap-x-4 gap-y-5 px-5 pb-6"
    >
      {textFields.map(({ name, label, type = "text", required, wide }) => (
        <div
          key={name}
          className={wide ? "col-span-2 space-y-1.5" : "space-y-1.5"}
        >
          <Label htmlFor={`student-${name}`}>
            {label}
            {required && <span className="text-destructive">*</span>}
          </Label>
          <Input
            id={`student-${name}`}
            type={type}
            max={type === "date" ? getToday() : undefined}
            inputMode={name === "roll" ? "numeric" : undefined}
            autoComplete="off"
            required={required}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={
              errors[name] ? `student-${name}-error` : undefined
            }
            className="h-11"
            {...register(name)}
          />
          {errors[name] && (
            <p
              id={`student-${name}-error`}
              className="text-sm text-destructive"
            >
              {errors[name]?.message}
            </p>
          )}
        </div>
      ))}
      <div className="space-y-1.5">
        <Label htmlFor="student-gender">Gender</Label>
        <select
          id="student-gender"
          className="h-11 w-full rounded-md border border-input bg-background px-3"
          {...register("gender")}
        >
          <option value="unspecified">Select nahi kiya</option>
          <option value="female">Female</option>
          <option value="male">Male</option>
          <option value="other">Other</option>
        </select>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="student-status">Student status</Label>
        <select
          id="student-status"
          className="h-11 w-full rounded-md border border-input bg-background px-3"
          {...register("status")}
        >
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="graduated">Graduated</option>
        </select>
      </div>
      <div className="col-span-2 space-y-1.5">
        <Label htmlFor="student-notes">Zaroori baat</Label>
        <Textarea
          id="student-notes"
          rows={3}
          placeholder="Jaise allergy, van ka route, ya koi khaas zaroorat"
          {...register("notes")}
        />
      </div>
      {submitError && (
        <p role="alert" className="col-span-2 text-sm text-destructive">
          {submitError}
        </p>
      )}
      <div className="col-span-2 flex gap-3 pt-1">
        <Button type="submit" size="lg" className="h-11 flex-1">
          {student ? "Update karein" : "Student add karein"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          className="h-11"
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
