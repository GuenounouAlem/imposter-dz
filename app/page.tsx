"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { PlayIcon, SparklesIcon, SkullIcon, EyeIcon } from "@/components/icons";
import { clearGame, clearPlayers, loadGame, setPendingMode } from "@/lib/storage";
import type { Game } from "@/types/game";

export default function Home() {
  const router = useRouter();
  const [savedGame, setSavedGame] = useState<Game | null>(null);

  useEffect(() => {
    setSavedGame(loadGame());

    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(console.error);
      });
    }
  }, []);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-5 py-8 animate-fade-in">
      <Card className="relative overflow-hidden p-7">
        <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-fuchsia-500/30 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-sky-500/20 blur-2xl" />

        <div className="relative">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.24em] text-fuchsia-200/80">
            <SparklesIcon className="h-4 w-4" />
            Jeu à un téléphone
          </div>
          <h1 className="mt-4 bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-5xl font-black text-transparent">
            Imposter DZ
          </h1>
          <p className="mt-4 text-sm leading-6 text-zinc-300">
            Ajoutez des joueurs, lancez une manche et découvrez qui se cache parmi vous. Choisis
            un mode de jeu !
          </p>

          <div className="mt-7 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setPendingMode("imposter");
                router.push("/players");
              }}
              className="group flex flex-col items-center gap-3 rounded-3xl border border-white/12 bg-gradient-to-br from-rose-600/30 to-red-600/20 p-5 text-center shadow-lg shadow-black/20 backdrop-blur-md transition-all hover:border-rose-400/50 hover:from-rose-600/40 active:scale-[0.97]"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-rose-500 to-red-600 text-white shadow-lg shadow-rose-600/30">
                <SkullIcon className="h-7 w-7" />
              </span>
              <span className="text-lg font-black text-white">Imposter</span>
              <span className="text-xs leading-5 text-zinc-300">
                Un mot, un imposteur. Débusquez-le !
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPendingMode("undercover");
                router.push("/players");
              }}
              className="group flex flex-col items-center gap-3 rounded-3xl border border-white/12 bg-gradient-to-br from-sky-600/30 to-cyan-600/20 p-5 text-center shadow-lg shadow-black/20 backdrop-blur-md transition-all hover:border-cyan-400/50 hover:from-sky-600/40 active:scale-[0.97]"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-600/30">
                <EyeIcon className="h-7 w-7" />
              </span>
              <span className="text-lg font-black text-white">Undercover</span>
              <span className="text-xs leading-5 text-zinc-300">
                Deux mots proches, un intrus. Retrouvez-le !
              </span>
            </button>
          </div>

          <div className="mt-7 space-y-3">
            {savedGame ? (
              <>
                <Button type="button" variant="secondary" onClick={() => router.push("/play")}>
                  <PlayIcon className="h-4 w-4" />
                  Partie en cours
                </Button>
                <Button type="button" variant="secondary" onClick={() => router.push("/reveal")}>
                  Continuer la partie
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    clearGame();
                    setSavedGame(null);
                  }}
                >
                  Terminer la partie
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={() => {
                    clearGame();
                    clearPlayers();
                    setSavedGame(null);
                  }}
                >
                  Réinitialiser la partie
                </Button>
              </>
            ) : null}
          </div>
        </div>
      </Card>
    </main>
  );
}
