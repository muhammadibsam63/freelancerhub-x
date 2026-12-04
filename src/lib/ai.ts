const API_KEY = process.env.OPENAI_API_KEY;
const BASE = process.env.OPENAI_BASE_URL || "https://freebuff.com/api/v1/paid";

export function hasAI() {
  return Boolean(API_KEY);
}

export async function chat(messages: { role: string; content: string }[], model = "gpt-4o-mini") {
  if (!API_KEY) return null;
  const res = await fetch(`${BASE}/chat/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${API_KEY}` },
    body: JSON.stringify({ model, messages, temperature: 0.7 }),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data?.choices?.[0]?.message?.content || null;
}

export function demoQuestions(skill: string) {
  return [
    { q: `Explain the core concepts of ${skill} and how you apply them in real projects.` },
    { q: `Describe a challenging ${skill} problem you solved and your approach.` },
    { q: `How do you ensure code quality and maintainability in ${skill}?` },
    { q: `What are common pitfalls in ${skill} and how do you avoid them?` },
    { q: `How would you design a scalable solution using ${skill}?` },
  ];
}