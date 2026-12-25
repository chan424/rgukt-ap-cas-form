import { useState } from "react";
import { askCas } from "@/lib/cas/ask.functions";
import { FAQS, faqsFor, STEP_HELP, STEPS } from "@/lib/cas/guide";
import { TextInput } from "./ui";

export function Guide({ step }: { step: number }) {
  const meta = STEPS[step] ?? STEPS[0];
  const help = STEP_HELP[meta.id];
  const [query, setQuery] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const matches = faqsFor(query).slice(0, query.trim() ? 8 : 3);

  const ask = async () => {
    const text = question.trim();
    if (text.length < 8) {
      setError("Write the doubt in a full sentence.");
      return;
    }
    setBusy(true);
    setError("");
    setAnswer("");
    try {
      const result = await askCas({ data: { question: text, step: meta.title } });
      if (result.ok) setAnswer(result.text);
      else setError(result.error);
    } catch {
      setError("The explainer could not be reached. Use the written answers below.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <aside className="space-y-4">
      <section className="rounded-lg border border-line bg-surface p-4">
        <p className="text-xs font-semibold tracking-wide text-accent uppercase">How to fill this</p>
        <h2 className="mt-1 font-serif text-lg font-semibold text-ink">{meta.title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink">{help.lead}</p>
        <ul className="mt-3 space-y-2 text-sm leading-relaxed text-muted">
          {help.points.map((point) => (
            <li key={point} className="border-l-2 border-primary pl-3">
              {point}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-lg border border-line bg-surface p-4">
        <h2 className="font-serif text-lg font-semibold text-ink">Doubts</h2>
        <p className="mt-1 text-xs leading-relaxed text-muted">
          Written from G.O.Ms.No.14, G.O.Ms.No.20, G.O.Ms.No.38 and the UGC note of 6 June 2024. An answer here is not an order of the University.
        </p>
        <TextInput className="mt-3" placeholder="Search, for example Ph.D. or past service" value={query} onChange={(event) => setQuery(event.target.value)} />
        <div className="mt-3 space-y-3">
          {matches.length === 0 ? <p className="text-sm text-muted">Nothing in the written answers matches that. Ask below.</p> : null}
          {matches.map((item) => (
            <details key={item.q} className="rounded-lg bg-chip px-3 py-2">
              <summary className="cursor-pointer text-sm font-semibold text-ink">{item.q}</summary>
              <p className="mt-2 text-sm leading-relaxed text-muted">{item.a}</p>
            </details>
          ))}
        </div>
        {!query.trim() ? <p className="mt-2 text-xs text-muted">{FAQS.length} written answers. Search to see the rest.</p> : null}
      </section>

      <section className="rounded-lg border border-line bg-surface p-4">
        <h2 className="font-serif text-lg font-semibold text-ink">Ask about this section</h2>
        <textarea
          className="mt-3 min-h-24 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-primary"
          placeholder="Example: I joined in 2016 with M.Tech. and no Ph.D. Which level can I claim?"
          value={question}
          maxLength={700}
          onChange={(event) => setQuestion(event.target.value)}
        />
        <button
          type="button"
          disabled={busy}
          onClick={() => void ask()}
          className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-fg disabled:opacity-60"
        >
          {busy ? "Checking the regulations…" : "Explain this doubt"}
        </button>
        {error ? <p className="mt-3 text-sm leading-relaxed text-bad">{error}</p> : null}
        {answer ? <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-ink">{answer}</p> : null}
      </section>
    </aside>
  );
}
