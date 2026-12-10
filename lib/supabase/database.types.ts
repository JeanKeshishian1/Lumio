export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  public: {
    Tables: {
      ask_log: {
        Row: {
          asked_at: string;
          id: string;
          local_date: string;
          topic_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          asked_at?: string;
          id?: string;
          local_date: string;
          topic_id: string;
          user_id?: string;
        };
        Update: {
          asked_at?: string;
          id?: string;
          local_date?: string;
          topic_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      lesson_notes: {
        Row: {
          body: string | null;
          created_at: string;
          id: string;
          part: number;
          quote: string | null;
          topic_id: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          body?: string | null;
          created_at?: string;
          id?: string;
          part: number;
          quote?: string | null;
          topic_id: string;
          updated_at?: string;
          user_id?: string;
        };
        Update: {
          body?: string | null;
          created_at?: string;
          id?: string;
          part?: number;
          quote?: string | null;
          topic_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      photo_cards: {
        Row: {
          back: string;
          created_at: string;
          front: string;
          id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          back: string;
          created_at?: string;
          front: string;
          id?: string;
          user_id?: string;
        };
        Update: {
          back?: string;
          created_at?: string;
          front?: string;
          id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      photo_scans: {
        Row: {
          id: string;
          local_date: string;
          scanned_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          id?: string;
          local_date: string;
          scanned_at?: string;
          user_id?: string;
        };
        Update: {
          id?: string;
          local_date?: string;
          scanned_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      pomodoro_sessions: {
        Row: {
          finished_at: string;
          minutes: number;
          started_at: string;
          topic_id: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          finished_at?: string;
          minutes: number;
          started_at: string;
          topic_id?: string | null;
          user_id: string;
        };
        Update: {
          finished_at?: string;
          minutes?: number;
          started_at?: string;
          topic_id?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      profile: {
        Row: {
          accent: string;
          accent_hue: number | null;
          created_at: string;
          exam_date_biology: string;
          exam_date_chemistry: string;
          level: number;
          pomodoro_break_minutes: number;
          pomodoro_focus_minutes: number;
          reminder_window_end: string;
          reminder_window_start: string;
          reminders_per_day: number;
          savage_mode: boolean;
          sound_on: boolean;
          study_start_date: string;
          theme_mode: string;
          time_zone: string;
          updated_at: string;
          user_id: string;
          weekly_minutes: number[];
          xp: number;
        };
        ComputedFields: never;
        Insert: {
          accent?: string;
          accent_hue?: number | null;
          created_at?: string;
          exam_date_biology?: string;
          exam_date_chemistry?: string;
          level?: number;
          pomodoro_break_minutes?: number;
          pomodoro_focus_minutes?: number;
          reminder_window_end?: string;
          reminder_window_start?: string;
          reminders_per_day?: number;
          savage_mode?: boolean;
          sound_on?: boolean;
          study_start_date?: string;
          theme_mode?: string;
          time_zone?: string;
          updated_at?: string;
          user_id: string;
          weekly_minutes?: number[];
          xp?: number;
        };
        Update: {
          accent?: string;
          accent_hue?: number | null;
          created_at?: string;
          exam_date_biology?: string;
          exam_date_chemistry?: string;
          level?: number;
          pomodoro_break_minutes?: number;
          pomodoro_focus_minutes?: number;
          reminder_window_end?: string;
          reminder_window_start?: string;
          reminders_per_day?: number;
          savage_mode?: boolean;
          sound_on?: boolean;
          study_start_date?: string;
          theme_mode?: string;
          time_zone?: string;
          updated_at?: string;
          user_id?: string;
          weekly_minutes?: number[];
          xp?: number;
        };
        Relationships: [];
      };
      push_subscriptions: {
        Row: {
          auth: string;
          created_at: string;
          device_label: string | null;
          endpoint: string;
          last_sent_at: string | null;
          p256dh: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          auth: string;
          created_at?: string;
          device_label?: string | null;
          endpoint: string;
          last_sent_at?: string | null;
          p256dh: string;
          user_id: string;
        };
        Update: {
          auth?: string;
          created_at?: string;
          device_label?: string | null;
          endpoint?: string;
          last_sent_at?: string | null;
          p256dh?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      quiz_answers: {
        Row: {
          answered_at: string;
          attempt_id: string;
          correct: boolean;
          given: NonNullable<Json>;
          question_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          answered_at?: string;
          attempt_id: string;
          correct: boolean;
          given: NonNullable<Json>;
          question_id: string;
          user_id: string;
        };
        Update: {
          answered_at?: string;
          attempt_id?: string;
          correct?: boolean;
          given?: NonNullable<Json>;
          question_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "quiz_answers_attempt_id_fkey";
            columns: ["attempt_id"];
            isOneToOne: false;
            referencedRelation: "quiz_attempts";
            referencedColumns: ["id"];
          },
        ];
      };
      quiz_attempts: {
        Row: {
          correct_count: number;
          finished_at: string;
          id: string;
          kind: string;
          passed: boolean;
          question_count: number;
          scope_id: string;
          score: number;
          started_at: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          correct_count: number;
          finished_at?: string;
          id?: string;
          kind: string;
          passed: boolean;
          question_count: number;
          scope_id: string;
          score: number;
          started_at?: string | null;
          user_id: string;
        };
        Update: {
          correct_count?: number;
          finished_at?: string;
          id?: string;
          kind?: string;
          passed?: boolean;
          question_count?: number;
          scope_id?: string;
          score?: number;
          started_at?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      reminders: {
        Row: {
          done_at: string | null;
          id: string;
          item_id: string | null;
          kind: string;
          local_date: string;
          send_at: string;
          sent_at: string | null;
          skipped_at: string | null;
          url: string | null;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          done_at?: string | null;
          id?: string;
          item_id?: string | null;
          kind: string;
          local_date: string;
          send_at: string;
          sent_at?: string | null;
          skipped_at?: string | null;
          url?: string | null;
          user_id: string;
        };
        Update: {
          done_at?: string | null;
          id?: string;
          item_id?: string | null;
          kind?: string;
          local_date?: string;
          send_at?: string;
          sent_at?: string | null;
          skipped_at?: string | null;
          url?: string | null;
          user_id?: string;
        };
        Relationships: [];
      };
      review_items: {
        Row: {
          created_at: string;
          due_on: string | null;
          item_id: string;
          kind: string;
          last_result: boolean;
          last_wrong_given: Json | null;
          mastered_at: string | null;
          step: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          due_on?: string | null;
          item_id: string;
          kind: string;
          last_result: boolean;
          last_wrong_given?: Json | null;
          mastered_at?: string | null;
          step: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          due_on?: string | null;
          item_id?: string;
          kind?: string;
          last_result?: boolean;
          last_wrong_given?: Json | null;
          mastered_at?: string | null;
          step?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      step_progress: {
        Row: {
          done_at: string;
          step_key: string;
          topic_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          done_at?: string;
          step_key: string;
          topic_id: string;
          user_id: string;
        };
        Update: {
          done_at?: string;
          step_key?: string;
          topic_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      streak_days: {
        Row: {
          closed_at: string;
          local_date: string;
          status: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          closed_at?: string;
          local_date: string;
          status: string;
          user_id: string;
        };
        Update: {
          closed_at?: string;
          local_date?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      streak_state: {
        Row: {
          current: number;
          freeze_month: string;
          freezes_used: number;
          last_closed: string;
          longest: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          current?: number;
          freeze_month: string;
          freezes_used?: number;
          last_closed: string;
          longest?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          current?: number;
          freeze_month?: string;
          freezes_used?: number;
          last_closed?: string;
          longest?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      topic_progress: {
        Row: {
          best_quiz_score: number | null;
          completed_at: string | null;
          created_at: string;
          exercises_done_at: string | null;
          explanation_read_at: string | null;
          quiz_passed_at: string | null;
          topic_id: string;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          best_quiz_score?: number | null;
          completed_at?: string | null;
          created_at?: string;
          exercises_done_at?: string | null;
          explanation_read_at?: string | null;
          quiz_passed_at?: string | null;
          topic_id: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          best_quiz_score?: number | null;
          completed_at?: string | null;
          created_at?: string;
          exercises_done_at?: string | null;
          explanation_read_at?: string | null;
          quiz_passed_at?: string | null;
          topic_id?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      is_time_zone: { Args: { tz: string }; Returns: boolean };
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  "public"
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {},
  },
} as const;
