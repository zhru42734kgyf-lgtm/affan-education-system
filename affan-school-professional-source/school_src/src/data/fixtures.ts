export type StudentStatus = "active" | "inactive" | "graduated";
export type Gender = "female" | "male" | "other" | "unspecified";
export type Mark = "P" | "A" | "L";

export type Student = {
  id: string;
  schoolId: string;
  classId: string;
  roll: number;
  name: string;
  guardian: string;
  fatherName: string;
  guardianName: string;
  phone: string;
  guardianPhone: string;
  dob: string;
  gender: Gender;
  address: string;
  admissionNo: string;
  admissionDate: string;
  photoUrl: string | null;
  status: StudentStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

export type Classroom = {
  id: string;
  schoolId: string;
  name: string;
  section: string;
  teacher: string;
};

export type AttendanceRecord = {
  id: string;
  schoolId: string;
  studentId: string;
  date: string;
  mark: Mark;
  remarks: string;
  updatedAt: string;
};
