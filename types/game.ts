export type GameMode = "imposter" | "undercover";

export type PlayerRole = "player" | "imposter" | "undercover";

export type GamePhase = "playing" | "voting" | "results";

export type Team = "crew" | "imposter";

export interface Player {
  id: string;
  name: string;
  role: PlayerRole;
  word?: string;
  hint?: string;
  votes: number;
}

export interface RoundResults {
  voteCounts: Record<string, number>;
  winner: Team;
  imposterId: string;
  maxVotes: number;
  tied: boolean;
}

export interface Game {
  players: Player[];
  currentReveal: number;
  selectedWord: string;
  selectedHint: string;
  mode: GameMode;
  phase: GamePhase;
  votes: Record<string, string>;
  votingOrder: string[];
  currentVoterIndex: number;
  results?: RoundResults;
  // Undercover-specific fields
  category?: string;
  wordA?: string;
  wordB?: string;
  undercoverCount?: number;
}

export interface Scoreboard {
  crew: number;
  imposter: number;
}

export interface WordEntry {
  word: string;
  hint: string;
}

export interface UndercoverCategory {
  category: string;
  words: string[];
}

