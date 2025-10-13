// ✅ Configuração do Vercel — necessário pra aceitar uploads binários
export const config = {
  api: {
    bodyParser: false,
  },
};

import formidable from "formidable";
import fs from "fs";
import FormData from "form-data";

export default async function handler(req, res) {
  // 🔓 Permite acesso de qualquer origem (CORS)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ error: "Método não permitido" });

  const apiKey = process.env.MANUS_API_KEY;
  if (!apiKey) return res.status(401).json({ error: "MANUS_API_KEY não configurada no Vercel" });

  try {
    const form = formidable({ multiples: true });
    form.parse(req, async (err, fields, files) => {
      if (err) return res.status(500).json({ error: "Erro ao processar upload", details: err.message });

      const formData = new FormData();

      // Adiciona o prompt (descrição da tarefa)
      formData.append(
        "prompt",
        fields.prompt || "Traduza o(s) documento(s) enviado(s) para japonês (日本語)."
      );
      formData.append("mode", "multimodal");

      // 🔥 Adiciona cada arquivo recebido
      for (const key in files) {
        const fileList = Array.isArray(files[key]) ? files[key] : [files[key]];
        for (const file of fileList) {
          formData.append("inputs", fs.createReadStream(file.filepath), file.originalFilename);
        }
      }

      // 🚀 Envia pra Manus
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
    });
  } catch (error) {
    console.error("Erro no proxy:", error);
    return res.status(500).json({ error: "Falha ao conectar à Manus", details: error.message });
  }
}
