"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import { PlayIcon, SparklesIcon, UsersIcon } from "@/components/icons";
import { clearGame, clearPlayers, loadGame } from "@/lib/storage";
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
            Ajoutez des joueurs, lancez une manche et laissez chacun découvrir son rôle sur le même
            appareil. Trouvez l&apos;imposteur avant qu&apos;il ne s&apos;en sorte !
          </p>

          <div className="mt-7 space-y-3">
            <Button type="button" size="lg" onClick={() => router.push("/players")}>
              <PlayIcon />
              Jouer
            </Button>

            {savedGame ? (
              <>
                <Button type="button" variant="secondary" onClick={() => router.push("/play")}>
                  <UsersIcon className="h-4 w-4" />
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
