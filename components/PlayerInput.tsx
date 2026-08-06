import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import type { Player } from "@/types/game";

interface PlayerInputProps {
  players: Player[];
  onAddPlayer: () => void;
  onRemovePlayer: (id: string) => void;
  onChangeName: (id: string, value: string) => void;
  onStart: () => void;
  canStart: boolean;
}

export default function PlayerInput({
  players,
  onAddPlayer,
  onRemovePlayer,
  onChangeName,
  onStart,
  canStart,
}: PlayerInputProps) {
  return (
    <div className="w-full space-y-4">
      <div className="space-y-3">
        {players.map((player, index) => (
          <div key={player.id} className="flex items-center gap-3">
            <Avatar name={player.name} index={index} />
            <input
              value={player.name}
              onChange={(event) => onChangeName(player.id, event.target.value)}
              placeholder={`Joueur ${index + 1}`}
              className="flex-1 rounded-2xl border border-white/15 bg-white/[0.06] px-4 py-3 text-base text-white placeholder-zinc-500 outline-none backdrop-blur-sm transition-colors focus:border-fuchsia-400/60 focus:bg-white/[0.09] focus:ring-2 focus:ring-fuchsia-400/30"
            />
            <button
              type="button"
              onClick={() => onRemovePlayer(player.id)}
              aria-label={`Supprimer ${player.name || `le joueur ${index + 1}`}`}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/[0.06] text-rose-300 transition-all hover:bg-rose-500/20 active:scale-95"
            >
              <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3 6h18" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          </div>
        ))}
      </div>

      <Button type="button" variant="secondary" onClick={onAddPlayer}>
        <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M12 5v14M5 12h14" />
        </svg>
        Ajouter un joueur
      </Button>

      <Button type="button" size="lg" onClick={onStart} disabled={!canStart}>
        Lancer la partie
      </Button>
    </div>
  );
}

