"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import RevealCard from "@/components/RevealCard";
import { loadGame, saveGame } from "@/lib/storage";
import type { Game, Player } from "@/types/game";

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

    setGame(stored);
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
    router.push("/players");
  };

  if (!game) {
    return null;
  }

  if (game.currentReveal >= game.players.length) {
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-4 py-8 text-zinc-100">
        <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6 text-center">
          <h1 className="text-2xl font-semibold">Tout le monde connaît son rôle.</h1>
          <p className="mt-3 text-sm text-zinc-400">
            Amusez-vous ! Faites passer le téléphone et lancez une nouvelle manche quand vous êtes
            prêts.
          </p>
          <div className="mt-6 space-y-3">
            <Button type="button" onClick={() => router.push("/play")}>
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
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-4 py-8 text-zinc-100">
      <div className="mb-6 text-center">
        <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Révélation</p>
        <h1 className="mt-2 text-3xl font-semibold">{currentPlayer?.name}</h1>
      </div>

      {currentPlayer ? (
        <RevealCard player={currentPlayer} revealed={revealed} onReveal={reveal} onHide={hide} />
      ) : null}
    </main>
  );
}
