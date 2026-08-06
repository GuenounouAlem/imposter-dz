"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import { UsersIcon } from "@/components/icons";
import PlayerInput from "@/components/PlayerInput";
import { createGame } from "@/lib/game";
import { loadPlayers, saveGame, savePlayers } from "@/lib/storage";
import type { Player } from "@/types/game";

function createPlayer(id: string): Player {
  return { id, name: "", role: "player", votes: 0 };
}

export default function PlayersPage() {
  const router = useRouter();
  const [players, setPlayers] = useState<Player[]>([]);

  // Restore the previously cached players (from a previous round) on arrival.
  useEffect(() => {
    const cached = loadPlayers();

    if (cached.length > 0) {
      setPlayers(cached);
    } else {
      setPlayers([createPlayer("1"), createPlayer("2"), createPlayer("3")]);
    }
  }, []);

  // Keep the player list cached so a new round can reuse these names.
  useEffect(() => {
    if (players.length > 0) {
      savePlayers(players);
    }
  }, [players]);

  const canStart = useMemo(() => {
    const validPlayers = players.filter((player) => player.name.trim().length > 0);
    return validPlayers.length >= 3 && validPlayers.length <= 20;
  }, [players]);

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

    const game = createGame(validPlayers);
    saveGame(game);
    router.push("/reveal");
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col justify-center px-5 py-8 animate-fade-in">
      <div className="mb-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-fuchsia-200/70">
          <UsersIcon className="h-4 w-4" />
          Jeu de société
        </div>
        <h1 className="mt-2 bg-gradient-to-r from-violet-300 to-fuchsia-300 bg-clip-text text-3xl font-black text-transparent">
          Joueurs
        </h1>
        <p className="mt-2 text-sm text-zinc-300">
          Ajoutez de 3 à 20 joueurs, puis lancez la manche.
        </p>
      </div>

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
