import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  const attempts = await prisma.attempt.findMany({
    where: { userId: session.userId },
    orderBy: { createdAt: "desc" }
  });

  const history = attempts.map((a) => ({
    id: a.id,
    score: a.score,
    maxScore: a.maxScore,
    correctCount: a.correctCount,
    totalQuestions: a.totalQuestions,
    timeSeconds: a.timeSeconds,
    createdAt: a.createdAt,
    percentage: Math.round((a.score / a.maxScore) * 100)
  }));

  // Agrega tópicos e disciplinas entre todas as tentativas
  const topicAgg: Record<string, { correct: number; total: number; subject: string }> = {};
  const subjectAgg: Record<string, { correct: number; total: number }> = {};
  const moduleAgg: Record<string, { correct: number; total: number; points: number; maxPoints: number }> = {};

  for (const a of attempts) {
    const tb = a.topicBreakdown as Record<string, { correct: number; total: number; subject: string }>;
    for (const [topic, v] of Object.entries(tb)) {
      topicAgg[topic] = topicAgg[topic] || { correct: 0, total: 0, subject: v.subject };
      topicAgg[topic].correct += v.correct;
      topicAgg[topic].total += v.total;
    }
    const sb = a.subjectBreakdown as Record<string, { correct: number; total: number }>;
    for (const [subject, v] of Object.entries(sb)) {
      subjectAgg[subject] = subjectAgg[subject] || { correct: 0, total: 0 };
      subjectAgg[subject].correct += v.correct;
      subjectAgg[subject].total += v.total;
    }
    const mb = a.moduleBreakdown as Record<string, { correct: number; total: number; points: number; maxPoints: number }>;
    for (const [mod, v] of Object.entries(mb)) {
      moduleAgg[mod] = moduleAgg[mod] || { correct: 0, total: 0, points: 0, maxPoints: 0 };
      moduleAgg[mod].correct += v.correct;
      moduleAgg[mod].total += v.total;
      moduleAgg[mod].points += v.points;
      moduleAgg[mod].maxPoints += v.maxPoints;
    }
  }

  const topicsToReview = Object.entries(topicAgg)
    .map(([topic, v]) => ({
      topic,
      subject: v.subject,
      correct: v.correct,
      total: v.total,
      accuracy: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0
    }))
    .filter((t) => t.total > 0 && t.accuracy < 100)
    .sort((a, b) => a.accuracy - b.accuracy);

  const subjectSummary = Object.entries(subjectAgg).map(([subject, v]) => ({
    subject,
    correct: v.correct,
    total: v.total,
    accuracy: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0
  }));

  const moduleSummary = Object.entries(moduleAgg).map(([mod, v]) => ({
    module: mod,
    correct: v.correct,
    total: v.total,
    points: Math.round(v.points * 100) / 100,
    maxPoints: Math.round(v.maxPoints * 100) / 100,
    accuracy: v.total > 0 ? Math.round((v.correct / v.total) * 100) : 0
  }));

  const bestScore = attempts.length ? Math.max(...attempts.map((a) => a.score)) : 0;
  const avgScore = attempts.length
    ? Math.round((attempts.reduce((s, a) => s + a.score, 0) / attempts.length) * 10) / 10
    : 0;
  const maxScorePossible = attempts.length ? attempts[0].maxScore : 0;

  return NextResponse.json({
    history,
    topicsToReview,
    subjectSummary,
    moduleSummary,
    stats: { totalAttempts: attempts.length, bestScore, avgScore, maxScorePossible }
  });
}
