"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type History = {
  id: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  timeSeconds: number;
  createdAt: string;
  percentage: number;
};

type TopicToReview = { topic: string; subject: string; correct: number; total: number; accuracy: number };
type SubjectSummary = { subject: string; correct: number; total: number; accuracy: number };
type ModuleSummary = { module: string; correct: number; total: number; points: number; maxPoints: number; accuracy: number };

export default function DashboardPage() {
  const [history, setHistory] = useState<History[]>([]);
  const [topics, setTopics] = useState<TopicToReview[]>([]);
  const [subjects, setSubjects] = useState<SubjectSummary[]>([]);
  const [modules, setModules] = useState<ModuleSummary[]>([]);
  const [stats, setStats] = useState({ totalAttempts: 0, bestScore: 0, avgScore: 0, maxScorePossible: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => r.json())
      .then((d) => {
        setHistory(d.history || []);
        setTopics(d.topicsToReview || []);
        setSubjects(d.subjectSummary || []);
        setModules(d.moduleSummary || []);
        setStats(d.stats || { totalAttempts: 0, bestScore: 0, avgScore: 0, maxScorePossible: 0 });
      })
      .finally(() => setLoading(false));
  }, []);

  function formatTime(sec: number) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}min ${s.toString().padStart(2, "0")}s`;
  }

  function fmtPts(n: number) {
    return Number.isInteger(n) ? n.toString() : n.toFixed(1);
  }

  if (loading) return <p className="text-gray-500">Carregando desempenho...</p>;

  if (stats.totalAttempts === 0) {
    return (
      <div className="card text-center space-y-3">
        <p className="text-gray-600">Você ainda não fez nenhuma prova.</p>
        <Link href="/quiz" className="btn-primary inline-block">Fazer minha primeira prova</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-sm text-gray-500">Tentativas</p>
          <p className="text-2xl font-bold text-gray-800">{stats.totalAttempts}</p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">Melhor pontuação</p>
          <p className="text-2xl font-bold text-brand-700">
            {fmtPts(stats.bestScore)}/{fmtPts(stats.maxScorePossible)}
          </p>
        </div>
        <div className="card text-center">
          <p className="text-sm text-gray-500">Média</p>
          <p className="text-2xl font-bold text-gray-800">
            {fmtPts(stats.avgScore)}/{fmtPts(stats.maxScorePossible)}
          </p>
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Desempenho por módulo (acumulado)</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {modules.map((m) => (
            <div key={m.module} className="border border-gray-200 rounded-lg p-3">
              <p className="text-sm font-medium text-gray-800">
                {m.module === "Geral" ? "Módulo I – Conhecimentos Gerais" : "Módulo II – Conhecimentos Específicos"}
              </p>
              <p className="text-xs text-gray-500 mb-1">
                {m.correct}/{m.total} questões corretas ({m.accuracy}%)
              </p>
              <p className="text-lg font-bold text-brand-700">
                {fmtPts(m.points)} / {fmtPts(m.maxPoints)} pts
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Desempenho por disciplina (acumulado)</h2>
        <div className="space-y-2">
          {subjects.map((s) => (
            <div key={s.subject}>
              <div className="flex justify-between text-sm mb-1">
                <span>{s.subject}</span>
                <span>{s.accuracy}% ({s.correct}/{s.total})</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div className="bg-brand-500 h-2 rounded-full" style={{ width: `${s.accuracy}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {topics.length > 0 && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-1">Temas que precisam de revisão</h2>
          <p className="text-sm text-gray-500 mb-3">Ordenados do menor para o maior aproveitamento.</p>
          <div className="space-y-2">
            {topics.slice(0, 20).map((t) => (
              <div key={t.topic} className="flex items-center justify-between border-b border-gray-100 py-2">
                <div>
                  <p className="text-sm font-medium text-gray-800">{t.topic}</p>
                  <p className="text-xs text-gray-400">{t.subject}</p>
                </div>
                <span
                  className={`text-sm font-semibold px-2 py-1 rounded-lg ${
                    t.accuracy < 50 ? "bg-red-50 text-red-600" : "bg-yellow-50 text-yellow-700"
                  }`}
                >
                  {t.accuracy}% ({t.correct}/{t.total})
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card">
        <h2 className="font-semibold text-gray-800 mb-3">Histórico de tentativas</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-200">
                <th className="py-2">Data</th>
                <th className="py-2">Pontos</th>
                <th className="py-2">Acertos</th>
                <th className="py-2">%</th>
                <th className="py-2">Tempo</th>
                <th className="py-2"></th>
              </tr>
            </thead>
            <tbody>
              {history.map((h) => (
                <tr key={h.id} className="border-b border-gray-100">
                  <td className="py-2">{new Date(h.createdAt).toLocaleString("pt-BR")}</td>
                  <td className="py-2 font-medium">
                    {fmtPts(h.score)}/{fmtPts(h.maxScore)}
                  </td>
                  <td className="py-2">{h.correctCount}/{h.totalQuestions}</td>
                  <td className="py-2">{h.percentage}%</td>
                  <td className="py-2">{formatTime(h.timeSeconds)}</td>
                  <td className="py-2">
                    <Link href={`/result/${h.id}`} className="text-brand-600 font-medium">
                      Ver detalhes
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
