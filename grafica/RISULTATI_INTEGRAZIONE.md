# Integrazione grafica — risultati (16 dic 2026)

## Base
- `node integra.mjs <root-web>` → «Base differente: index.html». Il gioco attivo contiene le modifiche di gameplay successive al kit, quindi --apply NON è stato eseguito.
- Procedura seguita (CLAUDE_CODE.md, base diversa): src/original.js = sorgente attivo del gioco; il sorgente su cui era stato costruito il kit è conservato in src/original-base-kit.js.
- src/build.py: i numeri di riga delle patch non vengono applicati alla cieca. Vengono tradotti sulle righe corrispondenti del sorgente attivo tramite un confronto riga per riga (difflib) e ogni patch verifica il testo atteso.
- Build: npm ci --ignore-scripts && npm run build. Il minificato non è stato modificato a mano.

## Modifica aggiunta: appoggio degli zoccoli (src/horse.js, RaceHorse.plant)
- Durante la fase di contatto lo zoccolo viene bloccato al suolo. L'arto ruota attorno a spalla e anca e si allunga di ±12% al massimo. Il blocco si attiva e si rilascia con una dissolvenza (~35 ms).
- Effetto solo grafico: non legge né scrive lo stato della corsa.
- Misura (tools/slip.py, 6 cavalli a galoppo, ~13 m/s, campioni ogni 10 ms): velocità dello zoccolo a terra da 3,26 a 0,92 m/s (−72%). Zoccolo più basso: 0,02 m sopra la pista (nessuna compenetrazione).

## Test (Chrome + SwiftShader, Linux)
- equality.py (gioco precedente contro gioco integrato, stesso seed): hash identico e34f20ac… → IDENTICAL True. Stessi risultati, stesso dropT, stessa traiettoria di tutti i cavalli. Logica di gioco invariata.
- journey.py 0/1/2: Finale rapida (8 cavalli), Prova la mossa, Nuovo Palio completo (3 prove + batteria + finale). Tutte arrivano a «finita». Nessun errore JS e nessuna sovrapposizione rilevata dal controllo di layout.
- Asset caricati: horse, rider, sky = true; fallback = [].
- Layout iPhone 844×390 e 390×844 (emulato): HUD leggibile.
- iPhone 12 Pro reale: non verificato. 30 FPS su Safari: non verificato. Le prestazioni sono state misurate solo con SwiftShader.

## Limiti dichiarati
- Primi piani ancora stilizzati: tensione muscolare e tendini sono solo accennati.
- Nessuna calibrazione metrica del luogo. Nessun asset preso da Full Stride o da altri giochi.

## Pubblicazione sul link condiviso (16 dic, 01:00)
- L'hosting degli artifact non serve .glb, .ktx2 e .hdr. src/load.js prova prima il file binario e, se manca, carica `<nome>.b64.txt` (stesso contenuto, codificato in base64). Test locale senza binari: horse, rider e sky caricati, fallback vuoto.
- Il decodificatore zstd incorporato come data: URI impediva la revisione di game.js. Ora è un file separato: assets/zstddec.wasm (src/build.py, externalize).
- Link: stato «non fallisce per nessuno».
