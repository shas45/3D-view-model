import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5173;

app.use(express.json());
app.use(express.static(__dirname));

app.get("/api/health", (req, res) => {
    res.json({ status: "ok", app: "3D Lab" });
});

app.listen(PORT, () => {
    console.log(`3D Lab server running at http://localhost:${PORT}`);
});