import pg from "pg";
import { DEFAULT_CONFIG } from "./defaults.js";

const url = process.env.DATABASE_URL;
export const pool = url
  ? new pg.Pool({
      connectionString: url,
      // Su Railway la rete interna non usa SSL; per connessioni esterne imposta DATABASE_SSL=true
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : false
    })
  : null;

export async function migrate() {
  if (!pool) return;
  await pool.query(`
    CREATE TABLE IF NOT EXISTS giocatori (
      id BIGSERIAL PRIMARY KEY,
      device_id TEXT UNIQUE NOT NULL,
      nome TEXT NOT NULL DEFAULT 'Fantino',
      contrada TEXT,
      creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS salvataggi (
      giocatore_id BIGINT PRIMARY KEY REFERENCES giocatori(id) ON DELETE CASCADE,
      dati JSONB NOT NULL,
      aggiornato_client TIMESTAMPTZ NOT NULL,
      aggiornato_server TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS tempi (
      id BIGSERIAL PRIMARY KEY,
      giocatore_id BIGINT NOT NULL REFERENCES giocatori(id) ON DELETE CASCADE,
      contrada TEXT NOT NULL,
      tipo TEXT NOT NULL DEFAULT 'finale',
      tempo_ms INTEGER NOT NULL CHECK (tempo_ms > 0),
      client_id TEXT UNIQUE,
      creato_il TIMESTAMPTZ NOT NULL DEFAULT now()
    );
    CREATE INDEX IF NOT EXISTS tempi_contrada_idx ON tempi (contrada, tipo, tempo_ms);
    CREATE TABLE IF NOT EXISTS configurazione (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      dati JSONB NOT NULL,
      aggiornata_il TIMESTAMPTZ NOT NULL DEFAULT now()
    );
  `);
  await pool.query(
    `INSERT INTO configurazione (id, dati) VALUES (1, $1) ON CONFLICT (id) DO NOTHING`,
    [DEFAULT_CONFIG]
  );
}
