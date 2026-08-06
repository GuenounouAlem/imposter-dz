"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import PlayerCardView from "@/components/PlayerCardView";
import { clearGame, loadGame, saveGame } from "@/lib/storage";
import type { Game } from "@/types/game";

type View = { type: "list" } | { type: "card"; playerId: string };

function normalizeGame(game: Game): Game {
  return {
    ...game,
    players: game.players.map((player) => ({
      ...player,
      votes: player.votes ?? 0,
    })),
  };
}

export default function PlayPage() {
  const router = useRouter();
  const [game, setGame] = useState<Game | null>(null);
  const [view, setView] = useState<View>({ type: "list" });

  useEffect(() => {
    const stored = loadGame();
    if (!stored) {
      router.replace("/");
      return;
    }

    setGame(normalizeGame(stored));
  }, [router]);

  const activePlayer = useMemo(() => {
    if (view.type !== "card" || !game) {
      return null;
    }

    return game.players.find((player) => player.id === view.playerId) ?? null;
  }, [view, game]);

  const votedCount = useMemo(() => {
    if (!game) {
      return 0;
    }

    return game.players.filter((player) => (player.votes ?? 0) > 0).length;
  }, [game]);

  const vote = (playerId: string) => {
    if (!game) {
      return;
    }

    const updatedGame: Game = {
      ...game,
      players: game.players.map((player) =>
        player.id === playerId ? { ...player, votes: (player.votes ?? 0) + 1 } : player
      ),
    };

    saveGame(updatedGame);
    setGame(updatedGame);
  };

  const viewCard = (playerId: string) => {
    setView({ type: "card", playerId });
  };

  const closeCard = () => {
    setView({ type: "list" });
  };

  const endGame = () => {
    clearGame();
    router.push("/");
  };

  if (!game) {
    return null;
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-4 py-8 text-zinc-100">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Partie en cours</p>
          <h1 className="mt-2 text-3xl font-semibold">Joueurs</h1>
        </div>
        <p className="text-sm text-zinc-400">
          {votedCount} {votedCount > 1 ? "ont voté" : "a voté"}
        </p>
      </div>

      <ul className="space-y-3">
        {game.players.map((player) => {
          const votes = player.votes ?? 0;
          const hasVotes = votes > 0;

          return (
            <li
              key={player.id}
              className={`flex items-center gap-3 rounded-3xl border bg-zinc-900/80 p-4 transition-colors ${
                hasVotes ? "border-amber-500/70 ring-2 ring-amber-500/25" : "border-zinc-800"
              }`}
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold">{player.name}</p>
                {hasVotes ? (
                  <p className="mt-1 text-sm font-medium text-amber-400">
                    {votes} vote{votes > 1 ? "s" : ""}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-zinc-500">Aucun vote</p>
                )}
              </div>

              <div className="flex shrink-0 flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => vote(player.id)}
                  className="rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-zinc-950 transition-transform active:scale-95"
                >
                  Voter
                </button>
                <button
                  type="button"
                  onClick={() => viewCard(player.id)}
                  className="rounded-2xl border border-zinc-600 bg-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-100 transition-transform active:scale-95"
                >
                  Voir la carte
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-6 space-y-3">
        <Button type="button" variant="secondary" onClick={() => router.push("/")}>
          Retour à l&apos;accueil
        </Button>
        <Button type="button" variant="secondary" onClick={endGame}>
          Terminer la partie
        </Button>
      </div>

      {activePlayer ? <PlayerCardView player={activePlayer} onClose={closeCard} /> : null}
    </main>
  );
}
