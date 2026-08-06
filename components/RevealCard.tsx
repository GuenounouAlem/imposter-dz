import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import { SkullIcon, CheckIcon } from "@/components/icons";
import type { Player } from "@/types/game";

interface RevealCardProps {
  player: Player;
  revealed: boolean;
  onReveal: () => void;
  onHide: () => void;
}

export default function RevealCard({ player, revealed, onReveal, onHide }: RevealCardProps) {
  return (
    <div className="w-full animate-slide-up rounded-3xl border border-white/12 bg-white/[0.06] p-5 shadow-xl shadow-black/25 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <Avatar name={player.name} index={0} />
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-fuchsia-200/70">Joueur</p>
          <h2 className="text-2xl font-bold text-white">{player.name}</h2>
        </div>
      </div>

      {!revealed ? (
        <div className="mt-6 space-y-3 text-center">
          <p className="text-base text-zinc-200">Prêt ?</p>
          <Button type="button" size="lg" onClick={onReveal}>
            <CheckIcon />
            Révéler
          </Button>
        </div>
      ) : player.role === "imposter" ? (
        <div className="mt-6 animate-reveal-imposter overflow-hidden rounded-2xl bg-gradient-to-br from-rose-600/80 via-red-600/70 to-rose-700/80 p-6 text-center shadow-2xl shadow-rose-600/40">
          <div className="mx-auto mb-3 flex h-16 w-16 animate-shake items-center justify-center rounded-full bg-white/20 text-white">
            <SkullIcon className="h-10 w-10" />
          </div>
          <p className="text-2xl font-black uppercase tracking-wide text-white">
            Vous êtes l&apos;imposteur
          </p>
          <p className="mt-3 text-sm text-rose-100/90">Indice : {player.hint}</p>
          <div className="mx-auto mt-4 h-1.5 w-3/4 rounded-full bg-white/20">
            <div className="h-full w-full animate-grow-bar rounded-full bg-white/60" />
          </div>
        </div>
      ) : (
        <div className="mt-6 animate-reveal-word rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 p-6 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/80">Votre mot</p>
          <p className="mt-3 text-4xl font-black text-white drop-shadow">{player.word}</p>
        </div>
      )}

      {revealed ? (
        <div className="mt-6">
          <Button type="button" variant="secondary" onClick={onHide}>
            Cacher
          </Button>
        </div>
      ) : null}
    </div>
  );
}

