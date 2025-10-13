export const config = {
  api: {
    bodyParser: false, // Desliga o body parser automático
  },
};

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });

  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ error: "MANUS_API_KEY não configurada no ambiente." });
  }

  try {
    // 📥 Lê o corpo cru (vindo do PHP/cURL)
    const rawBody = await new Promise((resolve, reject) => {
      let data = "";
      req.on("data", chunk => (data += chunk));
      req.on("end", () => resolve(data));
      req.on("error", reject);
    });

    if (!rawBody || rawBody.trim() === "") {
      return res.status(400).json({ error: "Nenhum conteúdo recebido do PHP." });
    }

    // 🚀 Envia pra Manus
    const response = await fetch("https://api.manus.im/v1/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: rawBody, // 🔥 manda o JSON cru direto
    });

    const text = await response.text();
    let data;
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }

    return res.status(response.status).json(data);
  } catch (error) {
    console.error("Erro no proxy:", error);
    return res.status(500).json({ error: "Falha ao conectar à Manus", details: error.message });
  }
}
