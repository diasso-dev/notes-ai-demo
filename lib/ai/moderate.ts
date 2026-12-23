// Flag abusive notes with Mistral's moderation endpoint.
export async function moderate(text: string): Promise<boolean> {
  const res = await fetch("https://api.mistral.ai/v1/moderations", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.MISTRAL_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "mistral-moderation-latest", input: [text] }),
  });
  const json = await res.json();
  return Object.values(json.results[0].categories).some(Boolean);
}
