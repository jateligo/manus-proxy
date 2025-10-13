// api/proxy.js

// Não parsear automaticamente (precisamos do corpo cru, inclusive multipart)
export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ error: "MANUS_API_KEY não configurada no Vercel" });
  }

  try {
    // 🔥 Lê o corpo cru (Buffer), independentemente de JSON/multipart
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const rawBodyBuf = Buffer.concat(chunks);

    if (!rawBodyBuf.length) {
      return res.status(400).json({ error: "Payload vazio recebido pelo proxy." });
    }

    // Preserva o Content-Type original
    const contentType = req.headers["content-type"] || "application/octet-stream";

    // Repassa p/ Manus **sem** alterar nada
    const upstream = await fetch("https://api.manus.im/v1/tasks", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": contentType, // 👈 mantém JSON ou multipart
      },
      body: rawBodyBuf,
    });

    const text = await upstream.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    return res.status(upstream.status).json(data);
  } catch (err) {
    console.error("Erro no proxy:", err);
    return res.status(500).json({ error: "Erro ao conectar à Manus", details: err.message });
  }
}
