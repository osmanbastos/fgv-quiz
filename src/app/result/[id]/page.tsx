import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { getQuestionById } from "../../../../data/exam";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

export default async function ResultPage({ params }: { params: { id: string } }) {
  const session = await getSession();
  if (!session) redirect("/login");

  const attempt = await prisma.attempt.findUnique({ where: { id: params.id } });
  if (!attempt || attempt.userId !== session.userId) notFound();

  const percentage = Math.round((attempt.score / attempt.maxScore) * 100);
  const subjectBreakdown = attempt.subjectBreakdown as Record<string, { correct: number; total: number }>;
  const moduleBreakdown = attempt.moduleBreakdown as Record<
    string,
    { correct: number; total: number; points: number; maxPoints: number }
  >;
  const answers = attempt.answers as any[];
  const wrongAnswers = answers.filter((a) => !a.correct);

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}min ${s.toString().padStart(2, "0")}s`;
  }

  function fmtPts(n: number) {
    return Number.isInteger(n) ? n.toString() : n.toFixed(1);
  }

  return (
    <div className="space-y-6">
      <div className="card text-center">
        <p className="text-sm text-gray-500">Resultado da tentativa</p>
        <h1 className="text-4xl font-bold text-brand-700 mt-1">
          {fmtPts(attempt.score)} / {fmtPts(attempt.maxScore)} pontos
        </h1>
        <p className="text-gray-600">
          {attempt.correctCount}/{attempt.totalQuestions} questões corretas · {percentage}% de aproveitamento · Tempo:{" "}
          {formatTime(attempt.timeSeconds)}
        </p>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Desempenho por módulo</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {Object.entries(moduleBreakdown).map(([mod, v]) => (
            <div key={mod} className="border border-gray-200 rounded-lg p-3">
              <p className="text-sm font-medium text-gray-800">
                {mod === "Geral" ? "Módulo I – Conhecimentos Gerais" : "Módulo II – Conhecimentos Específicos"}
              </p>
              <p className="text-xs text-gray-500 mb-2">
                {v.correct}/{v.total} questões · peso {mod === "Geral" ? "1,0" : "2,5"} cada
              </p>
              <p className="text-lg font-bold text-brand-700">
                {fmtPts(v.points)} / {fmtPts(v.maxPoints)} pts
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Desempenho por disciplina</h2>
        <div className="space-y-2">
          {Object.entries(subjectBreakdown).map(([subject, v]) => (
            <div key={subject}>
              <div className="flex justify-between text-sm mb-1">
                <span>{subject}</span>
                <span>
                  {v.correct}/{v.total}
                </span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div
                  className="bg-brand-500 h-2 rounded-full"
                  style={{ width: `${(v.correct / v.total) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {wrongAnswers.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-3">
            Questões para revisar ({wrongAnswers.length})
          </h2>
          <div className="space-y-4">
            {wrongAnswers.map((a) => {
              const q = getQuestionById(a.questionId);
              if (!q) return null;
              return (
                <div key={a.questionId} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex justify-between text-xs text-gray-400 mb-1">
                    <span>
                      {q.subject} · {q.module === "Geral" ? "peso 1,0" : "peso 2,5"}
                    </span>
                    <span>{q.topic}</span>
                  </div>
                  <p className="text-sm text-gray-800 mb-2">{q.text}</p>
                  <p className="text-sm text-red-600">
                    Sua resposta: {a.selectedIndex !== null ? String.fromCharCode(65 + a.selectedIndex) : "não respondida"}
                  </p>
                  <p className="text-sm text-green-700">
                    Resposta correta: {String.fromCharCode(65 + q.correctIndex)}) {q.options[q.correctIndex]}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="flex gap-3 justify-center">
        <Link href="/quiz" className="btn-primary">Fazer nova prova</Link>
        <Link href="/dashboard" className="btn-secondary">Ver meu desempenho</Link>
      </div>
    </div>
  );
}
