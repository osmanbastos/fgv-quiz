"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PROFILES, DEFAULT_PROFILE_ID, ProfileId } from "../../../data/profiles";

type QuizQuestion = {
  id: string;
  module: "Geral" | "Específicas";
  weight: number;
  subject: string;
  topic: string;
  text: string;
  options: string[];
};

export default function QuizPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<"idle" | "loading" | "inprogress" | "submitting">("idle");
  const [examSessionId, setExamSessionId] = useState<string | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");
  const [profile, setProfile] = useState<ProfileId>(DEFAULT_PROFILE_ID);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (phase === "inprogress" && startedAt) {
      timerRef.current = setInterval(() => {
        setElapsed(Math.floor((Date.now() - startedAt) / 1000));
      }, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [phase, startedAt]);

  async function startExam() {
    setPhase("loading");
    setError("");
    try {
      const res = await fetch("/api/quiz/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao iniciar prova.");
        setPhase("idle");
        return;
      }
      setExamSessionId(data.examSessionId);
      setQuestions(data.questions);
      setStartedAt(new Date(data.startedAt).getTime());
      setAnswers({});
      setPhase("inprogress");
    } catch {
      setError("Erro de conexão ao iniciar a prova.");
      setPhase("idle");
    }
  }

  function selectAnswer(questionId: string, index: number) {
    setAnswers((prev) => ({ ...prev, [questionId]: index }));
  }

  async function submitExam() {
    if (!examSessionId) return;
    setPhase("submitting");
    setError("");
    const payload = {
      examSessionId,
      answers: questions.map((q) => ({
        questionId: q.id,
        selectedIndex: answers[q.id] ?? null
      }))
    };
    try {
      const res = await fetch("/api/quiz/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Erro ao enviar prova.");
        setPhase("inprogress");
        return;
      }
      router.push(`/result/${data.attemptId}`);
    } catch {
      setError("Erro de conexão ao enviar a prova.");
      setPhase("inprogress");
    }
  }

  const answeredCount = Object.keys(answers).length;

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60).toString().padStart(2, "0");
    const s = (sec % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  if (phase === "idle" || phase === "loading") {
    const selected = PROFILES.find((p) => p.id === profile);
    return (
      <div className="card max-w-xl mx-auto text-center space-y-4">
        <h1 className="text-xl font-bold text-gray-800">Pronto para começar?</h1>
        <p className="text-gray-600">
          Você receberá <b>70 questões</b>: 40 do <b>Módulo I – Conhecimentos Gerais</b> (12 Português, 12 Inglês,
          5 Raciocínio Lógico, 6 Atualidades/IA, 5 Legislação — peso 1,0 cada) e 30 do{" "}
          <b>Módulo II – Conhecimentos Específicos</b> do perfil escolhido (peso 2,5 cada). Pontuação máxima:{" "}
          <b>115 pontos</b>. O tempo começa a contar assim que a prova iniciar.
        </p>

        <div className="text-left">
          <label htmlFor="profile-select" className="block text-sm font-medium text-gray-700 mb-1">
            Perfil (Cargo/Perfil do edital)
          </label>
          <select
            id="profile-select"
            className="w-full border border-gray-300 rounded-lg p-2 text-sm"
            value={profile}
            onChange={(e) => setProfile(e.target.value as ProfileId)}
          >
            {PROFILES.map((p) => (
              <option key={p.id} value={p.id} disabled={!p.available}>
                {p.number}. {p.label}
                {!p.available ? " (em breve)" : ""}
              </option>
            ))}
          </select>
          {selected && !selected.available && (
            <p className="text-xs text-amber-600 mt-1">
              Este perfil ainda não tem banco de questões específicas próprio. Selecione outro perfil disponível.
            </p>
          )}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          className="btn-primary"
          onClick={startExam}
          disabled={phase === "loading" || !selected?.available}
        >
          {phase === "loading" ? "Preparando..." : "Iniciar nova prova"}
        </button>
      </div>
    );
  }

  let lastModule: string | null = null;

  return (
    <div className="space-y-6 pb-24">
      <div className="sticky top-0 z-10 bg-[#f5f7fb]/95 backdrop-blur border-b border-gray-200 py-3 flex items-center justify-between">
        <div className="text-sm text-gray-600">
          Respondidas: <span className="font-semibold">{answeredCount}</span> / {questions.length}
        </div>
        <div className="text-lg font-bold text-brand-700 tabular-nums">⏱ {formatTime(elapsed)}</div>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {questions.map((q, idx) => {
        const showModuleHeader = q.module !== lastModule;
        lastModule = q.module;
        return (
          <div key={q.id}>
            {showModuleHeader && (
              <div className="pt-2 pb-1">
                <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wide">
                  {q.module === "Geral" ? "Módulo I – Conhecimentos Gerais (peso 1,0)" : "Módulo II – Conhecimentos Específicos (peso 2,5)"}
                </h2>
              </div>
            )}
            <div className="card">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">
                  {idx + 1}. {q.subject}
                </span>
                <span className="text-xs text-gray-400">{q.topic}</span>
              </div>
              <p className="text-gray-800 mb-3">{q.text}</p>
              <div className="space-y-2">
                {q.options.map((opt, i) => (
                  <label
                    key={i}
                    className={`flex items-start gap-2 p-2 rounded-lg border cursor-pointer text-sm ${
                      answers[q.id] === i ? "border-brand-500 bg-brand-50" : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name={q.id}
                      className="mt-1"
                      checked={answers[q.id] === i}
                      onChange={() => selectAnswer(q.id, i)}
                    />
                    <span>
                      <b>{String.fromCharCode(65 + i)})</b> {opt}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );
      })}

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <span className="text-sm text-gray-500">
            {answeredCount < questions.length
              ? `Faltam ${questions.length - answeredCount} questões para responder (pode enviar mesmo assim).`
              : "Todas as questões foram respondidas."}
          </span>
          <button className="btn-primary" onClick={submitExam} disabled={phase === "submitting"}>
            {phase === "submitting" ? "Enviando..." : "Finalizar prova"}
          </button>
        </div>
      </div>
    </div>
  );
}
