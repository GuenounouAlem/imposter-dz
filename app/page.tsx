"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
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
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-4 py-8 text-zinc-100">
      <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 shadow-sm">
        <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Jeu à un téléphone</p>
        <h1 className="mt-3 text-4xl font-semibold">Imposter DZ</h1>
        <p className="mt-3 text-sm leading-6 text-zinc-400">
          Ajoutez des joueurs, lancez une manche et laissez chacun découvrir son rôle sur le même
          appareil.
        </p>

        <div className="mt-6 space-y-3">
          <Button type="button" onClick={() => router.push("/players")}>
            Jouer
          </Button>

          {savedGame ? (
            <>
              <Button type="button" variant="secondary" onClick={() => router.push("/play")}>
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
                variant="secondary"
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
    </main>
  );
}
