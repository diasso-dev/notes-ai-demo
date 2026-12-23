// Rerank search hits with Cohere before they go to the chat model.
export async function rerank(query: string, docs: string[]): Promise<number[]> {
  const res = await fetch("https://api.cohere.com/v2/rerank", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.COHERE_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ model: "rerank-v3.5", query, documents: docs }),
  });
  const json = await res.json();
  return json.results.map((r: { index: number }) => r.index);
}
