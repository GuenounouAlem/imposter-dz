import type { Game, Player } from "@/types/game";

const STORAGE_KEY = "imposter-game";
const PLAYERS_KEY = "imposter-players";

export function saveGame(game: Game) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(game));
}

export function loadGame(): Game | null {
  if (typeof window === "undefined") {
    return null;
  }

  const storedValue = window.localStorage.getItem(STORAGE_KEY);

  if (!storedValue) {
    return null;
  }

  try {
    return JSON.parse(storedValue) as Game;
  } catch {
    return null;
  }
}

export function clearGame() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(STORAGE_KEY);
}

/**
 * Ends the current round without touching the cached player list, so the same
 * players can be reused for the next round.
 */
export function endGame() {
  clearGame();
}

export function savePlayers(players: Player[]) {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.setItem(PLAYERS_KEY, JSON.stringify(players));
}

export function loadPlayers(): Player[] {
  if (typeof window === "undefined") {
    return [];
  }

  const storedValue = window.localStorage.getItem(PLAYERS_KEY);

  if (!storedValue) {
    return [];
  }

  try {
    return JSON.parse(storedValue) as Player[];
  } catch {
    return [];
  }
}

export function clearPlayers() {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(PLAYERS_KEY);
}

