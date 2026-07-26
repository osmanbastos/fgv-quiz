import { getSession } from "@/lib/session";
import Link from "next/link";

export default async function Home() {
  const session = await getSession();

  return (
    <div className="space-y-6">
      <div className="card">
        <h1 className="text-2xl font-bold text-gray-800">Olá, {session?.name?.split(" ")[0] || "candidato"} 👋</h1>
        <p className="text-gray-600 mt-2">
          Bem-vindo(a) ao simulado completo. A cada tentativa você recebe <b>70 questões</b>: 40 do{" "}
          <b>Módulo I – Conhecimentos Gerais</b> (peso 1,0 cada) e 30 do{" "}
          <b>Módulo II – Conhecimentos Específicos</b> (peso 2,5 cada), somando até <b>115 pontos</b>.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <Link href="/quiz" className="card hover:shadow-md transition-shadow">
          <h2 className="font-semibold text-brand-700">Fazer uma prova</h2>
          <p className="text-sm text-gray-500 mt-1">Inicie uma nova tentativa cronometrada de 40 questões.</p>
        </Link>
        <Link href="/dashboard" className="card hover:shadow-md transition-shadow">
          <h2 className="font-semibold text-brand-700">Meu desempenho</h2>
          <p className="text-sm text-gray-500 mt-1">Veja seu histórico e os temas que precisa revisar.</p>
        </Link>
        <Link href="/leaderboard" className="card hover:shadow-md transition-shadow">
          <h2 className="font-semibold text-brand-700">Ranking geral</h2>
          <p className="text-sm text-gray-500 mt-1">Confira os 10 melhores resultados entre todos os inscritos.</p>
        </Link>
      </div>
    </div>
  );
}
