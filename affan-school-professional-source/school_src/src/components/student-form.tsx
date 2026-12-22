import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import type { Student } from '@/data/fixtures'
import type { StudentInput } from '@/lib/school-store'

const schema = z.object({
  roll: z
    .string()
    .trim()
    .regex(/^[1-9]\d{0,3}$/, 'Roll number 1 se 9999 tak likhein.'),
  name: z.string().trim().min(2, 'Student ka naam likhein.'),
  guardian: z.string().trim().min(2, 'Walid ya guardian ka naam likhein.'),
  phone: z
    .string()
    .trim()
    .regex(
      /^$|^\+?[\d\s-]{7,16}$/,
      'Phone number mein sirf 7 se 16 digits likhein.',
    ),
  dob: z.string(),
  address: z.string().trim(),
  admissionNo: z.string().trim(),
  notes: z.string().trim(),
})

type FormValues = z.infer<typeof schema>

const textFields: {
  name: Exclude<keyof FormValues, 'notes'>
  label: string
  type?: string
  required?: boolean
  wide?: boolean
}[] = [
  { name: 'name', label: 'Student ka naam', required: true, wide: true },
  {
    name: 'guardian',
    label: 'Walid / guardian ka naam',
    required: true,
    wide: true,
  },
  { name: 'roll', label: 'Roll number', required: true },
  { name: 'admissionNo', label: 'Admission number' },
  { name: 'phone', label: 'Phone number', type: 'tel' },
  { name: 'dob', label: 'Date of birth', type: 'date' },
  { name: 'address', label: 'Pata (address)', wide: true },
]

export function StudentForm({
  student,
  nextRoll,
  takenRolls,
  onSave,
  onCancel,
}: {
  student?: Student
  nextRoll: number
  takenRolls: number[]
  onSave: (input: StudentInput) => void
  onCancel: () => void
}) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      roll: String(student?.roll ?? nextRoll),
      name: student?.name ?? '',
      guardian: student?.guardian ?? '',
      phone: student?.phone ?? '',
      dob: student?.dob ?? '',
      address: student?.address ?? '',
      admissionNo: student?.admissionNo ?? '',
      notes: student?.notes ?? '',
    },
  })

  const submit = handleSubmit((values) => {
    const roll = Number(values.roll)
    if (takenRolls.includes(roll)) {
      setError(
        'roll',
        { message: `Roll number ${roll} pehle se kisi aur ka hai.` },
        { shouldFocus: true },
      )
      return
    }
    onSave({ ...values, roll })
  })

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid grid-cols-2 gap-x-4 gap-y-5 px-5 pb-6"
    >
      {textFields.map(({ name, label, type = 'text', required, wide }) => (
        <div
          key={name}
          className={wide ? 'col-span-2 space-y-1.5' : 'space-y-1.5'}
        >
          <Label htmlFor={`student-${name}`}>
            {label}
            {required && <span className="text-destructive">*</span>}
          </Label>
          <Input
            id={`student-${name}`}
            type={type}
            inputMode={name === 'roll' ? 'numeric' : undefined}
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
      <div className="col-span-2 space-y-1.5">
        <Label htmlFor="student-notes">Zaroori baat</Label>
        <Textarea
          id="student-notes"
          rows={3}
          placeholder="Jaise allergy, van ka route, ya koi khaas zaroorat"
          {...register('notes')}
        />
      </div>
      <div className="col-span-2 flex gap-3 pt-1">
        <Button type="submit" size="lg" className="h-11 flex-1">
          {student ? 'Update karein' : 'Student add karein'}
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
  )
}
