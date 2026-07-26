import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { PROFILES } from "../../../../data/profiles";

export async function GET(req: NextRequest) {
  const session = await getSession();
  const profileParam = req.nextUrl.searchParams.get("profile");
  const profile = profileParam && profileParam !== "geral" ? profileParam : null;

  const attempts = await prisma.attempt.findMany({
    where: profile ? { profile } : undefined,
    orderBy: [{ score: "desc" }, { timeSeconds: "asc" }],
    include: { user: { select: { name: true } } }
  });

  const ranked = attempts.map((a, idx) => ({
    rank: idx + 1,
    attemptId: a.id,
    userId: a.userId,
    userName: a.user.name,
    profile: a.profile,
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

  // Contagem de tentativas por perfil, para montar as abas do ranking (só as que já têm dados).
  const countsRaw = await prisma.attempt.groupBy({ by: ["profile"], _count: { profile: true } });
  const profileCounts = countsRaw
    .map((c) => ({
      profile: c.profile,
      label: PROFILES.find((p) => p.id === c.profile)?.label || c.profile,
      count: c._count.profile
    }))
    .sort((a, b) => b.count - a.count);

  return NextResponse.json({ top10, myAttempts, totalAttempts: ranked.length, profileCounts });
}
