// Server-side bridge to a language model: Google Gemini (GEMINI_API_KEY, has a free tier),
// or Anthropic (ANTHROPIC_API_KEY). Inactive (501) until one of them is set.
// Add authentication and a real rate limit before exposing a paid key: the in-memory limiter below is per instance only.
// All free. Each model has its own free allowance, so when one is used up or busy the next one answers.
const GEMINI_MODELS = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const CLAUDE_MODEL = "claude-sonnet-5-5";
const MAX_IN = 14000;
const hits = new Map<string, number[]>();

const SYSTEM = `You help people who are overwhelmed turn work into small, concrete steps. Be calm, specific and brief. Never invent facts about the user; use only the text provided. Never claim to have sent messages or changed anything outside this conversation.`;

function prompt(b: Record<string, unknown>): { user: string; json: boolean; max: number; search?: boolean } | null {
  const s = (k: string) => String(b[k] ?? "").slice(0, 12000);
  const about = s("profile") ? `\nHow this person works (use it gently, do not mention it):\n${s("profile")}` : "";
  switch (b.kind) {
    case "steps":
      return { json: true, max: 1500, user: `Break this task into 3 to 6 steps, each doable in under 25 minutes.\nTask: ${s("title")}\nContext: ${s("notes")}${about}\nReturn only JSON: {"steps":[{"text":"imperative, one action","minutes":number,"doneWhen":"observable finish line","why":"one sentence on why this step is here","confidence":"High|Medium|Low"}],"note":"one sentence on how you decided"}. Use Low confidence when the estimate depends on things you cannot know.` };
    case "coach":
      return { json: false, max: 1200, user: `You are coaching someone who finds it hard to get started, through one small action.\nTheir task: ${s("title")}${about}\nCurrent step: ${s("step")}\nCurrent action: ${s("action")}\nConversation so far:\n${s("history") || "(none yet)"}\nThe reader has ADHD and it may be read aloud: use very simple words, short lines, at most 40 words, no Markdown. If this is the start, show how the action is done with one short example, then ask one question. Otherwise respond to their last answer, help them improve it, and ask only one next question. When you have enough, say so and suggest pressing "Make my document" or starting the Pomodoro timer.` };
    case "coach-doc":
      return { json: false, max: 3000, user: `Write the document this person needs for their task (for example an outline, report, script or checklist), in plain readable Markdown. Use only what they told you and mark anything missing as "To fill in".\nTask: ${s("title")}\nCurrent step: ${s("step")}\nCurrent action: ${s("action")}\nConversation:\n${s("history")}` };
    case "plan-chat":
      return { json: true, max: 2000, search: /research|search|look (it )?up|find out/i.test(s("last")), user: `You are chatting with someone with ADHD who needs help getting a task done. Use very simple words.
They describe themselves as: ${s("role") || "not said"}. Fit your questions and steps to that.${about}
Conversation so far (oldest first):
${s("history")}

How to answer:
- While you are missing important details, ask exactly ONE short question (under 25 words) and give 2 to 4 short tap-to-answer options. For an interview, find out in turn: job or academic or other, the role or course, the company or school, and when it is.
- When you have enough (usually after 2 to 4 questions), or the person asks for the steps or asks you to research, give 4 to 7 steps in the best order. In "message", say in one or two short sentences what you based them on.
- "confidence" is 0 to 100: how sure you are that this is the best next step for this person. Be honest; use lower numbers when you are guessing.
- Never invent facts about a company or person. Only say you looked something up if you actually searched.
Return only JSON, with "steps" empty while you are still asking:
{"message":"","options":[],"title":"short task name","steps":[{"text":"one clear action","minutes":10,"confidence":80,"why":"one short sentence"}]}` };
    case "rundown":
      return { json: false, max: 600, user: `Today is ${s("today")}. These are the person's open tasks with due dates:\n${s("tasks")}\nGive a short, kind rundown for someone with ADHD: what is overdue or due today, what is coming this week, and the one thing to start with. Very simple words, short lines, at most 60 words, no Markdown. Use only these tasks.` };
    case "draft-plan":
      return { json: true, max: 800, user: `Goal: ${s("goal")}\nNotes:\n${s("notes")}\nPlan a short working document that achieves the goal. Return only JSON: {"plan":["section title: what it will say", ...]} with 3 to 7 items.` };
    case "draft-write":
      return { json: false, max: 3000, user: `Write the document in Markdown following this plan, using only the notes provided and marking anything missing as "Open question".\nGoal: ${s("goal")}\nNotes:\n${s("notes")}\nPlan:\n${s("plan")}` };
    case "draft-check":
      return { json: true, max: 700, user: `Check this draft against the goal. Be strict about unsupported claims.\nGoal: ${s("goal")}\nNotes:\n${s("notes")}\nDraft:\n${s("doc")}\nReturn only JSON: {"ok":boolean,"issues":["short issue", ...]}.` };
    case "draft-revise":
      return { json: false, max: 3000, user: `Revise the draft once to fix these issues, changing nothing else. Return only the full revised Markdown.\nIssues:\n${s("issues")}\nDraft:\n${s("doc")}` };
  }
  return null;
}

type Ask = { user: string; json: boolean; max: number; search?: boolean };
type Source = { title: string; url: string };

/** Returns the reply text (and any web sources), or null when Gemini refuses or fails. */
async function gemini(key: string, model: string, p: Ask): Promise<{ text: string; sources: Source[] } | null> {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    // A busy model can hang for a minute; give up and let the next one answer.
    signal: AbortSignal.timeout(20_000),
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts: [{ text: p.user }] }],
      ...(p.search && { tools: [{ google_search: {} }] }),
      // The model's thinking counts against this limit, so leave generous room.
      generationConfig: { maxOutputTokens: p.max + 6000, ...(p.json && !p.search && { responseMimeType: "application/json" }) },
    }),
  }).catch((e: unknown) => { console.error("gemini", model, String(e)); return null; });
  if (!r) return null;
  if (!r.ok) { console.error("gemini", model, r.status, (await r.text()).slice(0, 500)); return null; }
  const data = (await r.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[] };
  const c = data.candidates?.[0];
  const text = c?.content?.parts?.filter((x) => !x.thought).map((x) => x.text ?? "").join("");
  if (!text) return null;
  const sources = (c?.groundingMetadata?.groundingChunks ?? []).flatMap((g) => (g.web?.uri ? [{ title: g.web.title ?? "Source", url: g.web.uri }] : [])).slice(0, 4);
  return { text, sources };
}

async function claude(key: string, p: Ask): Promise<string | null> {
  const r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model: CLAUDE_MODEL, max_tokens: p.max, system: SYSTEM, messages: [{ role: "user", content: p.user }] }),
  });
  if (!r.ok) { console.error("anthropic", r.status); return null; }
  const data = (await r.json()) as { content?: { type: string; text?: string }[] };
  return data.content?.filter((c) => c.type === "text").map((c) => c.text).join("") || null;
}

export async function POST(req: Request) {
  const geminiKey = process.env.GEMINI_API_KEY || process.env.Gemini_API_Key_ASAP;
  const claudeKey = process.env.ANTHROPIC_API_KEY;
  if (!geminiKey && !claudeKey) return Response.json({ error: "not-configured" }, { status: 501 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 3600_000);
  if (recent.length >= 40) return Response.json({ error: "rate-limited" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return Response.json({ error: "bad-request" }, { status: 400 });
  const p = prompt(body);
  if (!p || JSON.stringify(body).length > MAX_IN * 2) return Response.json({ error: "bad-request" }, { status: 400 });

  let text: string | null = null;
  let sources: Source[] = [];
  let searched = false;
  if (geminiKey) {
    // Web search has its own limit; try it once, then answer without it rather than fail.
    let out = p.search ? await gemini(geminiKey, GEMINI_MODELS[0], p) : null;
    searched = !!out;
    for (const model of GEMINI_MODELS) {
      if (out) break;
      out = await gemini(geminiKey, model, { ...p, search: false });
    }
    if (out) ({ text, sources } = out);
  } else {
    text = await claude(claudeKey!, p);
  }
  if (text === null) return Response.json({ error: "upstream" }, { status: 502 });
  if (!p.json) return Response.json({ text });
  try {
    // Searched answers can wrap the JSON in other words, so take the outermost object.
    const parsed = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)) as Record<string, unknown>;
    return Response.json(body.kind === "plan-chat" ? { ...parsed, sources, searched } : parsed);
  } catch {
    return Response.json({ error: "unparseable" }, { status: 502 });
  }
}
