import { QUESTIONS, GERAL_PROPORTIONS, getQuestionByIdGeral, Question } from "./questions";
import {
  QUESTIONS_ESPECIFICAS,
  ESPECIFICO_PROPORTIONS,
  getQuestionByIdEspecifica,
  QuestionEspecifica
} from "./questions_especificas";
import { ProfileId, DEFAULT_PROFILE_ID } from "./profiles";

export type AnyQuestion = Question | QuestionEspecifica;

type EspecificoBank = {
  questions: QuestionEspecifica[];
  proportions: Record<string, number>;
  getById: (id: string) => QuestionEspecifica | undefined;
};

/**
 * Banco de questões do Módulo II (Conhecimentos Específicos) por perfil do edital.
 * Cada perfil tem 30 questões / 75 pontos, mas com disciplinas do seu próprio conteúdo
 * programático (Anexo I). Só perfis com banco cadastrado aqui podem ser selecionados
 * (ver `available` em data/profiles.ts).
 */
const ESPECIFICO_BANKS: Partial<Record<ProfileId, EspecificoBank>> = {
  desenvolvimento_software: {
    questions: QUESTIONS_ESPECIFICAS,
    proportions: ESPECIFICO_PROPORTIONS,
    getById: getQuestionByIdEspecifica
  }
};

function getEspecificoBank(profile: ProfileId): EspecificoBank {
  return ESPECIFICO_BANKS[profile] || ESPECIFICO_BANKS[DEFAULT_PROFILE_ID]!;
}

// Módulo I (40 questões, peso 1,0) + Módulo II (30 questões, peso 2,5) = 70 questões / 115 pontos,
// valores fixos para todos os cargos/perfis (item 9.5/9.6 do edital).
export const TOTAL_QUESTIONS_PER_EXAM =
  Object.values(GERAL_PROPORTIONS).reduce((a, b) => a + b, 0) + 30; // 40 + 30 = 70

export const MAX_SCORE =
  Object.values(GERAL_PROPORTIONS).reduce((a, b) => a + b, 0) * 1 + 30 * 2.5; // 40 + 75 = 115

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
 * + 30 questões do Módulo II (Específicas do perfil escolhido, peso 2,5 cada) = 70 questões / 115 pontos.
 * As questões de cada módulo são embaralhadas entre si; a ordem final mantém o
 * Módulo I antes do Módulo II (como nas provas reais da banca).
 */
export function buildExam(profile: ProfileId = DEFAULT_PROFILE_ID): { questionIds: string[] } {
  const bank = getEspecificoBank(profile);
  const geralSelected = shuffle(pickBySubject(QUESTIONS, GERAL_PROPORTIONS));
  const especificasSelected = shuffle(pickBySubject(bank.questions, bank.proportions));

  return {
    questionIds: [...geralSelected.map((q) => q.id), ...especificasSelected.map((q) => q.id)]
  };
}

export function getQuestionById(id: string): AnyQuestion | undefined {
  const geral = getQuestionByIdGeral(id);
  if (geral) return geral;
  for (const bank of Object.values(ESPECIFICO_BANKS)) {
    const q = bank.getById(id);
    if (q) return q;
  }
  return undefined;
}
