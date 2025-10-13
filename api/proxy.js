// ✅ Não parsear o body automaticamente
export const config = {
  api: { bodyParser: false },
};

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });

  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) return res.status(401).json({ error: "MANUS_API_KEY não configurada no Vercel" });

  try {
    // 📥 Lê o corpo cru como Buffer (funciona com PHP/cURL)
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const rawBodyBuf = Buffer.concat(chunks);

    if (!rawBodyBuf.length) {
      return res.status(400).json({ error: "Nenhum conteúdo recebido do PHP (payload vazio)." });
    }

    // 🚀 Repassa para Manus exatamente como veio
    const response = await fetch("https://api.manus.im/v1/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: rawBodyBuf, // 🔥 manda o mesmo Buffer
    });

    const text = await response.text();
    let data;
    try { data = JSON.parse(text); } catch { data = { raw: text }; }

    return res.status(response.status).json(data);
  } catch (err) {
    console.error("Erro no proxy:", err);
    return res.status(500).json({ error: "Erro ao conectar à Manus", details: err.message });
  }
}
