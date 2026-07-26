import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { buildExam, getQuestionById } from "../../../../../data/exam";
import { DEFAULT_PROFILE_ID, isProfileAvailable, ProfileId } from "../../../../../data/profiles";

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Não autenticado." }, { status: 401 });

  let requestedProfile: string | undefined;
  try {
    const body = await req.json();
    requestedProfile = body?.profile;
  } catch {
    // corpo vazio é aceitável, usa o perfil padrão
  }

  const profile: ProfileId =
    requestedProfile && isProfileAvailable(requestedProfile) ? (requestedProfile as ProfileId) : DEFAULT_PROFILE_ID;

  const { questionIds } = buildExam(profile);

  const examSession = await prisma.examSession.create({
    data: {
      userId: session.userId,
      profile,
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
    profile,
    questions
  });
}
