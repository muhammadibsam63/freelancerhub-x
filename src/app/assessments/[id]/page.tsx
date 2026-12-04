"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";

export default function TakeAssessment() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const [assessment, setAssessment] = useState<any>(null);
  const [questions, setQuestions] = useState<any[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/assessments/${id}`).then((r) => r.json()).then((d) => {
      setAssessment(d.assessment); setQuestions(d.questions || []); setLoading(false);
    });
  }, [id]);

  async function submit() {
    const ans = Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }));
    const res = await fetch("/api/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ assessmentId: id, answers: ans, timeTaken: 0 }) });
    const data = await res.json();
    setResult(data.attempt);
  }

  if (loading) return <div className="p-10 text-muted">Loading...</div>;

  if (result) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-10">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Result</h1>
          <div className="text-5xl font-bold gradient-text">{result.percentage}%</div>
          <p className="text-muted mt-2">Score {result.score} / {result.total}</p>
          <Button className="mt-6" onClick={() => router.push("/assessments")}>Back</Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 space-y-4">
      <h1 className="text-2xl font-bold">{assessment?.title}</h1>
      {questions.map((q, i) => (
        <Card key={q.id} className="p-6">
          <div className="font-medium mb-3">{i + 1}. {q.prompt}</div>
          <div className="space-y-2">
            {q.options.map((opt: string, idx: number) => (
              <label key={idx} className="flex items-center gap-2 p-2 rounded-lg hover:bg-surface-2 cursor-pointer">
                <input type="radio" name={q.id} checked={answers[q.id] === idx} onChange={() => setAnswers((a) => ({ ...a, [q.id]: idx }))} style={{ width: "auto" }} />
                <span className="text-sm">{opt}</span>
              </label>
            ))}
          </div>
        </Card>
      ))}
      <Button onClick={submit} className="w-full">Submit Assessment</Button>
    </div>
  );
}