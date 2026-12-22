type Table<Row, Insert, Update = Partial<Insert>> = {
  Row: Row;
  Insert: Insert;
  Update: Update;
  Relationships: [];
};

export type Database = {
  public: {
    Tables: {
      schools: Table<
        { id: string; name: string; created_at: string },
        { id?: string; name: string; created_at?: string }
      >;
      staff_profiles: Table<
        {
          user_id: string;
          school_id: string;
          role: "teacher" | "admin";
          class_id: string | null;
          display_name: string;
          created_at: string;
        },
        {
          user_id: string;
          school_id: string;
          role?: "teacher" | "admin";
          class_id?: string | null;
          display_name?: string;
          created_at?: string;
        }
      >;
      classrooms: Table<
        {
          id: string;
          school_id: string;
          name: string;
          section: string;
          teacher: string;
          created_at: string;
        },
        {
          id?: string;
          school_id: string;
          name: string;
          section?: string;
          teacher?: string;
          created_at?: string;
        }
      >;
      students: Table<
        {
          id: string;
          school_id: string;
          class_id: string;
          roll: number;
          name: string;
          guardian: string;
          phone: string;
          dob: string | null;
          address: string;
          admission_no: string;
          notes: string;
          father_name: string;
          guardian_name: string;
          guardian_phone: string;
          gender: "female" | "male" | "other" | "unspecified";
          admission_date: string;
          photo_url: string | null;
          status: "active" | "inactive" | "graduated";
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          school_id?: string;
          class_id: string;
          roll: number;
          name: string;
          guardian?: string;
          phone?: string;
          dob?: string | null;
          address?: string;
          admission_no?: string;
          notes?: string;
          father_name?: string;
          guardian_name?: string;
          guardian_phone?: string;
          gender?: "female" | "male" | "other" | "unspecified";
          admission_date?: string;
          photo_url?: string | null;
          status?: "active" | "inactive" | "graduated";
          created_at?: string;
          updated_at?: string;
        }
      >;
      attendance: Table<
        {
          id: string;
          school_id: string;
          student_id: string;
          attendance_date: string;
          mark: "P" | "A" | "L";
          remarks: string;
          created_at: string;
          updated_at: string;
        },
        {
          id?: string;
          school_id?: string;
          student_id: string;
          attendance_date: string;
          mark: "P" | "A" | "L";
          remarks?: string;
          created_at?: string;
          updated_at?: string;
        }
      >;
    };
    Views: Record<string, never>;
    Functions: {
      current_school_id: { Args: Record<PropertyKey, never>; Returns: string };
      is_school_admin: { Args: Record<PropertyKey, never>; Returns: boolean };
      can_access_class: { Args: { target_class: string }; Returns: boolean };
      initialize_school: {
        Args: { p_school_name: string; p_full_name: string };
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
