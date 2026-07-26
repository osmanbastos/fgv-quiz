import { getQuestionById } from "../../data/exam";

export type Answer = { questionId: string; selectedIndex: number | null };

export function gradeExam(questionIds: string[], answers: Answer[]) {
  const answerMap = new Map(answers.map((a) => [a.questionId, a.selectedIndex]));

  let score = 0; // pontos ponderados
  let correctCount = 0; // número de acertos (sem peso)
  const detailedAnswers: any[] = [];

  const subjectBreakdown: Record<string, { correct: number; total: number }> = {};
  const topicBreakdown: Record<string, { correct: number; total: number; subject: string }> = {};
  const moduleBreakdown: Record<string, { correct: number; total: number; points: number; maxPoints: number }> = {};

  for (const id of questionIds) {
    const q = getQuestionById(id);
    if (!q) continue;
    const selected = answerMap.has(id) ? answerMap.get(id)! : null;
    const isCorrect = selected !== null && selected === q.correctIndex;

    if (isCorrect) {
      score += q.weight;
      correctCount++;
    }

    subjectBreakdown[q.subject] = subjectBreakdown[q.subject] || { correct: 0, total: 0 };
    subjectBreakdown[q.subject].total++;
    if (isCorrect) subjectBreakdown[q.subject].correct++;

    topicBreakdown[q.topic] = topicBreakdown[q.topic] || { correct: 0, total: 0, subject: q.subject };
    topicBreakdown[q.topic].total++;
    if (isCorrect) topicBreakdown[q.topic].correct++;

    moduleBreakdown[q.module] = moduleBreakdown[q.module] || { correct: 0, total: 0, points: 0, maxPoints: 0 };
    moduleBreakdown[q.module].total++;
    moduleBreakdown[q.module].maxPoints += q.weight;
    if (isCorrect) {
      moduleBreakdown[q.module].correct++;
      moduleBreakdown[q.module].points += q.weight;
    }

    detailedAnswers.push({
      questionId: id,
      module: q.module,
      weight: q.weight,
      subject: q.subject,
      topic: q.topic,
      selectedIndex: selected,
      correctIndex: q.correctIndex,
      correct: isCorrect
    });
  }

  const maxScore = questionIds.reduce((sum, id) => {
    const q = getQuestionById(id);
    return sum + (q ? q.weight : 0);
  }, 0);

  return {
    score: Math.round(score * 100) / 100,
    maxScore: Math.round(maxScore * 100) / 100,
    correctCount,
    totalQuestions: questionIds.length,
    detailedAnswers,
    subjectBreakdown,
    topicBreakdown,
    moduleBreakdown
  };
}
