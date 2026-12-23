export const MARK = 'ZND1:';
export type Exam = { id: number; date: string; nets: number[] };
export type Task = { id: number; day: number; lesson: string; topic: string; done: boolean };
export type Student = { id: string; name: string; sent: number; exams: Exam[]; tasks: Task[] };

export function parse(text: string): Student | null {
  const i = text.indexOf(MARK);
  if (i < 0) return null;
  try {
    const d = JSON.parse(text.slice(i + MARK.length).trim());
    const ok = typeof d.id === 'string' && typeof d.name === 'string' && Number.isFinite(d.sent) &&
      Array.isArray(d.exams) && d.exams.every((e: Exam) => typeof e.date === 'string' && Array.isArray(e.nets) && e.nets.length === 4 && e.nets.every(Number.isFinite)) &&
      Array.isArray(d.tasks) && d.tasks.every((t: Task) => t.day >= 0 && t.day <= 6 && typeof t.lesson === 'string' && typeof t.topic === 'string');
    return ok ? d : null;
  } catch {
    return null;
  }
}
