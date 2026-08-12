"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { SkullIcon, EyeIcon } from "@/components/icons";
import PlayerInput from "@/components/PlayerInput";
import { createGame, getUndercoverCategories } from "@/lib/game";
import {
  clearPendingMode,
  getPendingMode,
  loadPlayers,
  saveGame,
  savePlayers,
} from "@/lib/storage";
import type { GameMode, Player } from "@/types/game";

function createPlayer(id: string): Player {
  return { id, name: "", role: "player", votes: 0 };
}

export default function PlayersPage() {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);
  const [mode, setMode] = useState<GameMode>("imposter");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [undercoverCount, setUndercoverCount] = useState(1);

  const categories = useMemo(() => getUndercoverCategories(), []);

  // Allow more than one undercover once there are more than 4 players.
  const maxUndercover = useMemo(() => {
    const total = players.length;
    if (total < 5) {
      return 1;
    }
    return Math.max(1, Math.floor((total - 1) / 2));
  }, [players.length]);

  const effectiveUndercoverCount = useMemo(
    () => Math.max(1, Math.min(undercoverCount, maxUndercover)),
    [undercoverCount, maxUndercover]
  );

  // Restore the previously cached players and the chosen game mode on arrival.
  useEffect(() => {
    const cached = loadPlayers();
    if (cached.length > 0) {
      setPlayers(cached);
    } else {
      setPlayers([createPlayer("1"), createPlayer("2"), createPlayer("3")]);
    }

    setMode(getPendingMode());
    clearPendingMode();
  }, []);

  // Keep the player list cached so a new round can reuse these names.
  useEffect(() => {
    if (players.length > 0) {
      savePlayers(players);
    }
  }, [players]);

  const isUndercover = mode === "undercover";

  const canStart = useMemo(() => {
    const validPlayers = players.filter((player) => player.name.trim().length > 0);
    if (validPlayers.length < 3 || validPlayers.length > 20) {
      return false;
    }
    return !isUndercover || (selectedCategory !== null && effectiveUndercoverCount >= 1);
  }, [players, isUndercover, selectedCategory, effectiveUndercoverCount]);

  const addPlayer = () => {
    if (players.length >= 20) {
      return;
    }

    setPlayers((current) => [...current, createPlayer(`${Date.now()}`)]);
  };

  const removePlayer = (id: string) => {
    setPlayers((current) => current.filter((player) => player.id !== id));
  };

  const updateName = (id: string, value: string) => {
    setPlayers((current) => current.map((player) => (player.id === id ? { ...player, name: value } : player)));
  };

  const startGame = () => {
    const validPlayers = players
      .filter((player) => player.name.trim().length > 0)
      .map((player) => ({ ...player, name: player.name.trim() }));

    if (validPlayers.length < 3) {
      return;
    }

    const game = createGame(
      validPlayers,
      mode,
      isUndercover
        ? { category: selectedCategory ?? undefined, undercoverCount: effectiveUndercoverCount }
        : undefined
    );
    saveGame(game);
    router.push("/reveal");
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-5 py-8 animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-fuchsia-200/70">
          {isUndercover ? <EyeIcon className="h-4 w-4" /> : <SkullIcon className="h-4 w-4" />}
          Mode {isUndercover ? "Undercover" : "Imposter"}
        </div>
        <h1 className="mt-2 bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-3xl font-black text-transparent">
          Joueurs
        </h1>
        <p className="mt-2 text-sm text-zinc-300">
          {isUndercover
            ? "Ajoutez de 3 à 20 joueurs, choisissez une catégorie, puis lancez la manche."
            : "Ajoutez de 3 à 20 joueurs, puis lancez la manche."}
        </p>
      </div>

      {isUndercover ? (
        <>
          <div className="mb-6">
            <h2 className="mb-3 text-sm font-semibold text-zinc-200">1. Choisis une catégorie</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const selected = selectedCategory === category.category;
              return (
                <button
                  key={category.category}
                  type="button"
                  onClick={() => setSelectedCategory(category.category)}
                  className={`rounded-2xl border px-4 py-2.5 text-sm font-semibold transition-all active:scale-95 ${
                    selected
                      ? "border-cyan-400 bg-cyan-500/20 text-white shadow-lg shadow-cyan-500/20"
                      : "border-white/15 bg-white/[0.05] text-zinc-200 hover:bg-white/10"
                  }`}
                >
                  {category.category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mb-6">
          <h2 className="mb-3 text-sm font-semibold text-zinc-200">2. Nombre d&apos;undercover</h2>
          <div className="flex items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setUndercoverCount((current) => Math.max(1, current - 1))}
              disabled={effectiveUndercoverCount <= 1}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-2xl font-bold text-white transition-all hover:bg-white/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Diminuer le nombre d'undercover"
            >
              −
            </button>
            <div className="w-20 text-center">
              <p className="text-4xl font-black text-white">{effectiveUndercoverCount}</p>
              <p className="text-xs uppercase tracking-wide text-zinc-400">
                {effectiveUndercoverCount > 1 ? "undercovers" : "undercover"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setUndercoverCount((current) => Math.min(maxUndercover, current + 1))}
              disabled={effectiveUndercoverCount >= maxUndercover}
              className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-2xl font-bold text-white transition-all hover:bg-white/10 active:scale-95 disabled:cursor-not-allowed disabled:opacity-30"
              aria-label="Augmenter le nombre d'undercover"
            >
              +
            </button>
          </div>
          <p className="mt-3 text-center text-xs text-zinc-400">
            {players.length >= 5
              ? `Jusqu'à ${maxUndercover} undercovers pour ${players.length} joueurs.`
              : "À partir de 5 joueurs, tu pourras en mettre plusieurs."}
          </p>
        </div>
        </>
      ) : null}

      <PlayerInput
        players={players}
        onAddPlayer={addPlayer}
        onRemovePlayer={removePlayer}
        onChangeName={updateName}
        onStart={startGame}
        canStart={canStart}
      />

      <div className="mt-4">
        <Button type="button" variant="ghost" onClick={() => router.push("/")}>
          Retour à l&apos;accueil
        </Button>
      </div>
    </main>
  );
}
