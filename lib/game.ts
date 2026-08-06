import words from "@/data/words.json";
import type { Game, Player, WordEntry } from "@/types/game";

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
  };
}
