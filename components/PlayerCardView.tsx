"use client";

import { useState } from "react";
import Button from "@/components/Button";
import Avatar from "@/components/Avatar";
import { CheckIcon, LockIcon, SkullIcon, UndercoverIcon } from "@/components/icons";
import type { Player } from "@/types/game";

interface PlayerCardViewProps {
  player: Player;
  onClose: () => void;
}

type Stage = "privacy" | "reveal";

export default function PlayerCardView({ player, onClose }: PlayerCardViewProps) {
  const [stage, setStage] = useState<Stage>("privacy");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md animate-slide-up rounded-3xl border border-white/12 bg-white/[0.07] p-6 shadow-2xl shadow-black/40 backdrop-blur-xl">
        {stage === "privacy" ? (
          <div key="privacy" className="animate-slide-up text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-fuchsia-500/30">
              <LockIcon className="h-8 w-8" />
            </div>
            <p className="text-xs uppercase tracking-[0.24em] text-fuchsia-200/70">
              Consultation du rôle
            </p>
            <h2 className="mt-4 text-2xl font-bold">Passez le téléphone à {player.name}.</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-300">
              Seul {player.name} doit voir l&apos;écran suivant. Passez le téléphone avant de
              continuer.
            </p>
            <div className="mt-6">
              <Button type="button" size="lg" onClick={() => setStage("reveal")}>
                <CheckIcon />
                Je suis prêt(e)
              </Button>
            </div>
          </div>
        ) : (
          <div key="reveal" className="animate-fade-in text-center">
            <div className="flex items-center justify-center gap-3">
              <Avatar name={player.name} index={0} />
              <div className="text-left">
                <p className="text-xs uppercase tracking-[0.24em] text-fuchsia-200/70">
                  Vous jouez
                </p>
                <h2 className="text-xl font-bold">{player.name}</h2>
              </div>
            </div>

            <div className="mt-4">
              {player.role === "imposter" ? (
                <div className="animate-reveal-imposter overflow-hidden rounded-2xl bg-gradient-to-br from-rose-600/80 via-red-600/70 to-rose-700/80 p-6 text-center shadow-2xl shadow-rose-600/40">
                  <div className="mx-auto mb-3 flex h-14 w-14 animate-shake items-center justify-center rounded-full bg-white/20 text-white">
                    <SkullIcon className="h-8 w-8" />
                  </div>
                  <p className="text-2xl font-black uppercase tracking-wide text-white">
                    Vous êtes l&apos;imposteur
                  </p>
                  <p className="mt-3 text-sm text-rose-100/90">Indice : {player.hint}</p>
                </div>
              ) : player.role === "undercover" ? (
                <div className="animate-reveal-undercover overflow-hidden rounded-2xl bg-gradient-to-br from-sky-600/80 via-cyan-600/70 to-sky-700/80 p-6 text-center shadow-2xl shadow-sky-600/40">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-white/20 text-white">
                    <UndercoverIcon className="h-8 w-8" />
                  </div>
                  <p className="text-2xl font-black uppercase tracking-wide text-white">
                    Vous êtes l&apos;undercover
                  </p>
                  <p className="mt-3 text-sm text-sky-100/90">Mot B : {player.word}</p>
                </div>
              ) : (
                <div className="animate-reveal-word rounded-2xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 p-6 text-center">
                  <p className="text-xs uppercase tracking-[0.2em] text-emerald-200/80">
                    Votre mot
                  </p>
                  <p className="mt-3 text-4xl font-black text-white drop-shadow">{player.word}</p>
                </div>
              )}
            </div>

            <div className="mt-6">
              <Button type="button" variant="secondary" onClick={onClose}>
                Cacher la carte
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
