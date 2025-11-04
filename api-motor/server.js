import express from "express";
import cors from "cors";
import fetch from "node-fetch";

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;
const IP_ARDUINO = process.env.IP_ARDUINO || ""; // Si Arduino tiene IP pública
let ultimaDistancia = 0;

// SSE: enviar distancia en tiempo real
app.get("/distancia-stream", (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const interval = setInterval(() => {
    res.write(`data: ${JSON.stringify({ distancia: ultimaDistancia })}\n\n`);
  }, 1000);

  req.on("close", () => {
    clearInterval(interval);
  });
});

// Endpoint que Arduino llama para actualizar distancia
app.post("/actualizarDistancia", (req, res) => {
  const { distancia } = req.body;
  if (distancia !== undefined) ultimaDistancia = distancia;
  res.json({ status: "ok" });
});

// Endpoint para enviar comandos al motor
app.get("/motor/:comando", async (req, res) => {
  const comando = req.params.comando;
  try {
    if (IP_ARDUINO) {
      await fetch(`http://${IP_ARDUINO}/motor/${comando}`);
    }
    res.json({ status: "ok", comando });
  } catch (err) {
    res.status(500).json({ status: "error", mensaje: err.message });
  }
});

// Endpoint público para obtener la distancia actual (opcional)
app.get("/sensor", (req, res) => {
  res.json({ distancia: ultimaDistancia });
});

app.listen(PORT, () => {
  console.log(`API corriendo en puerto ${PORT}`);
});
