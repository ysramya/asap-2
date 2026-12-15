"use client";
import { usePathname } from "next/navigation";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useApp } from "@/lib/store";
import { SignIn } from "./SignIn";

type Account = { email: string; signOut: () => Promise<void> };
const C = createContext<Account | null>(null);
/** The signed-in person, or null when accounts aren't set up. */
export const useAccount = () => useContext(C);

const OWNER = "asap2:owner"; // whose data is in this browser
const UNSAVED = "asap2:unsaved"; // changes that haven't reached the account yet

/** Removes one person's data from this browser, so the next person never sees it. */
function forgetDevice() {
  Object.keys(localStorage).filter((k) => k.startsWith("asap2:")).forEach((k) => localStorage.removeItem(k));
}

export function AccountGate({ children }: { children: React.ReactNode }) {
  const { state, dispatch } = useApp();
  const path = usePathname();
  const [user, setUser] = useState<{ id: string; email: string } | null | undefined>(supabase ? undefined : null);
  const [ready, setReady] = useState<string | null>(null); // user id whose data has loaded
  const [resetting, setResetting] = useState(false);
  const saved = useRef(""); // what the account currently holds

  const { tasks, settings, chat, sample, garden, activeTaskId } = state;
  const snapshot = JSON.stringify({ tasks, settings, chat, sample, garden, activeTaskId });
  const latest = useRef(snapshot);
  useEffect(() => { latest.current = snapshot; }, [snapshot]);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") setResetting(true);
      const u = session?.user;
      setUser((cur) => (!u ? null : cur?.id === u.id ? cur : { id: u.id, email: u.email ?? "" }));
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Load this person's data after sign-in, and again when they come back to the tab (they may have used another device).
  const id = user?.id;
  useEffect(() => {
    if (!supabase || !id || !state.hydrated) return;
    const db = supabase;
    let stale = false;
    const load = async () => {
      const owner = localStorage.getItem(OWNER);
      // Unsaved changes made on this device win; they get saved just below.
      if (owner === id && localStorage.getItem(UNSAVED)) { saved.current = ""; setReady(id); return; }
      const { data: row, error } = await db.from("user_data").select("data").eq("user_id", id).maybeSingle();
      if (stale) return;
      if (error) { if (owner === id) { saved.current = latest.current; setReady(id); } return; }
      if (row) {
        saved.current = JSON.stringify(row.data);
        dispatch({ type: "hydrate", state: row.data });
      } else {
        saved.current = "";
        // A new account keeps real tasks already made on this device. Samples, or someone else's data, are left behind.
        const keep = !owner && !JSON.parse(latest.current).sample;
        if (!keep) {
          if (owner) forgetDevice();
          dispatch({ type: "hydrate", state: { tasks: [], chat: [], sample: false, activeTaskId: null, garden: undefined } });
        }
      }
      localStorage.setItem(OWNER, id);
      setReady(id);
    };
    load();
    const onShow = () => { if (document.visibilityState === "visible") load(); };
    document.addEventListener("visibilitychange", onShow);
    return () => { stale = true; document.removeEventListener("visibilitychange", onShow); };
  }, [id, state.hydrated, dispatch]);

  const save = useRef(async (userId: string) => {
    const body = latest.current;
    if (!supabase || body === saved.current) return true;
    const { error } = await supabase.from("user_data").upsert({ user_id: userId, data: JSON.parse(body), updated_at: new Date().toISOString() });
    if (error) return false;
    saved.current = body;
    if (latest.current === body) localStorage.removeItem(UNSAVED);
    return true;
  });

  useEffect(() => {
    if (!id || ready !== id || snapshot === saved.current) return;
    localStorage.setItem(UNSAVED, "1");
    const t = window.setTimeout(() => save.current(id), 800);
    return () => clearTimeout(t);
  }, [snapshot, id, ready]);

  if (!supabase || path === "/privacy") return children; // the privacy page is public
  const loading = <div className="grid min-h-dvh place-items-center"><div className="skeleton h-6 w-32" role="status" aria-label="Loading" /></div>;
  if (user === undefined) return loading;
  if (!user) return <SignIn />;
  if (resetting) return <SignIn reset onReset={() => setResetting(false)} />;
  if (ready !== user.id) return loading;

  const signOut = async () => {
    const ok = await save.current(user.id);
    if (!ok && !window.confirm("Your latest changes haven't saved. Sign out anyway?")) return;
    await supabase!.auth.signOut({ scope: "local" });
    forgetDevice();
    window.location.assign("/");
  };
  return <C.Provider value={{ email: user.email, signOut }}>{children}</C.Provider>;
}
