"use client";

import { useEffect, useState } from "react";

type Row = {
  rank: number;
  attemptId: string;
  userId: string;
  userName: string;
  score: number;
  maxScore: number;
  correctCount: number;
  totalQuestions: number;
  timeSeconds: number;
  createdAt: string;
  isCurrentUser: boolean;
};

export default function LeaderboardPage() {
  const [top10, setTop10] = useState<Row[]>([]);
  const [myAttempts, setMyAttempts] = useState<Row[]>([]);
  const [totalAttempts, setTotalAttempts] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/leaderboard")
      .then((r) => r.json())
      .then((d) => {
        setTop10(d.top10 || []);
        setMyAttempts(d.myAttempts || []);
        setTotalAttempts(d.totalAttempts || 0);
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

  if (loading) return <p className="text-gray-500">Carregando ranking...</p>;

  const myBestOutsideTop10 = myAttempts.find((m) => m.rank > 10);

  return (
    <div className="space-y-6">
      <div className="card">
        <h1 className="text-xl font-bold text-gray-800 mb-1">Top 10 - Melhores resultados</h1>
        <p className="text-sm text-gray-500 mb-4">
          Ranking por pontuação (40 questões Gerais × 1,0 + 30 Específicas × 2,5 = 115 pts máx.), com desempate
          pelo menor tempo de finalização, entre {totalAttempts} tentativa(s) registrada(s). Cada tentativa conta
          separadamente.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-200">
                <th className="py-2 w-12">#</th>
                <th className="py-2">Candidato</th>
                <th className="py-2">Pontos</th>
                <th className="py-2">Acertos</th>
                <th className="py-2">Tempo</th>
                <th className="py-2">Data</th>
              </tr>
            </thead>
            <tbody>
              {top10.map((row) => (
                <tr
                  key={row.attemptId}
                  className={`border-b border-gray-100 ${row.isCurrentUser ? "bg-brand-50" : ""}`}
                >
                  <td className="py-2 font-bold text-brand-700">{row.rank}º</td>
                  <td className="py-2">{row.userName}{row.isCurrentUser && " (você)"}</td>
                  <td className="py-2 font-medium">
                    {fmtPts(row.score)}/{fmtPts(row.maxScore)}
                  </td>
                  <td className="py-2">{row.correctCount}/{row.totalQuestions}</td>
                  <td className="py-2">{formatTime(row.timeSeconds)}</td>
                  <td className="py-2 text-gray-400">{new Date(row.createdAt).toLocaleDateString("pt-BR")}</td>
                </tr>
              ))}
              {top10.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-4 text-center text-gray-400">
                    Ainda não há tentativas registradas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {myBestOutsideTop10 && (
        <div className="card">
          <h2 className="font-semibold text-gray-800 mb-2">Sua melhor posição</h2>
          <p className="text-sm text-gray-600">
            Sua tentativa com {fmtPts(myBestOutsideTop10.score)}/{fmtPts(myBestOutsideTop10.maxScore)} pontos em{" "}
            {formatTime(myBestOutsideTop10.timeSeconds)} está na posição{" "}
            <span className="font-bold text-brand-700">{myBestOutsideTop10.rank}º</span> entre todos os
            participantes.
          </p>
        </div>
      )}
    </div>
  );
}
