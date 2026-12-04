"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faCircleInfo, faMicrophone, faPlay, faSpinner, faStar } from "@fortawesome/free-solid-svg-icons";
import { PageHero } from "@/components/layout/PageHero";
import { scenes } from "@/lib/media";
import { cn } from "@/lib/utils";

export default function AIInterviewPage() {
  const [skill, setSkill] = useState("JavaScript");
  const [difficulty, setDifficulty] = useState("medium");
  const [interview, setInterview] = useState<any>(null);
  const [answers, setAnswers] = useState<string[]>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [demo, setDemo] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setLoading(true); setError("");
    const res = await fetch("/api/interviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ skill, difficulty }) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Sign in to start an interview."); return; }
    setInterview(data.interview);
    setDemo(Boolean(data.demo));
    setAnswers(new Array(data.interview.questions.length).fill(""));
  }

  async function finish() {
    setLoading(true); setError("");
    const ans = answers.map((a, i) => ({ index: i, answer: a }));
    const res = await fetch(`/api/interviews/${interview.id}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ answers: ans }) });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) { setError(data.error || "Evaluation failed."); return; }
    setResult(data.interview);
  }

  if (result) {
    return (
      <div className="shell max-w-4xl py-12">
        <div className="card overflow-hidden">
          <div className="relative border-b border-border bg-[#050608] px-6 py-8 text-center text-white">
            <div className="eyebrow justify-center text-white/50">Interview report</div>
            <div className="mt-4 font-display text-5xl font-semibold gradient-text">{result.overallScore}<span className="text-lg text-white/40">/100</span></div>
            <p className="mx-auto mt-3 max-w-xl text-sm text-white/65">{result.report}</p>
            <div className="mt-5 flex justify-center gap-2">
              <Link href="/skill-passport" className="btn btn-primary btn-sm">Add to passport <FontAwesomeIcon icon={faArrowRight} className="h-2.5 w-2.5" /></Link>
              <Link href="/dashboard/interviews" className="btn btn-secondary btn-sm border-white/20 bg-white/5 text-white hover:text-white">All interviews</Link>
            </div>
          </div>
          <div className="divide-y divide-border">
            {result.questions.map((q: any, i: number) => (
              <div key={i} className="p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="font-ui text-sm font-medium">{i + 1}. {q.q}</div>
                  <span className="badge badge-accent shrink-0">{q.score}/10</span>
                </div>
                <p className="mt-2 rounded-lg bg-surface-2/60 p-3 text-[0.82rem] text-muted">{q.a || "No answer provided."}</p>
                <p className="mt-2 text-[0.78rem] text-muted"><span className="font-semibold text-foreground">Feedback:</span> {q.feedback}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (interview) {
    return (
      <div className="shell max-w-4xl py-10">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="eyebrow mb-1">In session</div>
            <h1 className="font-heading text-xl font-semibold">{skill} · <span className="capitalize text-muted">{difficulty}</span></h1>
          </div>
          <div className="flex items-center gap-3 text-[0.72rem] text-muted">
            <span>{answers.filter((a) => a.trim()).length}/{interview.questions.length} answered</span>
            {demo && <span className="badge">demo evaluation</span>}
          </div>
        </div>
        <div className="space-y-4">
          {interview.questions.map((q: any, i: number) => (
            <div key={i} className="card p-5">
              <div className="flex items-start gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-accent/10 font-display text-[0.7rem] font-semibold text-accent">{i + 1}</span>
                <label htmlFor={`q-${i}`} className="font-ui text-[0.86rem] font-medium leading-relaxed">{q.q}</label>
              </div>
              <textarea id={`q-${i}`} rows={4} value={answers[i]} onChange={(e) => { const a = [...answers]; a[i] = e.target.value; setAnswers(a); }} placeholder="Answer with a concrete example, trade-offs and the outcome…" className="mt-3" />
            </div>
          ))}
        </div>
        {error && <p className="mt-3 text-sm text-danger">{error}</p>}
        <button onClick={finish} disabled={loading} className="btn btn-primary btn-lg mt-5 w-full">
          {loading ? <><FontAwesomeIcon icon={faSpinner} spin className="h-3 w-3" /> Evaluating…</> : <>Finish &amp; evaluate <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></>}
        </button>
      </div>
    );
  }

  return (
    <div>
      <PageHero
        eyebrow="AI interview"
        title={<>A structured interview, <span className="bg-[linear-gradient(110deg,#4DD9F2,#367BFF,#28B8F5)] bg-clip-text text-transparent">not a gimmick.</span></>}
        copy="Skill-specific questions, per-question scoring and a written report. Sessions are recorded against your account so the evidence stays with you."
        scene={scenes.interview}
        size="lg"
      >
        <Link href="/dashboard/interviews" className="btn btn-secondary border-white/20 bg-white/5 text-white hover:text-white">Past reports</Link>
        <Link href="/academy" className="btn btn-primary btn-shine">Preparation guide <FontAwesomeIcon icon={faArrowRight} className="h-3 w-3" /></Link>
      </PageHero>

      <div className="shell grid gap-6 py-10 lg:grid-cols-[1fr_1.1fr]">
        <div className="card p-7">
          <h2 className="font-heading text-lg font-semibold">Start a session</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">Choose the skill you want tested and the difficulty. Five questions are generated for the session.</p>
          <div className="mt-5 space-y-4">
            <div>
              <label htmlFor="skill">Skill</label>
              <select id="skill" value={skill} onChange={(e) => setSkill(e.target.value)}>
                {["JavaScript", "React", "Next.js", "Node.js", "Python", "UI/UX", "Databases", "TypeScript"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label>Difficulty</label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {["easy", "medium", "hard"].map((d) => (
                  <button key={d} onClick={() => setDifficulty(d)} className={cn("rounded-xl border px-3 py-2 font-ui text-xs font-medium capitalize transition-colors", difficulty === d ? "border-accent bg-accent/10 text-accent" : "border-border text-muted hover:text-foreground")}>
                    {d}
                  </button>
                ))}
              </div>
            </div>
            {error && <p className="text-sm text-danger">{error}</p>}
            <button onClick={start} disabled={loading} className="btn btn-primary w-full">
              {loading ? <><FontAwesomeIcon icon={faSpinner} spin className="h-3 w-3" /> Preparing…</> : <><FontAwesomeIcon icon={faPlay} className="h-3 w-3" /> Begin interview</>}
            </button>
            <div className="flex items-start gap-2 rounded-xl border border-border bg-surface-2/40 p-3 text-[0.76rem] leading-relaxed text-muted">
              <FontAwesomeIcon icon={faCircleInfo} className="mt-0.5 h-3 w-3 shrink-0 text-accent" />
              Without an AI provider key this session runs in clearly labelled demo mode: questions are templated and answers are scored heuristically. It is never presented as a real AI evaluation.
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl border border-border">
            <img src={scenes.interview.poster} alt="Interview studio" className="h-56 w-full object-cover" loading="lazy" />
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,6,8,0.1),rgba(5,6,8,0.85))]" />
            <div className="absolute inset-x-5 bottom-4 flex items-center gap-3 text-white">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-[linear-gradient(135deg,#367BFF,#28B8F5)]"><FontAwesomeIcon icon={faMicrophone} className="h-3.5 w-3.5" /></span>
              <div>
                <div className="font-heading text-sm font-semibold">Answer in writing</div>
                <div className="text-[0.7rem] text-white/60">Recording is not enabled; no audio is captured.</div>
              </div>
            </div>
          </div>
          {[
            { t: "Consistent questions", d: "Every candidate for a skill and level sees the same structure." },
            { t: "Scored per question", d: "Each answer receives a score out of ten and written feedback." },
            { t: "Report stored", d: "The overall score and report stay on your record." },
          ].map((x) => (
            <div key={x.t} className="flex items-start gap-3 rounded-2xl border border-border bg-surface/60 p-4">
              <FontAwesomeIcon icon={faStar} className="mt-0.5 h-3 w-3 shrink-0 text-accent-3" />
              <div>
                <div className="font-ui text-sm font-semibold">{x.t}</div>
                <p className="mt-0.5 text-[0.78rem] leading-relaxed text-muted">{x.d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
