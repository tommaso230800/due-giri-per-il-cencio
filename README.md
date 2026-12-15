# Due giri per il Cencio

Videogioco sul Palio delle Contrade di Fucecchio (Buca d'Andrea) per iPhone, in Unreal Engine 5.

- `/game`: progetto Unreal Engine 5, solo in orizzontale, 30 FPS fissi (iPhone 12 Pro di riferimento)
- `/server`: backend su Railway (Node.js + Postgres)

## Backend (Railway)

Progetto Railway: **Due giri per il Cencio**, servizi `Postgres` e `server`.

| Indirizzo | Cosa fa |
|---|---|
| `GET /health` | Stato del server e del database |
| `GET /config` | Configurazione del gioco (regole, mossa, folla, meteo) |
| `PUT /config` | Aggiorna la configurazione (intestazione `x-admin-token`) |
| `POST /giocatori` | Crea o ritrova il profilo dal `device_id` |
| `GET` / `PUT /salvataggi/:id` | Salvataggi: vince il più recente (il gioco funziona offline) |
| `POST /tempi`, `GET /classifica` | Classifiche dei tempi per contrada |

Variabili d'ambiente del servizio `server`:
- `DATABASE_URL`: già collegata a Postgres
- `ADMIN_TOKEN`: da impostare tu nella dashboard di Railway (una parola lunga e segreta); serve per modificare la configurazione

## Collegare GitHub e Railway

1. Crea su GitHub un repository **privato** `due-giri-per-il-cencio` e carica questa cartella:
   ```
   git lfs install
   git remote add origin git@github.com:TUO-UTENTE/due-giri-per-il-cencio.git
   git push -u origin main
   ```
2. In Railway, servizio `server` → Settings → Source: collega il repository, **Root Directory** `/server`, branch `main`. A ogni push su `main` il server si aggiorna da solo.
3. Settings → Networking → Generate Domain, poi apri `https://…/health`: deve rispondere `"db": true`.

## Progetto Unreal (fase A)

1. Installa Unreal Engine 5 dall'Epic Games Launcher e Xcode dall'App Store sul Mac.
2. Apri `game/DueGiri.uproject` e scegli la versione di Unreal installata.
3. In Xcode aggiungi il tuo Apple ID (Impostazioni → Account): senza account sviluppatore l'app si installa sul tuo iPhone ma va reinstallata ogni 7 giorni.
4. Collega l'iPhone 12 Pro, in Unreal: Platforms → iOS → Launch. Il gioco deve partire in orizzontale e girarsi solo tra sinistra e destra.
