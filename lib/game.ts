import words from "@/data/words.json";
import undercoverWords from "@/data/words_undercover.json";
import type {
  Game,
  GameMode,
  Player,
  RoundResults,
  UndercoverCategory,
  WordEntry,
} from "@/types/game";

export function pickRandomWord(): WordEntry {
  const index = Math.floor(Math.random() * words.length);
  return words[index];
}

export function pickRandomPlayer(players: Player[]) {
  return Math.floor(Math.random() * players.length);
}

function undercoverCategoryList(): UndercoverCategory[] {
  return Object.entries(undercoverWords).map(([category, wordList]) => ({
    category,
    words: wordList,
  }));
}

export function getUndercoverCategories(): UndercoverCategory[] {
  return undercoverCategoryList();
}

export function findUndercoverCategory(categoryName: string): UndercoverCategory | undefined {
  return undercoverCategoryList().find((c) => c.category === categoryName);
}

export function pickRandomUndercoverCategory(): UndercoverCategory {
  const list = undercoverCategoryList();
  const index = Math.floor(Math.random() * list.length);
  return list[index];
}

/** Shuffles and returns the first two distinct words of a category. */
export function pickTwoDistinctWords(list: string[]): [string, string] {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return [shuffled[0], shuffled[1]];
}

/** Returns a shuffled array of unique indices in [0, length). */
function shuffledIndices(length: number): number[] {
  const indices = Array.from({ length }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

function createImposterGame(safePlayers: Player[]): Game {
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
      role: "player" as const,
      word: selectedWord.word,
    };
  });

  return {
    players: updatedPlayers,
    currentReveal: 0,
    selectedWord: selectedWord.word,
    selectedHint: selectedWord.hint,
    mode: "imposter",
    phase: "playing",
    votes: {},
    votingOrder: updatedPlayers.map((player) => player.id),
    currentVoterIndex: 0,
    results: undefined,
  };
}

function createUndercoverGame(
  safePlayers: Player[],
  categoryName?: string,
  undercoverCount = 1
): Game {
  const category = categoryName
    ? (findUndercoverCategory(categoryName) ?? pickRandomUndercoverCategory())
    : pickRandomUndercoverCategory();

  const [wordA, wordB] = pickTwoDistinctWords(category.words);

  // Clamp the number of undercovers to a valid range: at least 1, and always
  // fewer than the total number of players.
  const count = Math.min(Math.max(1, undercoverCount), safePlayers.length - 1);
  const undercoverIndices = new Set(shuffledIndices(safePlayers.length).slice(0, count));

  const updatedPlayers = safePlayers.map((player, index) => {
    if (undercoverIndices.has(index)) {
      return {
        ...player,
        role: "undercover" as const,
        word: wordB,
      };
    }

    return {
      ...player,
      role: "player" as const,
      word: wordA,
    };
  });

  return {
    players: updatedPlayers,
    currentReveal: 0,
    selectedWord: wordA,
    selectedHint: "",
    mode: "undercover",
    category: category.category,
    wordA,
    wordB,
    undercoverCount: count,
    phase: "playing",
    votes: {},
    votingOrder: updatedPlayers.map((player) => player.id),
    currentVoterIndex: 0,
    results: undefined,
  };
}

export function createGame(
  players: Player[],
  mode: GameMode = "imposter",
  options?: { category?: string; undercoverCount?: number }
): Game {
  const safePlayers = players.map((player) => ({
    ...player,
    role: "player" as const,
    votes: player.votes ?? 0,
  }));

  if (mode === "undercover") {
    return createUndercoverGame(safePlayers, options?.category, options?.undercoverCount);
  }

  return createImposterGame(safePlayers);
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
    mode: game.mode ?? "imposter",
    phase: game.phase ?? "playing",
    votes: game.votes ?? {},
    votingOrder: game.votingOrder ?? game.players.map((player) => player.id),
    currentVoterIndex: game.currentVoterIndex ?? 0,
    results: game.results,
  };
}

/**
 * Counts the votes and decides the winning team for the IMPOSTER game mode.
 *
 * Rules:
 * - A tie for the highest vote count means the imposter survives -> the
 *   special team (Imposter) wins.
 * - Otherwise, if the most-voted player is the imposter -> Crew wins.
 * - Otherwise, the most-voted player is a civilian -> the imposter wins.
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

  const specialPlayers = game.players.filter(
    (player) => player.role === "imposter" || player.role === "undercover"
  );
  const specialIds = new Set(specialPlayers.map((player) => player.id));
  const imposterId = specialPlayers[0]?.id ?? "";

  let winner: "crew" | "imposter";
  if (tied) {
    winner = "imposter";
  } else if (specialIds.has(topIds[0])) {
    winner = "crew";
  } else {
    winner = "imposter";
  }

  return { voteCounts, winner, imposterId, maxVotes, tied };
}

/**
 * Counts the votes and decides the winning team for the UNDERCOVER game mode —
 * a genuinely separate win-condition routine from the Imposter game.
 *
 * Rules:
 * - A tie for the highest vote count means no undercover is definitively
 *   eliminated -> the Undercover team wins.
 * - Otherwise, if the most-voted player is an undercover -> Crew wins
 *   (an undercover was identified and eliminated).
 * - Otherwise, the most-voted player is a civilian -> the Undercover team wins.
 *
 * Note: unlike Imposter (a single imposter), Undercover may have multiple
 * undercover players. The crew only wins if at least one undercover is the
 * most-voted player; surviving undercovers win the round for their team.
 */
export function computeUndercoverRoundResults(
  game: Pick<Game, "players" | "votes">
): RoundResults {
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

  const undercoverPlayers = game.players.filter(
    (player) => player.role === "undercover"
  );
  const undercoverIds = new Set(undercoverPlayers.map((player) => player.id));
  const undercoverId = undercoverPlayers[0]?.id ?? "";

  let winner: "crew" | "imposter";
  if (tied) {
    winner = "imposter";
  } else if (undercoverIds.has(topIds[0])) {
    winner = "crew";
  } else {
    winner = "imposter";
  }

  return { voteCounts, winner, imposterId: undercoverId, maxVotes, tied };
}


