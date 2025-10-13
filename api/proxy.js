// 📦 Configuração especial — desativa o body parser da Vercel pra lidar com uploads binários
export const config = {
  api: {
    bodyParser: false,
  },
};

// ✳️ Dependências necessárias
import formidable from "formidable";
import fs from "fs";
import FormData from "form-data";

export default async function handler(req, res) {
  // 🔓 CORS — permite acesso de qualquer origem
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Resposta imediata a requisições OPTIONS (pré-flight)
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  // Apenas método POST é aceito
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Método não permitido" });
  }

  // 🔑 Recupera a chave API da Manus das variáveis de ambiente (configure em Vercel)
  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) {
    return res.status(401).json({ error: "Chave da Manus não configurada no ambiente." });
  }

  // ⚙️ Parser do FormData vindo do PHP
  const form = formidable({ multiples: true });

  form.parse(req, async (err, fields, files) => {
    if (err) {
      console.error("Erro ao processar upload:", err);
      return res.status(500).json({ error: "Falha ao processar o upload", details: err.message });
    }

    try {
      // 🧠 Cria novo form-data para repassar pra Manus
      const formData = new FormData();

      // Adiciona o prompt e modo de operação
      formData.append("prompt", fields.prompt || "Traduzir documento para japonês (日本語)");
      formData.append("mode", "multimodal");

      // Adiciona os arquivos
      for (const key in files) {
        const fileArray = Array.isArray(files[key]) ? files[key] : [files[key]];
        for (const file of fileArray) {
          formData.append("inputs", fs.createReadStream(file.filepath), file.originalFilename);
        }
      }

      // 🚀 Envia para Manus
      const response = await fetch("https://api.manus.im/v1/tasks", {
        method: "POST",
        headers: {
          "API_KEY": apiKey,
          ...formData.getHeaders(),
        },
        body: formData,
      });

      const data = await response.json();
      return res.status(response.status).json(data);

    } catch (error) {
      console.error("Erro no proxy:", error);
      return res.status(500).json({ error: "Erro ao conectar à Manus", details: error.message });
    }
  });
}
