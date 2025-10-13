export default async function handler(req, res) {
  // Permite CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  // Chave Manus (fica configurada no painel da Vercel como variável de ambiente)
  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ error: "Chave da Manus não configurada no ambiente." });
  }

  try {
    // Reenvia exatamente o corpo pro endpoint da Manus
    const response = await fetch("https://api.manus.im/v1/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();

    return res.status(response.status).json(data);
  } catch (err) {
    console.error("Erro no proxy:", err);
    return res.status(500).json({ error: "Erro ao conectar à Manus", details: err.message });
  }
}
