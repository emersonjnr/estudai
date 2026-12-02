/** Tipos das linhas do banco usadas na interface (espelham supabase/migrations). */
export type TopicStatus = "nao" | "estudando" | "revisar" | "dominado";
export type Priority = "alta" | "media" | "baixa";

export interface UserExam {
  id: string;
  exam_id: string | null;
  title: string;
  exam_date: string | null;
  base_synced_at?: string | null;
}

export interface UserPart {
  id: string;
  name: string;
  color: string;
  questions_count: number | null;
  weight: number | null;
  sort: number;
  /** Parte "Cursos base" (opcional, fora do simulado). */
  is_base?: boolean;
}

export interface UserTopic {
  id: string;
  user_part_id: string;
  topic_id: string | null;
  title: string;
  priority: Priority | null;
  status: TopicStatus;
  rev_24h: boolean;
  rev_7d: boolean;
  rev_30d: boolean;
  first_session_on: string | null;
  created_at: string;
  sort?: number | null;
}

export interface Card {
  id: string;
  user_topic_id: string;
  type: "mc" | "flash";
  question: string;
  answer: string | null;
  options: string[] | null;
  correct_index: number | null;
  explanation: string | null;
  srs: unknown | null;
  due: string;
}

export interface StudySession {
  id: string;
  user_topic_id: string | null;
  day: string;
  steps_done: boolean[];
  questions_count: number;
  correct_count: number;
}

export const STATUS: Record<TopicStatus, { label: string; icon: string }> = {
  nao: { label: "Não iniciado", icon: "🌱" },
  estudando: { label: "Estudando", icon: "📖" },
  revisar: { label: "Revisar", icon: "🔁" },
  dominado: { label: "Dominado", icon: "🏆" },
};

export const PRIORITY: Record<Priority, string> = { alta: "Alta", media: "Média", baixa: "Baixa" };
