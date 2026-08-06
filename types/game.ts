export type PlayerRole = "player" | "imposter";

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  word?: string;
  hint?: string;
  votes: number;
}

export interface Game {
  players: Player[];
  currentReveal: number;
  selectedWord: string;
  selectedHint: string;
}

export interface WordEntry {
  word: string;
  hint: string;
}
