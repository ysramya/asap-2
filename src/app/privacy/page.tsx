import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Privacy — ASAP" };

// Add the address people should write to before publishing.
const CONTACT = "asap@ramyays.com";

const SECTIONS: [string, string[]][] = [
  ["What we keep", [
    "Your email address. If you use Google to sign in, Google also shares your name and profile picture link.",
    "What you put into ASAP: tasks, steps, dates, chats, settings, your note on how you work, and your garden.",
    "This is saved to your account so it follows you between devices. A copy also stays in your browser.",
    "Drafts made with “Write a draft for me” stay in your browser.",
  ]],
  ["When you ask the AI for help", [
    "Your words, task details, any notes you paste and your note on how you work are sent to Google Gemini. If learning is on, a short hint from your finished tasks goes too.",
    "ASAP uses Gemini’s free service. Google may use what is sent to improve its products, and people at Google may read it.",
    "Please don’t type passwords, health details, money details or anything else you want to keep private.",
    "You can turn learning from finished tasks off in Settings.",
  ]],
  ["Speaking and listening", [
    "“Tap and speak” uses your browser’s speech service. Your browser’s maker may process the audio. ASAP doesn’t record it.",
  ]],
  ["Who helps run ASAP", [
    "Supabase stores accounts and saved data. Vercel hosts the site. Resend sends sign-up and password emails. Google provides the AI and Google sign-in.",
    "We don’t sell your information or show ads.",
  ]],
  ["Your choices", [
    "You can edit or delete your tasks at any time. Signing out clears ASAP’s data from that browser.",
    `To delete your account and everything in it, or to ask a question, write to ${CONTACT}.`,
  ]],
];

export default function Privacy() {
  return (
    <main id="main" className="mx-auto w-full max-w-[620px] px-6 py-10">
      <Link href="/" className="text-sm font-semibold text-muted underline">← Back to ASAP</Link>
      <h1 className="display mt-4 text-3xl">Privacy</h1>
      <p className="mt-2 text-sm text-muted">Last updated December 14, 2026</p>
      {SECTIONS.map(([title, lines]) => (
        <section key={title} className="mt-6">
          <h2 className="text-lg font-bold">{title}</h2>
          <ul className="mt-2 flex list-disc flex-col gap-2 pl-5">{lines.map((l) => <li key={l}>{l}</li>)}</ul>
        </section>
      ))}
    </main>
  );
}
