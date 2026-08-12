"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import Card from "@/components/Card";
import Avatar from "@/components/Avatar";
import CountUp from "@/components/CountUp";
import Confetti from "@/components/Confetti";
import { TrophyIcon, SkullIcon } from "@/components/icons";
import { createGame, normalizeGame } from "@/lib/game";
import { clearGame, loadGame, loadScoreboard, resetScoreboard, saveGame } from "@/lib/storage";
import type { Game, Scoreboard } from "@/types/game";

export default function ResultsPage() {
  const router = useRouter();
  const [game, setGame] = useState<Game | null>(null);
  const [scoreboard, setScoreboard] = useState<Scoreboard>({ crew: 0, imposter: 0 });

  useEffect(() => {
    const stored = loadGame();
    const normalized = stored ? normalizeGame(stored) : null;

    if (!normalized || normalized.phase !== "results" || !normalized.results) {
      router.replace("/");
      return;
    }

    setGame(normalized);
    setScoreboard(loadScoreboard(normalized.mode || "imposter"));
  }, [router]);

  const playAgain = () => {
    if (!game) {
      return;
    }

    const newRound = createGame(
      game.players,
      game.mode,
      game.mode === "undercover" ? { category: game.category } : undefined
    );
    saveGame(newRound);
    router.push("/reveal");
  };

  const newGame = () => {
    clearGame();
    router.push("/");
  };

  const resetScore = () => {
    if (!game) {
      return;
    }
    resetScoreboard(game.mode);
    setScoreboard({ crew: 0, imposter: 0 });
  };

  if (!game || !game.results) {
    return null;
  }

  const { results } = game;
  const crewWins = results.winner === "crew";
  const isUndercover = game.mode === "undercover";
  const specialLabel = isUndercover ? "l'undercover" : "l'imposteur";
  const specials = isUndercover
    ? game.players.filter((player) => player.role === "undercover")
    : game.players.filter((player) => player.role === "imposter");

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-8 animate-fade-in">
      {crewWins ? <Confetti /> : null}

      {!crewWins ? (
        <div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-30 animate-glow-pulse bg-[radial-gradient(circle_at_50%_40%,rgba(225,29,72,0.35),transparent_70%)]"
        />
      ) : null}

      <div
        className={`animate-pop mx-auto w-full overflow-hidden rounded-3xl border p-7 text-center shadow-2xl backdrop-blur-md ${
          crewWins
            ? "border-emerald-300/40 bg-gradient-to-br from-emerald-500/30 via-teal-500/25 to-sky-500/25 shadow-emerald-500/30"
            : "border-rose-400/40 bg-gradient-to-br from-rose-600/40 via-red-600/35 to-rose-700/40 shadow-rose-600/40"
        }`}
      >
        <div
          className={`mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full text-white shadow-lg ${
            crewWins
              ? "bg-gradient-to-br from-amber-400 to-yellow-500 shadow-amber-500/40"
              : "bg-white/20"
          }`}
        >
          {crewWins ? <TrophyIcon className="h-9 w-9" /> : <SkullIcon className="h-9 w-9" />}
        </div>
        <p className="text-xs uppercase tracking-[0.24em] text-white/70">Résultats</p>
        <h1 className="mt-1 text-3xl font-black text-white">
          {crewWins ? "Les civils gagnent !" : isUndercover ? "L'undercover gagne !" : "L'imposteur gagne !"}
        </h1>
        <p className="mt-2 text-sm text-white/80">
          {results.tied
            ? `Ex æquo : ${specialLabel} n'est pas démasqué.`
            : specials.length > 0
              ? isUndercover
                ? `L'undercover était ${specials.map((s) => s.name).join(", ")} – Mot B : ${game.wordB}`
                : `L'imposteur était ${specials[0].name}.`
              : ""}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Card className="flex items-center justify-center gap-3 p-4">
          <span className="text-emerald-300">
            <TrophyIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-300">Civils</p>
            <p className="text-3xl font-black text-emerald-300">
              <CountUp value={scoreboard.crew} />
            </p>
          </div>
        </Card>
        <Card className="flex items-center justify-center gap-3 p-4">
          <span className="text-rose-300">
            <SkullIcon className="h-6 w-6" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-wide text-zinc-300">
              {isUndercover ? "Undercover" : "Imposteur"}
            </p>
            <p className="text-3xl font-black text-rose-300">
              <CountUp value={scoreboard.imposter} />
            </p>
          </div>
        </Card>
      </div>

      <div className="mt-4 rounded-3xl border border-white/12 bg-white/[0.06] p-5 shadow-xl shadow-black/25 backdrop-blur-md">
        <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-300">Votes</h2>
        <ul className="mt-4 space-y-4">
          {game.players.map((player, idx) => {
            const count = results.voteCounts[player.id] ?? 0;
            const width = results.maxVotes ? (count / results.maxVotes) * 100 : 0;
            return (
              <li key={player.id}>
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-white">{player.name}</span>
                  <span className="text-zinc-300">
                    <CountUp value={count} /> vote{count > 1 ? "s" : ""}
                  </span>
                </div>
                <div className="mt-1 h-3 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full animate-grow-bar rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400"
                    style={{ width: `${width}%`, animationDelay: `${idx * 130}ms` }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-4 rounded-3xl border border-white/12 bg-white/[0.06] p-5 shadow-xl shadow-black/25 backdrop-blur-md">
        <h2 className="text-xs uppercase tracking-[0.2em] text-zinc-300">Rôles & mots</h2>
        <ul className="mt-3 space-y-3">
          {game.players.map((player) => (
            <li key={player.id} className="flex items-center gap-3">
              <Avatar name={player.name} index={game.players.indexOf(player)} />
              <div>
                <p className="font-semibold text-white">{player.name}</p>
                {isUndercover ? (
                  player.role === "undercover" ? (
                    <p className="text-sm text-rose-300">Undercover – Mot B : {player.word}</p>
                  ) : (
                    <p className="text-sm text-zinc-300">Mot A : {player.word}</p>
                  )
                ) : player.role === "imposter" ? (
                  <p className="text-sm text-rose-300">Imposteur – Indice : {player.hint}</p>
                ) : (
                  <p className="text-sm text-zinc-300">Mot : {player.word}</p>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 space-y-3">
        <Button type="button" size="lg" onClick={playAgain}>
          <TrophyIcon />
          Rejouer
        </Button>
        <Button type="button" variant="secondary" onClick={newGame}>
          Nouvelle partie
        </Button>
        <Button type="button" variant="secondary" onClick={resetScore}>
          Réinitialiser le score
        </Button>
      </div>
    </main>
  );
}
