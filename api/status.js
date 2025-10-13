// api/status.js

export const config = { api: { bodyParser: false } };

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Método não permitido" });

  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) return res.status(401).json({ error: "MANUS_API_KEY não configurada" });

  const id = req.query.id;
  if (!id) return res.status(400).json({ error: "Parâmetro ?id é obrigatório" });

  try {
    const upstream = `https://api.manus.ai/v1/tasks/${encodeURIComponent(id)}`;
    const r = await fetch(upstream, {
      method: "GET",
      headers: {
        "API_KEY": apiKey
      }
    });

    const text = await r.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    return res.status(r.status).json(data);
  } catch (e) {
    console.error("Status proxy error:", e);
    return res.status(500).json({ error: "Erro ao consultar a Manus", details: String(e) });
  }
}
