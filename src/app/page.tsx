"use client";
import Link from "next/link";
import { useState } from "react";
import { GardenArt } from "@/components/garden/Garden";
import { useRole } from "@/lib/role";
import { PlanChat } from "@/components/chat/PlanChat";
import { Welcome } from "@/components/onboarding/Welcome";
import { NextThing } from "@/components/home/NextThing";
import { Doing } from "@/components/home/Doing";
import { useApp } from "@/lib/store";

/** One screen: a place to ask for help, the next thing waiting, and the garden. */
export default function Home() {
  const { ready, chosen } = useRole();
  const { state } = useApp();
  const [doing, setDoing] = useState<string | null>(null);
  const [talking, setTalking] = useState(false);

  if (!ready) return null;
  if (!chosen) return <Welcome />;

  const active = state.tasks.find((t) => t.id === doing && !t.done && t.steps.some((s) => !s.done));
  if (active) return <Doing id={active.id} onClose={() => setDoing(null)} />;

  // In the middle of the screen until a conversation starts and needs the room.
  return (
    <div className={`mx-auto flex max-w-[560px] flex-col gap-4 ${talking ? "" : "min-h-[calc(100dvh-14rem)] justify-center"}`}>
      <PlanChat onTalking={setTalking} onSaved={(id) => { setTalking(false); setDoing(id); }} />
      {!talking && <NextThing onStart={setDoing} />}
      {!talking && state.settings.garden !== false && (
        <Link href="/garden" aria-label="Open your backyard" className="block aspect-[16/9] w-full overflow-hidden rounded-[18px]">
          <GardenArt garden={state.garden} />
        </Link>
      )}
    </div>
  );
}
