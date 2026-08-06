import Button from "@/components/Button";
import type { Player } from "@/types/game";

interface RevealCardProps {
  player: Player;
  revealed: boolean;
  onReveal: () => void;
  onHide: () => void;
}

export default function RevealCard({ player, revealed, onReveal, onHide }: RevealCardProps) {
  return (
    <div className="w-full rounded-3xl border border-zinc-800 bg-zinc-900/80 p-5 shadow-sm">
      <p className="text-sm uppercase tracking-[0.2em] text-zinc-400">Joueur</p>
      <h2 className="mt-2 text-2xl font-semibold text-zinc-100">{player.name}</h2>

      {!revealed ? (
        <div className="mt-6 space-y-3">
          <p className="text-base text-zinc-300">Prêt ?</p>
          <Button type="button" onClick={onReveal}>
            Révéler
          </Button>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {player.role === "imposter" ? (
            <div>
              <p className="text-lg font-semibold text-zinc-100">VOUS ÊTES L&apos;IMPOSTEUR</p>
              <p className="mt-2 text-sm text-zinc-400">Indice : {player.hint}</p>
            </div>
          ) : (
            <div>
              <p className="text-lg font-semibold text-zinc-100">VOTRE MOT</p>
              <p className="mt-2 text-3xl font-bold text-zinc-50">{player.word}</p>
            </div>
          )}
          <Button type="button" variant="secondary" onClick={onHide}>
            Cacher
          </Button>
        </div>
      )}
    </div>
  );
}
