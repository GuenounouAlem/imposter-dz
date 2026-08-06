"use client";

import { useState } from "react";
import Button from "@/components/Button";
import type { Player } from "@/types/game";

interface PlayerCardViewProps {
  player: Player;
  onClose: () => void;
}

type Stage = "privacy" | "reveal";

export default function PlayerCardView({ player, onClose }: PlayerCardViewProps) {
  const [stage, setStage] = useState<Stage>("privacy");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/95 p-4 animate-fade-in">
      <div className="w-full max-w-md animate-slide-up rounded-3xl border border-zinc-800 bg-zinc-900/90 p-6 shadow-xl">
        {stage === "privacy" ? (
          <div key="privacy" className="animate-slide-up text-center">
            <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Consultation du rôle</p>
            <h2 className="mt-4 text-2xl font-semibold">Passez le téléphone à {player.name}.</h2>
            <p className="mt-3 text-sm leading-6 text-zinc-400">
              Seul {player.name} doit voir l&apos;écran suivant. Passez le téléphone avant de
              continuer.
            </p>
            <div className="mt-6">
              <Button type="button" onClick={() => setStage("reveal")}>
                Je suis prêt(e)
              </Button>
            </div>
          </div>
        ) : (
          <div key="reveal" className="animate-slide-up text-center">
            <p className="text-sm uppercase tracking-[0.24em] text-zinc-500">Vous jouez</p>
            <h2 className="mt-2 text-2xl font-semibold">{player.name}</h2>

            <div className="mt-4 rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
              {player.role === "imposter" ? (
                <div>
                  <p className="text-2xl font-bold text-red-400">Vous êtes l&apos;imposteur</p>
                  <p className="mt-3 text-sm text-zinc-400">Indice : {player.hint}</p>
                </div>
              ) : (
                <div>
                  <p className="text-sm uppercase tracking-[0.2em] text-zinc-400">Votre mot</p>
                  <p className="mt-3 text-4xl font-bold text-zinc-50">{player.word}</p>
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
