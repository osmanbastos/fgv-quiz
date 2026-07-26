import { QUESTIONS, GERAL_PROPORTIONS, getQuestionByIdGeral, Question } from "./questions";
import {
  QUESTIONS_ESPECIFICAS,
  ESPECIFICO_PROPORTIONS,
  getQuestionByIdEspecifica,
  QuestionEspecifica
} from "./questions_especificas";

export type AnyQuestion = Question | QuestionEspecifica;

export const TOTAL_QUESTIONS_PER_EXAM =
  Object.values(GERAL_PROPORTIONS).reduce((a, b) => a + b, 0) +
  Object.values(ESPECIFICO_PROPORTIONS).reduce((a, b) => a + b, 0); // 40 + 30 = 70

export const MAX_SCORE =
  Object.values(GERAL_PROPORTIONS).reduce((a, b) => a + b, 0) * 1 +
  Object.values(ESPECIFICO_PROPORTIONS).reduce((a, b) => a + b, 0) * 2.5; // 40 + 75 = 115

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickBySubject<T extends { subject: string }>(
  pool: T[],
  proportions: Record<string, number>
): T[] {
  const bySubject: Record<string, T[]> = {};
  for (const q of pool) {
    bySubject[q.subject] = bySubject[q.subject] || [];
    bySubject[q.subject].push(q);
  }
  const selected: T[] = [];
  for (const subject of Object.keys(proportions)) {
    const need = proportions[subject];
    const shuffled = shuffle(bySubject[subject] || []);
    selected.push(...shuffled.slice(0, need));
  }
  return selected;
}

/**
 * Monta uma nova tentativa de prova: 40 questões do Módulo I (Geral, peso 1,0 cada)
 * + 30 questões do Módulo II (Específicas, peso 2,5 cada) = 70 questões / 115 pontos.
 * As questões de cada módulo são embaralhadas entre si; a ordem final mantém o
 * Módulo I antes do Módulo II (como nas provas reais da banca).
 */
export function buildExam(): { questionIds: string[] } {
  const geralSelected = shuffle(pickBySubject(QUESTIONS, GERAL_PROPORTIONS));
  const especificasSelected = shuffle(pickBySubject(QUESTIONS_ESPECIFICAS, ESPECIFICO_PROPORTIONS));

  return {
    questionIds: [...geralSelected.map((q) => q.id), ...especificasSelected.map((q) => q.id)]
  };
}

export function getQuestionById(id: string): AnyQuestion | undefined {
  return getQuestionByIdGeral(id) || getQuestionByIdEspecifica(id);
}
