"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import RevealCard from "@/components/RevealCard";
import { normalizeGame } from "@/lib/game";
import { loadGame, saveGame } from "@/lib/storage";
import type { Game } from "@/types/game";

export default function RevealPage() {
  const router = useRouter();
  const [game, setGame] = useState<Game | null>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const stored = loadGame();
    if (!stored) {
      router.replace("/");
      return;
    }

    setGame(normalizeGame(stored));
  }, [router]);

  const currentPlayer = useMemo(() => {
    if (!game) {
      return null;
    }

    return game.players[game.currentReveal] ?? null;
  }, [game]);

  const reveal = () => {
    if (!game) {
      return;
    }

    setRevealed(true);
  };

  const hide = () => {
    if (!game) {
      return;
    }

    const nextReveal = game.currentReveal + 1;
    const updatedGame = {
      ...game,
      currentReveal: nextReveal,
    };

    saveGame(updatedGame);
    setGame(updatedGame);
    setRevealed(false);
  };

  const startNewGame = () => {
    router.push("/");
  };

  if (!game) {
    return null;
  }

  if (game.currentReveal >= game.players.length) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-5 py-8 animate-fade-in">
        <div className="animate-pop rounded-3xl border border-white/12 bg-white/[0.06] p-7 text-center shadow-xl shadow-black/25 backdrop-blur-md">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/30">
            <svg className="h-8 w-8" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
              <path d="M12 2l1.9 5.6L19.5 9l-5.6 1.9L12 16.5l-1.9-5.6L4.5 9l5.6-1.4L12 2Z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-white">Tout le monde connaît son rôle.</h1>
          <p className="mt-3 text-sm text-zinc-300">
            Amusez-vous ! Faites passer le téléphone et lancez une nouvelle manche quand vous êtes
            prêts.
          </p>
          <div className="mt-6 space-y-3">
            <Button type="button" size="lg" onClick={() => router.push("/play")}>
              Continuer la partie
            </Button>
            <Button type="button" variant="secondary" onClick={startNewGame}>
              Nouvelle partie
            </Button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-5 py-8 animate-fade-in">
      <div className="mb-6 text-center">
        <p className="text-xs uppercase tracking-[0.24em] text-fuchsia-200/70">Révélation</p>
        <h1 className="mt-2 text-3xl font-black text-white">{currentPlayer?.name}</h1>
        <p className="mt-1 text-sm text-zinc-400">
          {game.currentReveal + 1} / {game.players.length}
        </p>
      </div>

      {currentPlayer ? (
        <RevealCard
          player={currentPlayer}
          revealed={revealed}
          onReveal={reveal}
          onHide={hide}
          mode={game.mode}
        />
      ) : null}
    </main>
  );
}
