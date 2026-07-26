import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { gradeExam } from "@/lib/grade";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  const { examSessionId, answers } = await req.json();
  if (!examSessionId || !Array.isArray(answers)) {
    return NextResponse.json({ error: "Dados inválidos." }, { status: 400 });
  }

  const examSession = await prisma.examSession.findUnique({ where: { id: examSessionId } });
  if (!examSession || examSession.userId !== session.userId) {
    return NextResponse.json({ error: "Tentativa não encontrada." }, { status: 404 });
  }
  if (examSession.submitted) {
    return NextResponse.json({ error: "Esta tentativa já foi finalizada." }, { status: 409 });
  }

  const questionIds = examSession.questionIds as string[];
  const {
    score,
    maxScore,
    correctCount,
    totalQuestions,
    detailedAnswers,
    subjectBreakdown,
    topicBreakdown,
    moduleBreakdown
  } = gradeExam(questionIds, answers);

  const timeSeconds = Math.max(1, Math.round((Date.now() - new Date(examSession.startedAt).getTime()) / 1000));

  const attempt = await prisma.attempt.create({
    data: {
      userId: session.userId,
      examSessionId: examSession.id,
      profile: examSession.profile,
      score,
      maxScore,
      correctCount,
      totalQuestions,
      timeSeconds,
      answers: detailedAnswers,
      subjectBreakdown,
      topicBreakdown,
      moduleBreakdown
    }
  });

  await prisma.examSession.update({ where: { id: examSession.id }, data: { submitted: true } });

  return NextResponse.json({ attemptId: attempt.id, score, maxScore, correctCount, totalQuestions, timeSeconds });
}
