export default async function handler(req, res) {
  // 🌐 Permite CORS pra qualquer domínio
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Responde requisições OPTIONS (pré-flight do navegador)
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Só aceita POST
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  // 🔑 Pega a chave Manus das variáveis de ambiente da Vercel
  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ error: "Chave da Manus não configurada no ambiente." });
  }

  try {
    // 📡 Repassa a requisição para a API da Manus
    const response = await fetch("https://api.manus.im/v1/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "API_KEY": apiKey
      },
      body: JSON.stringify(req.body)
    });

    const data = await response.json();
    res.status(response.status).json(data);
  } catch (err) {
    res.status(500).json({ error: "Erro ao conectar à Manus", details: err.message });
  }
}
