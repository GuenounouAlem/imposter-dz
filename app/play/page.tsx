"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/Button";
import PlayerCardView from "@/components/PlayerCardView";
import Avatar from "@/components/Avatar";
import { EyeIcon, VoteIcon, CheckIcon, ArrowLeftIcon } from "@/components/icons";
import { computeRoundResults, computeUndercoverRoundResults, normalizeGame } from "@/lib/game";
import { clearGame, loadGame, loadScoreboard, saveGame, saveScoreboard } from "@/lib/storage";
import type { Game, Scoreboard } from "@/types/game";

export default function PlayPage() {
  const router = useRouter();
  const [game, setGame] = useState<Game | null>(null);
  const [scoreboard, setScoreboard] = useState<Scoreboard>({ crew: 0, imposter: 0 });
  const [cardView, setCardView] = useState<string | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<string | null>(null);

  useEffect(() => {
    const stored = loadGame();
    if (!stored) {
      router.replace("/");
      return;
    }

    const normalized = normalizeGame(stored);
    if (normalized.phase === "results") {
      router.replace("/results");
      return;
    }

    setGame(normalized);
    setScoreboard(loadScoreboard(normalized.mode));
  }, [router]);

  // Reset the selected target each time the phone is handed to a new voter.
  useEffect(() => {
    setSelectedTarget(null);
  }, [game?.currentVoterIndex]);

  const allVoted = useMemo(() => {
    if (!game) {
      return false;
    }
    return game.currentVoterIndex >= game.votingOrder.length;
  }, [game]);

  const currentVoter = useMemo(() => {
    if (!game || allVoted) {
      return null;
    }
    const voterId = game.votingOrder[game.currentVoterIndex];
    return game.players.find((player) => player.id === voterId) ?? null;
  }, [game, allVoted]);

  const activePlayer = useMemo(() => {
    if (!cardView || !game) {
      return null;
    }
    return game.players.find((player) => player.id === cardView) ?? null;
  }, [cardView, game]);

  const submittedCount = game ? Math.min(game.currentVoterIndex, game.votingOrder.length) : 0;
  const totalVoters = game?.votingOrder.length ?? 0;

  const startVoting = () => {
    if (!game) {
      return;
    }

    const updatedGame: Game = {
      ...game,
      phase: "voting",
      votes: {},
      votingOrder: game.players.map((player) => player.id),
      currentVoterIndex: 0,
    };

    saveGame(updatedGame);
    setGame(updatedGame);
  };

  const confirmVote = () => {
    if (!game || allVoted || !selectedTarget) {
      return;
    }

    const voterId = game.votingOrder[game.currentVoterIndex];
    const updatedGame: Game = {
      ...game,
      votes: { ...game.votes, [voterId]: selectedTarget },
      currentVoterIndex: game.currentVoterIndex + 1,
    };

    saveGame(updatedGame);
    setGame(updatedGame);
  };

  const cancelVoting = () => {
    if (!game) {
      return;
    }

    const updatedGame: Game = {
      ...game,
      phase: "playing",
      votes: {},
      currentVoterIndex: 0,
    };

    saveGame(updatedGame);
    setGame(updatedGame);
  };

  const revealResults = () => {
    if (!game) {
      return;
    }

    const results =
      game.mode === "undercover"
        ? computeUndercoverRoundResults(game)
        : computeRoundResults(game);
    const currentScoreboard = loadScoreboard(game.mode);
    const updatedScoreboard =
      results.winner === "crew"
        ? { crew: currentScoreboard.crew + 1, imposter: currentScoreboard.imposter }
        : { crew: currentScoreboard.crew, imposter: currentScoreboard.imposter + 1 };

    saveScoreboard(updatedScoreboard, game.mode);

    const updatedGame: Game = {
      ...game,
      phase: "results",
      results,
    };

    saveGame(updatedGame);
    router.push("/results");
  };

  const viewCard = (playerId: string) => setCardView(playerId);
  const closeCard = () => setCardView(null);

  const endGame = () => {
    clearGame();
    router.push("/");
  };

  if (!game) {
    return null;
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col px-5 py-8 animate-fade-in">
      {game.phase === "voting" ? (
        <>
          <div className="mb-5">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-fuchsia-200/70">
              <VoteIcon className="h-4 w-4" />
              Vote
            </div>
            <h1 className="mt-2 text-2xl font-black text-white">
              {allVoted ? "Tout le monde a voté 🎉" : `Au tour de ${currentVoter?.name ?? "…"}`}
            </h1>

            <div className="mt-4">
              <div className="flex justify-between text-xs text-zinc-300">
                <span>
                  {submittedCount} / {totalVoters} votes soumis
                </span>
                <span>{totalVoters ? Math.round((submittedCount / totalVoters) * 100) : 0}%</span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 transition-all duration-500"
                  style={{
                    width: `${totalVoters ? (submittedCount / totalVoters) * 100 : 0}%`,
                  }}
                />
              </div>
            </div>
          </div>

          {!allVoted && currentVoter ? (
            <>
              <div className="mb-4 flex animate-pop items-center gap-3 rounded-2xl border border-fuchsia-400/40 bg-fuchsia-500/15 p-3">
                <Avatar
                  name={currentVoter.name}
                  index={game.players.findIndex((p) => p.id === currentVoter.id)}
                />
                <div>
                  <p className="text-xs uppercase tracking-wide text-fuchsia-200/70">
                    Téléphone entre les mains
                  </p>
                  <p className="text-lg font-bold text-white">{currentVoter.name}</p>
                </div>
                <span className="ml-auto animate-glow-pulse rounded-full bg-fuchsia-400/30 px-2.5 py-1 text-xs font-bold text-fuchsia-100">
                  C&apos;est à toi !
                </span>
              </div>

              <div>
                <p className="mb-3 text-sm font-medium text-zinc-300">
                  Choisis qui tu accuses :
                </p>
                <ul className="space-y-3">
                  {game.players.map((player, idx) => {
                    const selected = selectedTarget === player.id;
                    return (
                      <li
                        key={player.id}
                        className="animate-slide-in-right"
                        style={{ animationDelay: `${idx * 60}ms` }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedTarget(player.id)}
                          className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all active:scale-[0.98] ${
                            selected
                              ? "border-fuchsia-400 bg-fuchsia-500/20 shadow-lg shadow-fuchsia-500/20"
                              : "border-white/15 bg-white/[0.05] hover:bg-white/10"
                          }`}
                        >
                          <Avatar name={player.name} index={idx} className="h-9 w-9 text-sm" />
                          <span className="flex-1 font-semibold text-white">{player.name}</span>
                          {selected ? (
                            <span className="flex h-6 w-6 animate-pop items-center justify-center rounded-full bg-fuchsia-400 text-white">
                              <CheckIcon className="h-4 w-4" />
                            </span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </>
          ) : null}

          <div className="mt-6 space-y-3">
            {!allVoted ? (
              <Button type="button" onClick={confirmVote} disabled={!selectedTarget}>
                <CheckIcon />
                Confirmer le vote
              </Button>
            ) : null}
            <Button type="button" onClick={revealResults} disabled={!allVoted}>
              <VoteIcon />
              Révéler les résultats
            </Button>
            <Button type="button" variant="secondary" onClick={cancelVoting}>
              <ArrowLeftIcon />
              Annuler le vote
            </Button>
          </div>
        </>
      ) : (
        <>
          <div className="mb-6 flex items-end justify-between gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.24em] text-fuchsia-200/70">
                Partie en cours
              </p>
              <h1 className="mt-1 text-3xl font-black text-white">Joueurs</h1>
            </div>
            <div className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.06] px-3 py-2 text-sm font-bold backdrop-blur-sm">
              <span className="text-emerald-300">{scoreboard.crew}</span>
              <span className="text-zinc-500">–</span>
              <span className="text-rose-300">{scoreboard.imposter}</span>
            </div>
          </div>

          <ul className="space-y-3">
            {game.players.map((player, idx) => (
              <li
                key={player.id}
                className="animate-slide-up"
                style={{ animationDelay: `${idx * 55}ms` }}
              >
                <div className="flex items-center gap-3 rounded-3xl border border-white/12 bg-white/[0.05] p-4 shadow-lg shadow-black/10 backdrop-blur-md transition-colors hover:bg-white/[0.08]">
                  <Avatar name={player.name} index={idx} />
                  <p className="min-w-0 flex-1 truncate text-base font-semibold text-white">
                    {player.name}
                  </p>
                  <button
                    type="button"
                    onClick={() => viewCard(player.id)}
                    className="flex shrink-0 items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-2.5 text-sm font-semibold text-white transition-all hover:bg-white/10 active:scale-95"
                  >
                    <EyeIcon className="h-4 w-4" />
                    Voir la carte
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-6 space-y-3">
            <Button type="button" size="lg" onClick={startVoting}>
              <VoteIcon />
              Commencer le vote
            </Button>
            <Button type="button" variant="secondary" onClick={() => router.push("/")}>
              <ArrowLeftIcon />
              Retour à l&apos;accueil
            </Button>
            <Button type="button" variant="danger" onClick={endGame}>
              Terminer la partie
            </Button>
          </div>
        </>
      )}

      {activePlayer ? <PlayerCardView player={activePlayer} onClose={closeCard} /> : null}
    </main>
  );
}

