import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { buildExam, getQuestionById } from "../../../../../data/exam";

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  const { questionIds } = buildExam();

  const examSession = await prisma.examSession.create({
    data: {
      userId: session.userId,
      questionIds
    }
  });

  const questions = questionIds.map((id) => {
    const q = getQuestionById(id)!;
    return {
      id: q.id,
      module: q.module,
      weight: q.weight,
      subject: q.subject,
      topic: q.topic,
      text: q.text,
      options: q.options
    };
  });

  return NextResponse.json({
    examSessionId: examSession.id,
    startedAt: examSession.startedAt,
    questions
  });
}
