import express from "express";
import { pool, migrate } from "./db.js";
import { DEFAULT_CONFIG } from "./defaults.js";

const app = express();
// Gli errori nelle funzioni async vanno al gestore errori invece di far cadere il server
const a = (fn) => (req, res, next) => fn(req, res, next).catch(next);
app.use(express.json({ limit: "2mb" }));

// Il gioco web (Three.js) servito dalla stessa app: https://<dominio>/
import { fileURLToPath } from "node:url";
const pubblica = fileURLToPath(new URL("../public", import.meta.url));
app.use(express.static(pubblica, {
  maxAge: "1h",
  setHeaders: (res, path) => {
    if (path.endsWith(".wasm")) res.type("application/wasm");
    if (path.endsWith(".ktx2")) res.type("image/ktx2");
    if (path.endsWith(".glb")) res.type("model/gltf-binary");
    // index.html sempre riconvalidato: un'icona sulla Home riceve subito la nuova versione
    if (path.endsWith(".html")) res.setHeader("Cache-Control", "no-cache");
  },
}));

const needDb = (res) => {
  if (pool) return false;
  res.status(503).json({ errore: "Database non configurato (DATABASE_URL mancante)" });
  return true;
};

// Stato del servizio (usato da Railway)
app.get("/health", a(async (_req, res) => {
  let db = false;
  if (pool) {
    try { await pool.query("SELECT 1"); db = true; } catch { db = false; }
  }
  // il gioco resta online anche se il database non risponde: lo stato del database e' nel campo db
  res.status(200).json({ ok: true, db, ora: new Date().toISOString() });
}));

// Configurazione aggiornabile senza nuova build
app.get("/config", a(async (_req, res) => {
  if (!pool) return res.json({ ...DEFAULT_CONFIG, origine: "predefinita" });
  const r = await pool.query("SELECT dati, aggiornata_il FROM configurazione WHERE id = 1");
  res.json({ ...(r.rows[0]?.dati ?? DEFAULT_CONFIG), aggiornata_il: r.rows[0]?.aggiornata_il });
}));

app.put("/config", a(async (req, res) => {
  const token = process.env.ADMIN_TOKEN;
  if (!token || req.get("x-admin-token") !== token) return res.status(401).json({ errore: "Non autorizzato" });
  if (needDb(res)) return;
  if (!req.body || typeof req.body !== "object") return res.status(400).json({ errore: "JSON non valido" });
  await pool.query("UPDATE configurazione SET dati = $1, aggiornata_il = now() WHERE id = 1", [req.body]);
  res.json({ ok: true });
}));

// Profilo giocatore: creato o ritrovato dal device_id
app.post("/giocatori", a(async (req, res) => {
  if (needDb(res)) return;
  const { device_id, nome, contrada } = req.body ?? {};
  if (!device_id || typeof device_id !== "string") return res.status(400).json({ errore: "device_id obbligatorio" });
  const r = await pool.query(
    `INSERT INTO giocatori (device_id, nome, contrada) VALUES ($1, COALESCE($2, 'Fantino'), $3)
     ON CONFLICT (device_id) DO UPDATE SET nome = COALESCE($2, giocatori.nome), contrada = COALESCE($3, giocatori.contrada)
     RETURNING id, nome, contrada`,
    [device_id, nome ?? null, contrada ?? null]
  );
  res.json(r.rows[0]);
}));

// Salvataggi: vince la versione più recente (il gioco funziona offline e sincronizza dopo)
app.get("/salvataggi/:id", a(async (req, res) => {
  if (needDb(res)) return;
  const r = await pool.query("SELECT dati, aggiornato_client FROM salvataggi WHERE giocatore_id = $1", [req.params.id]);
  if (!r.rows[0]) return res.status(404).json({ errore: "Nessun salvataggio" });
  res.json(r.rows[0]);
}));

app.put("/salvataggi/:id", a(async (req, res) => {
  if (needDb(res)) return;
  const { dati, aggiornato_client } = req.body ?? {};
  if (!dati || !aggiornato_client) return res.status(400).json({ errore: "dati e aggiornato_client obbligatori" });
  const r = await pool.query(
    `INSERT INTO salvataggi (giocatore_id, dati, aggiornato_client) VALUES ($1, $2, $3)
     ON CONFLICT (giocatore_id) DO UPDATE SET dati = EXCLUDED.dati, aggiornato_client = EXCLUDED.aggiornato_client, aggiornato_server = now()
       WHERE salvataggi.aggiornato_client < EXCLUDED.aggiornato_client
     RETURNING aggiornato_client`,
    [req.params.id, dati, aggiornato_client]
  );
  if (r.rows[0]) return res.json({ ok: true, aggiornato_client: r.rows[0].aggiornato_client });
  const cur = await pool.query("SELECT dati, aggiornato_client FROM salvataggi WHERE giocatore_id = $1", [req.params.id]);
  res.status(409).json({ errore: "Sul server c'è un salvataggio più recente", ...cur.rows[0] });
}));

// Classifiche tempi per contrada (client_id evita doppioni quando si risincronizza)
app.post("/tempi", a(async (req, res) => {
  if (needDb(res)) return;
  const { giocatore_id, contrada, tipo = "finale", tempo_ms, client_id } = req.body ?? {};
  if (!giocatore_id || !contrada || !Number.isInteger(tempo_ms)) return res.status(400).json({ errore: "Campi mancanti" });
  await pool.query(
    `INSERT INTO tempi (giocatore_id, contrada, tipo, tempo_ms, client_id) VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (client_id) DO NOTHING`,
    [giocatore_id, contrada, tipo, tempo_ms, client_id ?? null]
  );
  res.json({ ok: true });
}));

app.get("/classifica", a(async (req, res) => {
  if (needDb(res)) return;
  const { contrada, tipo = "finale" } = req.query;
  const r = await pool.query(
    `SELECT t.contrada, t.tempo_ms, g.nome, t.creato_il FROM tempi t JOIN giocatori g ON g.id = t.giocatore_id
     WHERE t.tipo = $1 AND ($2::text IS NULL OR t.contrada = $2) ORDER BY t.tempo_ms ASC LIMIT 50`,
    [tipo, contrada ?? null]
  );
  res.json(r.rows);
}));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ errore: "Errore interno" });
});

const port = Number(process.env.PORT) || 3000;
migrate()
  .catch((e) => console.error("Migrazione non riuscita:", e.message))
  .finally(() => app.listen(port, () => console.log(`Server in ascolto sulla porta ${port}`)));
