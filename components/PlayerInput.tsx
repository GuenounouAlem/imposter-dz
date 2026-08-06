import Button from "@/components/Button";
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
      <div className="space-y-2">
        {players.map((player, index) => (
          <div key={player.id} className="flex items-center gap-2">
            <input
              value={player.name}
              onChange={(event) => onChangeName(player.id, event.target.value)}
              placeholder={`Joueur ${index + 1}`}
              className="flex-1 rounded-2xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-base text-zinc-100 outline-none"
            />
            <button
              type="button"
              onClick={() => onRemovePlayer(player.id)}
              className="rounded-2xl border border-zinc-700 px-3 py-3 text-sm text-zinc-300"
            >
              Supprimer
            </button>
          </div>
        ))}
      </div>

      <Button type="button" variant="secondary" onClick={onAddPlayer}>
        Ajouter un joueur
      </Button>

      <Button type="button" onClick={onStart} disabled={!canStart}>
        Lancer la partie
      </Button>
    </div>
  );
}
