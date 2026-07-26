"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function NavBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => setUser(null));
  }, [pathname]);

  if (pathname === "/login" || pathname === "/register") return null;

  async function handleLogout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const linkClass = (href: string) =>
    `px-3 py-2 rounded-lg text-sm font-medium ${
      pathname === href ? "bg-brand-500 text-white" : "text-gray-600 hover:bg-gray-100"
    }`;

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-5xl mx-auto flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="font-bold text-brand-700 text-lg">Simulado FGV</span>
        </div>
        <nav className="flex items-center gap-1">
          <Link href="/quiz" className={linkClass("/quiz")}>Fazer prova</Link>
          <Link href="/dashboard" className={linkClass("/dashboard")}>Meu desempenho</Link>
          <Link href="/leaderboard" className={linkClass("/leaderboard")}>Ranking</Link>
          {user && (
            <button onClick={handleLogout} className="ml-2 text-sm text-gray-500 hover:text-red-600 px-3 py-2">
              Sair ({user.name.split(" ")[0]})
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
