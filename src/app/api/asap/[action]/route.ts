// Backend for the ASAP design: one small endpoint per action, answered by Gemini.
// Each action returns the JSON shape the front end expects. Inactive (501) until a key is set.
const MODELS = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite", "gemini-3.1-flash-lite"];
const SYSTEM = "You are ASAP, a calm executive-function coach. Use plain, short, kind words. Never invent facts about the user. Return only what is asked.";
const hits = new Map<string, number[]>();

type B = Record<string, unknown>;
const t = (v: unknown, n = 4000) => String(v ?? "").slice(0, n);
const today = () => new Date().toISOString().slice(0, 10);

const STEP = `{"title":"imperative, one action","durationMin":number,"confidence":"high|medium|low","coachTip":"one short sentence"}`;

function build(action: string, b: B): { user: string; web?: boolean; file?: { mime: string; data: string } } | null {
  const persona = t(b.userPersona, 500) ? `\nAbout the person: ${t(b.userPersona, 500)}` : "";
  const mode = t(b.coachMode, 40) ? `\nCoach mode: ${t(b.coachMode, 40)}` : "";
  switch (action) {
    case "intake":
      return { user: `Today is ${today()}. Turn this goal into a calm plan.${persona}${mode}
Goal: ${t(b.prompt)}
Existing calendar: ${t(b.existingScheduleSummary) || "none"}
Return only JSON: {"planTitle":"short name","targetDateISO":"YYYY-MM-DD","targetDateLabel":"e.g. Fri Dec 18","cadence":"once|daily|weekly","lineage":["why this plan, in 2-3 short bullets"],"steps":[${STEP}] (3 to 5 steps, the first under 10 minutes),"proposedHold":{"title":"","dateISO":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","durationMin":number,"stepRangeLabel":"Steps 1-2"} or null,"backgroundDraft":{"title":"","preview":"one line","content":"markdown starter","linkedStepIndex":number} or null,"replyMessage":"one or two warm sentences","energyOptions":["Light","Calm","Focused"]}` };
    case "brain-dump":
      return { user: `Today is ${today()}.${persona}${mode}
Sort this messy brain dump. Pick the ONE thing to start as a plan with 3 to 4 steps, and park the rest.
Dump: ${t(b.dumpText, 6000)}
Return only JSON: {"summary":"one sentence","planTitle":"","targetDateISO":"YYYY-MM-DD","targetDateLabel":"","cadence":"once","lineage":[],"steps":[${STEP}],"proposedHold":{"title":"","dateISO":"YYYY-MM-DD","startTime":"HH:MM","endTime":"HH:MM","durationMin":number,"stepRangeLabel":""} or null,"parkedThoughts":["short thought", ...]}` };
    case "reword":
      return { user: `Reword this step so it is easier to start. Keep the same meaning.${persona}
Plan: ${t(b.planTitle)}\nStep: ${t(b.stepTitle)}
Return only JSON: {"title":"new imperative step","coachTip":"one short sentence"}` };
    case "split-step":
      return { user: `This step feels too big. Make a tiny 5-minute starter, then 1 to 2 follow-up steps that finish the original.${persona}
Plan: ${t(b.planTitle)}\nStep: ${t(b.stepTitle)} (${Number(b.durationMin) || 15} minutes)
Return only JSON: {"starterStep":{"title":"","durationMin":5,"coachTip":""},"followUpSteps":[{"title":"","durationMin":number,"coachTip":""}]}` };
    case "example":
      return { user: `Show one short, concrete example of how to do this step, so it is easy to copy.
Plan: ${t(b.planTitle)}\nStep: ${t(b.stepTitle)}
Return only JSON: {"exampleTitle":"short label","exampleBody":"the example, at most 80 words"}` };
    case "draft":
      return { user: `You are editing a working draft.${persona}
Plan: ${t(b.planTitle)}\nAction: ${t(b.action, 40)}\nInstruction: ${t(b.prompt)}\nCurrent draft:\n${t(b.currentContent, 8000)}
Return only JSON: {"title":"short title","content":"the full updated draft in Markdown"}` };
    case "decide":
      return { user: `Score each task. Context: ${t(b.contextNote, 500) || "none"}\nItems (JSON): ${JSON.stringify(b.items ?? []).slice(0, 6000)}
Return only JSON: {"items":[{"id":"same id","text":"same text","bucket":"do_now|schedule|delegate_or_draft|park","bucketConf":0-1,"quickWinProb":0-1,"urgencyScore":number,"urgencyMax":5,"frictionScore":number,"frictionMax":5,"urgencyLabel":"short reason"}]}` };
    case "analyze-doc": {
      const data = t(b.dataBase64, 3_600_000);
      return { user: `Read the attached file${persona}. ${t(b.question) ? `Question: ${t(b.question)}` : "Summarize it simply."}
Return only JSON: {"summary":"2 sentences","answer":"direct answer or key point","keyTakeaways":["short", ...],"actionSteps":[${STEP}],"suggestedPlanTitle":"short"}`, file: data ? { mime: t(b.mimeType, 80), data } : undefined };
    }
    case "search-grounding":
      return { web: true, user: `Answer briefly (under 120 words) using web search: ${t(b.query, 500)}${persona}` };
    case "embed-search":
      return { user: `Find the items most related to the query. Query: ${t(b.queryText, 500)}\nItems: ${JSON.stringify(b.items ?? []).slice(0, 8000)}
Return only JSON: {"matches":[{"id":"item id","score":0-1}]} with up to 5 best matches.` };
  }
  return null;
}

async function ask(key: string, model: string, p: NonNullable<ReturnType<typeof build>>, json: boolean) {
  const parts: unknown[] = [{ text: p.user }];
  if (p.file) parts.push({ inlineData: { mimeType: p.file.mime, data: p.file.data } });
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: [{ role: "user", parts }],
      ...(p.web && { tools: [{ google_search: {} }] }),
      generationConfig: { maxOutputTokens: 8000, ...(json && !p.web && { responseMimeType: "application/json" }) },
    }),
  }).catch(() => null);
  if (!r || !r.ok) throw new Error("model-failed");
  const d = (await r.json()) as { candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; groundingMetadata?: { groundingChunks?: { web?: { uri?: string; title?: string } }[] } }[] };
  const c = d.candidates?.[0];
  const text = c?.content?.parts?.filter((x) => !x.thought).map((x) => x.text ?? "").join("");
  if (!text) throw new Error("empty");
  const sources = (c?.groundingMetadata?.groundingChunks ?? []).flatMap((g) => (g.web?.uri ? [{ title: g.web.title ?? "Source", url: g.web.uri }] : [])).slice(0, 4);
  return { text, sources };
}

/** Start the first model, then the next every 3 seconds (or at once on failure); first good answer wins. */
function race<T>(run: (m: string) => Promise<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    let i = 0, failed = 0, done = false, timer: ReturnType<typeof setTimeout> | undefined;
    const next = () => {
      if (done || i >= MODELS.length) return;
      const m = MODELS[i++];
      clearTimeout(timer);
      timer = setTimeout(next, 3000);
      run(m).then((v) => { if (!done) { done = true; clearTimeout(timer); resolve(v); } }, () => { if (++failed >= MODELS.length) { clearTimeout(timer); reject(new Error("all-failed")); } else next(); });
    };
    next();
  });
}

export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  const key = process.env.GEMINI_API_KEY || process.env.Gemini_API_Key_ASAP;
  if (!key) return Response.json({ error: "The coach isn't switched on here yet." }, { status: 501 });
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((x) => now - x < 60_000);
  if (recent.length >= 30) return Response.json({ error: "Too many tries. Give it a minute." }, { status: 429 });
  hits.set(ip, [...recent, now]);

  if (action === "voices") return Response.json({ voices: [] });
  const body = (await req.json().catch(() => ({}))) as B;
  const p = build(action, body);
  if (!p) return Response.json({ error: "Not available yet." }, { status: 404 });
  try {
    const out = await race((m) => ask(key, m, p, action !== "search-grounding"));
    if (action === "search-grounding") return Response.json({ answer: out.text, sources: out.sources });
    const clean = out.text.replace(/^```(?:json)?\s*|\s*```$/g, "");
    return Response.json(JSON.parse(clean));
  } catch {
    return Response.json({ error: "The coach is busy. Try again in a moment." }, { status: 502 });
  }
}
