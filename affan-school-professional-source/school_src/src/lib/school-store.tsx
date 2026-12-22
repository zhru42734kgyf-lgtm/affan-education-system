import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { User } from "@supabase/supabase-js";
import type {
  AttendanceRecord,
  Classroom,
  Mark,
  Student,
} from "@/data/fixtures";
import type { Database } from "@/lib/database.types";
import { getToday } from "@/lib/dates";
import { supabase, supabaseReady } from "@/lib/supabase";

type ProfileRow = Database["public"]["Tables"]["staff_profiles"]["Row"];
export type SchoolProfile = ProfileRow & { school_name: string };
export type StudentInput = Omit<
  Student,
  "id" | "schoolId" | "classId" | "createdAt" | "updatedAt"
>;
export type ClassInput = Pick<Classroom, "name" | "section" | "teacher">;
export type AttendanceChange = { studentId: string; date: string; mark: Mark };
export type StoreStatus =
  "loading" | "setup" | "signed-out" | "ready" | "error";

type SchoolStore = {
  status: StoreStatus;
  passwordRecovery: boolean;
  profile: SchoolProfile | null;
  user: User | null;
  classes: Classroom[];
  students: Student[];
  attendance: AttendanceRecord[];
  error: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  updatePassword: (password: string) => Promise<void>;
  initializeSchool: (schoolName: string, fullName: string) => Promise<void>;
  refresh: () => Promise<void>;
  addClass: (input: ClassInput) => Promise<void>;
  updateClass: (id: string, input: ClassInput) => Promise<void>;
  removeClass: (id: string) => Promise<void>;
  studentsIn: (classId: string) => Student[];
  addStudent: (classId: string, input: StudentInput) => Promise<void>;
  updateStudent: (id: string, input: StudentInput) => Promise<void>;
  removeStudent: (id: string) => Promise<void>;
  getMark: (studentId: string, date: string) => Mark | undefined;
  saveMarks: (changes: AttendanceChange[]) => Promise<void>;
};

const SchoolContext = createContext<SchoolStore | null>(null);

function friendlyDatabaseError(error: { code?: string; message?: string }) {
  if (error.code === "23505") {
    if (error.message?.includes("admission")) {
      return "Yeh admission number pehle se school mein maujood hai.";
    }
    return "Yeh roll number is class mein pehle se maujood hai.";
  }
  if (error.code === "23503" || error.code === "42501") {
    return "Is record ko badalne ki ijazat nahi hai, ya is class mein records maujood hain.";
  }
  if (error.code === "23514") return "Di gayi details valid nahi hain.";
  if (error.code === "PGRST116") return "Record ab maujood nahi hai.";
  return "Save nahi ho saka. Connection check karke dobara koshish karein.";
}

function requireNoError(
  error: { code?: string; message?: string } | null,
): void {
  if (error) throw new Error(friendlyDatabaseError(error));
}

function mapStudent(
  row: Database["public"]["Tables"]["students"]["Row"],
): Student {
  return {
    id: row.id,
    schoolId: row.school_id,
    classId: row.class_id,
    roll: row.roll,
    name: row.name,
    guardian: row.guardian_name || row.guardian || row.father_name,
    fatherName: row.father_name,
    guardianName: row.guardian_name,
    phone: row.phone,
    guardianPhone: row.guardian_phone,
    dob: row.dob ?? "",
    gender: row.gender,
    address: row.address,
    admissionNo: row.admission_no,
    admissionDate: row.admission_date,
    photoUrl: row.photo_url,
    status: row.status,
    notes: row.notes,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapClass(
  row: Database["public"]["Tables"]["classrooms"]["Row"],
): Classroom {
  return {
    id: row.id,
    schoolId: row.school_id,
    name: row.name,
    section: row.section,
    teacher: row.teacher,
  };
}

function mapAttendance(
  row: Database["public"]["Tables"]["attendance"]["Row"],
): AttendanceRecord {
  return {
    id: row.id,
    schoolId: row.school_id,
    studentId: row.student_id,
    date: row.attendance_date,
    mark: row.mark,
    remarks: row.remarks,
    updatedAt: row.updated_at,
  };
}

export function SchoolProvider({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<StoreStatus>(
    supabaseReady ? "loading" : "setup",
  );
  const [passwordRecovery, setPasswordRecovery] = useState(false);
  const [profile, setProfile] = useState<SchoolProfile | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [classes, setClasses] = useState<Classroom[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [error, setError] = useState<string | null>(null);

  const loadAccount = useCallback(async (nextUser: User | null) => {
    setUser(nextUser);
    setClasses([]);
    setStudents([]);
    setAttendance([]);
    setProfile(null);
    setError(null);
    if (!nextUser || !supabase) {
      setStatus(supabaseReady ? "signed-out" : "setup");
      return;
    }

    setStatus("loading");
    const profileResult = await supabase
      .from("staff_profiles")
      .select("*")
      .eq("user_id", nextUser.id)
      .maybeSingle();
    if (profileResult.error) {
      setError("Account details load nahi huin. Dobara koshish karein.");
      setStatus("error");
      return;
    }
    if (!profileResult.data) {
      setStatus("setup");
      return;
    }

    const schoolResult = await supabase
      .from("schools")
      .select("name")
      .eq("id", profileResult.data.school_id)
      .single();
    if (schoolResult.error) {
      setError("School details load nahi huin. Database setup check karein.");
      setStatus("error");
      return;
    }

    const profileWithSchool = {
      ...profileResult.data,
      school_name: schoolResult.data.name,
    };
    setProfile(profileWithSchool);
    const today = getToday();
    const historyDate = new Date(`${today}T00:00:00Z`);
    historyDate.setUTCDate(historyDate.getUTCDate() - 366);
    const historyFrom = historyDate.toISOString().slice(0, 10);
    const [classesResult, studentsResult, attendanceResult] = await Promise.all(
      [
        supabase.from("classrooms").select("*").order("name").order("section"),
        supabase.from("students").select("*").order("roll").limit(1000),
        supabase
          .from("attendance")
          .select("*")
          .gte("attendance_date", historyFrom)
          .lte("attendance_date", today)
          .order("attendance_date", { ascending: false })
          .limit(10000),
      ],
    );
    const dataError =
      classesResult.error || studentsResult.error || attendanceResult.error;
    if (dataError) {
      setError(
        "School records load nahi huin. Connection check karke retry karein.",
      );
      setStatus("error");
      return;
    }
    setClasses((classesResult.data ?? []).map(mapClass));
    setStudents((studentsResult.data ?? []).map(mapStudent));
    setAttendance((attendanceResult.data ?? []).map(mapAttendance));
    setStatus("ready");
  }, []);

  useEffect(() => {
    if (!supabase) return;
    let active = true;
    const syncUser = async (nextUser: User | null) => {
      if (active) await loadAccount(nextUser);
    };
    void supabase.auth.getSession().then(({ data, error: sessionError }) => {
      if (!active) return;
      if (sessionError) {
        setError(
          "Sign in state check nahi ho saka. Page refresh karke dekhein.",
        );
        setStatus("error");
        return;
      }
      void syncUser(data.session?.user ?? null);
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setPasswordRecovery(true);
      queueMicrotask(() => void syncUser(session?.user ?? null));
    });
    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, [loadAccount]);

  useEffect(() => {
    if (!supabase || status !== "ready" || !profile) return;
    const client = supabase;
    const today = getToday();
    const historyDate = new Date(`${today}T00:00:00Z`);
    historyDate.setUTCDate(historyDate.getUTCDate() - 366);
    const historyFrom = historyDate.toISOString().slice(0, 10);
    const refreshClasses = async () => {
      const { data, error: queryError } = await client
        .from("classrooms")
        .select("*")
        .order("name")
        .order("section");
      if (queryError) {
        setError("Class list refresh nahi ho saki. Connection check karein.");
        setStatus("error");
        return;
      }
      setClasses((data ?? []).map(mapClass));
    };
    const refreshStudents = async () => {
      const { data, error: queryError } = await client
        .from("students")
        .select("*")
        .order("roll")
        .limit(1000);
      if (queryError) {
        setError("Student list refresh nahi ho saki. Connection check karein.");
        setStatus("error");
        return;
      }
      setStudents((data ?? []).map(mapStudent));
    };
    const refreshAttendance = async () => {
      const { data, error: queryError } = await client
        .from("attendance")
        .select("*")
        .gte("attendance_date", historyFrom)
        .lte("attendance_date", today)
        .order("attendance_date", { ascending: false })
        .limit(10000);
      if (queryError) {
        setError("Attendance refresh nahi ho saki. Connection check karein.");
        setStatus("error");
        return;
      }
      setAttendance((data ?? []).map(mapAttendance));
    };
    const channel = client
      .channel(`school-live-${profile.school_id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "students",
          filter: `school_id=eq.${profile.school_id}`,
        },
        () => void refreshStudents(),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "classrooms",
          filter: `school_id=eq.${profile.school_id}`,
        },
        () => void refreshClasses(),
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "attendance",
          filter: `school_id=eq.${profile.school_id}`,
        },
        () => void refreshAttendance(),
      )
      .subscribe();
    return () => {
      void client.removeChannel(channel);
    };
  }, [profile, status]);

  const refresh = useCallback(async () => {
    if (!supabase || !user) return;
    if (!profile || status !== "ready") {
      await loadAccount(user);
      return;
    }

    setError(null);
    const today = getToday();
    const historyDate = new Date(`${today}T00:00:00Z`);
    historyDate.setUTCDate(historyDate.getUTCDate() - 366);
    const historyFrom = historyDate.toISOString().slice(0, 10);
    const [classesResult, studentsResult, attendanceResult] = await Promise.all(
      [
        supabase.from("classrooms").select("*").order("name").order("section"),
        supabase.from("students").select("*").order("roll").limit(1000),
        supabase
          .from("attendance")
          .select("*")
          .gte("attendance_date", historyFrom)
          .lte("attendance_date", today)
          .order("attendance_date", { ascending: false })
          .limit(10000),
      ],
    );
    const queryError =
      classesResult.error || studentsResult.error || attendanceResult.error;
    if (queryError) {
      setError(
        "Records refresh nahi huin. Connection check karke retry karein.",
      );
      setStatus("error");
      return;
    }
    setClasses((classesResult.data ?? []).map(mapClass));
    setStudents((studentsResult.data ?? []).map(mapStudent));
    setAttendance((attendanceResult.data ?? []).map(mapAttendance));
    setStatus("ready");
  }, [loadAccount, profile, status, user]);

  const store = useMemo<SchoolStore>(
    () => ({
      status,
      passwordRecovery,
      profile,
      user,
      classes,
      students,
      attendance,
      error,
      signIn: async (email, password) => {
        if (!supabase)
          throw new Error("Supabase settings pehle configure karein.");
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw new Error("Email ya password sahi nahi hai.");
      },
      signOut: async () => {
        if (!supabase) return;
        const { error: signOutError } = await supabase.auth.signOut();
        if (signOutError)
          throw new Error("Sign out nahi ho saka. Dobara koshish karein.");
      },
      sendPasswordReset: async (email) => {
        if (!supabase)
          throw new Error("Supabase settings pehle configure karein.");
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: `${window.location.origin}/` },
        );
        if (resetError)
          throw new Error("Reset link nahi bhej saka. Email check karein.");
      },
      updatePassword: async (password) => {
        if (!supabase)
          throw new Error("Supabase settings pehle configure karein.");
        const { error: updateError } = await supabase.auth.updateUser({
          password,
        });
        if (updateError)
          throw new Error(
            "Password update nahi ho saka. Link expire ho gaya ho sakta hai.",
          );
        setPasswordRecovery(false);
        await loadAccount(user);
      },
      initializeSchool: async (schoolName, fullName) => {
        if (!supabase)
          throw new Error("Supabase settings pehle configure karein.");
        const { error: setupError } = await supabase.rpc("initialize_school", {
          p_school_name: schoolName.trim(),
          p_full_name: fullName.trim(),
        });
        if (setupError) {
          throw new Error(
            setupError.message.includes("already belongs")
              ? "Is account ka school pehle se set up hai. Refresh karke dekhein."
              : "School setup nahi ho saka. Details check karke retry karein.",
          );
        }
        await loadAccount(user);
      },
      refresh,
      addClass: async (input) => {
        if (!supabase || !profile)
          throw new Error("School session available nahi hai.");
        const { error: insertError } = await supabase
          .from("classrooms")
          .insert({
            school_id: profile.school_id,
            name: input.name.trim(),
            section: input.section.trim(),
            teacher: input.teacher.trim(),
          });
        requireNoError(insertError);
        await refresh();
      },
      updateClass: async (id, input) => {
        if (!supabase) throw new Error("School session available nahi hai.");
        const { error: updateError } = await supabase
          .from("classrooms")
          .update({
            name: input.name.trim(),
            section: input.section.trim(),
            teacher: input.teacher.trim(),
          })
          .eq("id", id);
        requireNoError(updateError);
        await refresh();
      },
      removeClass: async (id) => {
        if (!supabase) throw new Error("School session available nahi hai.");
        const { error: deleteError } = await supabase
          .from("classrooms")
          .delete()
          .eq("id", id);
        requireNoError(deleteError);
        await refresh();
      },
      studentsIn: (classId) =>
        students
          .filter((student) => student.classId === classId)
          .sort((a, b) => a.roll - b.roll),
      addStudent: async (classId, input) => {
        if (!supabase || !profile)
          throw new Error("School session available nahi hai.");
        const { error: insertError } = await supabase.from("students").insert({
          class_id: classId,
          school_id: profile.school_id,
          roll: input.roll,
          name: input.name.trim(),
          guardian: input.guardianName.trim(),
          guardian_name: input.guardianName.trim(),
          father_name: input.fatherName.trim(),
          phone: input.phone.trim(),
          guardian_phone: input.guardianPhone.trim(),
          dob: input.dob || null,
          gender: input.gender,
          address: input.address.trim(),
          admission_no: input.admissionNo.trim(),
          admission_date: input.admissionDate,
          photo_url: input.photoUrl,
          status: input.status,
          notes: input.notes.trim(),
        });
        requireNoError(insertError);
        await refresh();
      },
      updateStudent: async (id, input) => {
        if (!supabase) throw new Error("School session available nahi hai.");
        const { error: updateError } = await supabase
          .from("students")
          .update({
            roll: input.roll,
            name: input.name.trim(),
            guardian: input.guardianName.trim(),
            guardian_name: input.guardianName.trim(),
            father_name: input.fatherName.trim(),
            phone: input.phone.trim(),
            guardian_phone: input.guardianPhone.trim(),
            dob: input.dob || null,
            gender: input.gender,
            address: input.address.trim(),
            admission_no: input.admissionNo.trim(),
            admission_date: input.admissionDate,
            photo_url: input.photoUrl,
            status: input.status,
            notes: input.notes.trim(),
            updated_at: new Date().toISOString(),
          })
          .eq("id", id);
        requireNoError(updateError);
        await refresh();
      },
      removeStudent: async (id) => {
        if (!supabase) throw new Error("School session available nahi hai.");
        const { error: deleteError } = await supabase
          .from("students")
          .delete()
          .eq("id", id);
        requireNoError(deleteError);
        await refresh();
      },
      getMark: (studentId, date) =>
        attendance.find(
          (record) => record.studentId === studentId && record.date === date,
        )?.mark,
      saveMarks: async (changes) => {
        if (changes.length === 0) return;
        if (!supabase || !profile)
          throw new Error("School session available nahi hai.");
        const { error: upsertError } = await supabase.from("attendance").upsert(
          changes.map(({ studentId: student_id, date, mark }) => ({
            school_id: profile.school_id,
            student_id,
            attendance_date: date,
            mark,
            updated_at: new Date().toISOString(),
          })),
          { onConflict: "student_id,attendance_date" },
        );
        requireNoError(upsertError);
        await refresh();
      },
    }),
    [
      attendance,
      classes,
      error,
      loadAccount,
      passwordRecovery,
      profile,
      refresh,
      status,
      students,
      user,
    ],
  );

  return (
    <SchoolContext.Provider value={store}>{children}</SchoolContext.Provider>
  );
}

export function useSchool() {
  const store = useContext(SchoolContext);
  if (!store) throw new Error("useSchool must be used inside SchoolProvider");
  return store;
}
