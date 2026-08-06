import words from "@/data/words.json";
import type { Game, Player, RoundResults, WordEntry } from "@/types/game";

export function pickRandomWord(): WordEntry {
  const index = Math.floor(Math.random() * words.length);
  return words[index];
}

export function pickRandomPlayer(players: Player[]) {
  return Math.floor(Math.random() * players.length);
}

export function createGame(players: Player[]): Game {
  const safePlayers = players.map((player) => ({ ...player, role: "player" as const, votes: player.votes ?? 0 }));
  const selectedWord = pickRandomWord();
  const imposterIndex = pickRandomPlayer(safePlayers);

  const updatedPlayers = safePlayers.map((player, index) => {
    if (index === imposterIndex) {
      return {
        ...player,
        role: "imposter" as const,
        hint: selectedWord.hint,
      };
    }

    return {
      ...player,
      word: selectedWord.word,
    };
  });

  return {
    players: updatedPlayers,
    currentReveal: 0,
    selectedWord: selectedWord.word,
    selectedHint: selectedWord.hint,
    phase: "playing",
    votes: {},
    votingOrder: updatedPlayers.map((player) => player.id),
    currentVoterIndex: 0,
    results: undefined,
  };
}

/**
 * Fills in default values for game fields that were introduced after some
 * games were already created and stored in local storage.
 */
export function normalizeGame(game: Game): Game {
  return {
    ...game,
    players: game.players.map((player) => ({
      ...player,
      votes: player.votes ?? 0,
    })),
    phase: game.phase ?? "playing",
    votes: game.votes ?? {},
    votingOrder: game.votingOrder ?? game.players.map((player) => player.id),
    currentVoterIndex: game.currentVoterIndex ?? 0,
    results: game.results,
  };
}

/**
 * Counts the votes and decides the winning team.
 *
 * Rules:
 * - A tie for the highest vote count means the Imposter survives -> Imposter wins.
 * - Otherwise, if the most-voted player is the Imposter -> Crew wins.
 * - Otherwise, the most-voted player is a civilian -> Imposter wins.
 */
export function computeRoundResults(game: Pick<Game, "players" | "votes">): RoundResults {
  const voteCounts: Record<string, number> = {};

  game.players.forEach((player) => {
    voteCounts[player.id] = 0;
  });

  Object.values(game.votes).forEach((targetId) => {
    if (voteCounts[targetId] !== undefined) {
      voteCounts[targetId] += 1;
    }
  });

  const maxVotes = Math.max(0, ...Object.values(voteCounts));
  const topIds = game.players
    .filter((player) => voteCounts[player.id] === maxVotes)
    .map((player) => player.id);
  const tied = topIds.length > 1;

  const imposter = game.players.find((player) => player.role === "imposter");
  const imposterId = imposter?.id ?? "";

  let winner: "crew" | "imposter";
  if (tied) {
    winner = "imposter";
  } else if (topIds[0] === imposterId) {
    winner = "crew";
  } else {
    winner = "imposter";
  }

  return { voteCounts, winner, imposterId, maxVotes, tied };
}

