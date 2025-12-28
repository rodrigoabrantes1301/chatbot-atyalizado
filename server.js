import express from "express";
import fetch from "node-fetch";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

async function getGoogleDocContent() {
  const docId = process.env.GOOGLE_DOC_ID;
  const url = `https://docs.google.com/document/d/${docId}/export?format=txt`;
  const response = await fetch(url);
  return await response.text();
}

app.post("/chat", async (req, res) => {
  try {
    const userMessage = req.body.message;
    const docContent = await getGoogleDocContent();

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model: "gpt-5-mini",
        messages: [
          { role: "system", content: `Usa apenas as seguintes informações para responder: ${docContent}` },
          { role: "user", content: userMessage }
        ]
      })
    });

    const data = await response.json();
    res.json({ reply: data.choices[0].message.content });

  } catch (error) {
    console.error("Erro:", error);
    res.status(500).json({ error: "Erro interno no servidor" });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Servidor rodando na porta ${PORT}`));

app.get("/ping", (_req, res) => {
  res.status(200).send("ok");
});

