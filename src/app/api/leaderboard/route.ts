import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getSession();

  const attempts = await prisma.attempt.findMany({
    orderBy: [{ score: "desc" }, { timeSeconds: "asc" }],
    include: { user: { select: { name: true } } }
  });

  const ranked = attempts.map((a, idx) => ({
    rank: idx + 1,
    attemptId: a.id,
    userId: a.userId,
    userName: a.user.name,
    score: a.score,
    maxScore: a.maxScore,
    correctCount: a.correctCount,
    totalQuestions: a.totalQuestions,
    timeSeconds: a.timeSeconds,
    createdAt: a.createdAt,
    isCurrentUser: session ? a.userId === session.userId : false
  }));

  const top10 = ranked.slice(0, 10);
  const myAttempts = session ? ranked.filter((r) => r.userId === session.userId) : [];

  return NextResponse.json({ top10, myAttempts, totalAttempts: ranked.length });
}
