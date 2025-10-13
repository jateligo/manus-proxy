// api/proxy.js
export const config = { api: { bodyParser: false } };

async function readBuffer(req) {
  return await new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST")   return res.status(405).json({ error: "Método não permitido" });

  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) return res.status(401).json({ error: "MANUS_API_KEY não configurada" });

  try {
    const body = await readBuffer(req);

    const upstream = "https://api.manus.ai/v1/tasks"; // endpoint oficial
    const r = await fetch(upstream, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "API_KEY": apiKey, // <- conforme docs
      },
      body
    });

    const data = await r.json().catch(() => ({}));
    return res.status(r.status).json(data);
  } catch (e) {
    console.error("Proxy error:", e);
    return res.status(500).json({ error: "Erro ao conectar à Manus", details: String(e) });
  }
}
