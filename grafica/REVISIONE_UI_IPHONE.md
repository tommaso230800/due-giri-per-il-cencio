# Revisione interfaccia iPhone, Safari e app Home (16 dicembre 2026)

Ramo: `ui-iphone-v3`. Non è unito a `main` e non è pubblicato su Railway.

## 1. Cosa è servito e cosa è stato modificato

- Railway serve `server/public/` tramite Express (`server/src/index.js`). Non ci sono manifest né service worker.
- Il gioco viene generato da `grafica/src/original.js` (sorgente leggibile) con `npm ci --ignore-scripts && npm run build`. Il risultato `game/game.js` va poi copiato in `server/public/`.
- Gli stili sono in `server/public/index.html`. Il blocco della revisione si trova tra `/*UIV3*/` e `/*/UIV3*/`, con sorgente in `grafica/ui/ui-v3.css`.
- **Kit V2:** sono stati integrati solo `horse.js`, `rider.js` e i due GLB (cavallo e fantino), compatibili tra loro. L'index.html del kit non è stato usato perché è più vecchio dell'interfaccia attuale.
- **Interventi tenuti separati:** modelli (kit V2), interfaccia (CSS e markup del blocco informativo e della barra), richieste di gioco successive (sezione 5).

## 2. Cause probabili della «UI più grossa» dalla Home

Questo punto non è verificato su iPhone: senza un dispositivo si possono solo leggere il codice e misurare con Chromium.

1. **Ingrandimento automatico del testo di iOS in orizzontale.** Mancava `-webkit-text-size-adjust: 100%`, quindi in orizzontale WebKit può ingrandire i testi. Ora è impostato.
2. **Grassetto sintetico.** Il carattere chiamato «Barlow» è in realtà DM Sans Medium (peso 500), dichiarato senza peso. Il CSS chiede 600 e 700, quindi Safari genera un grassetto finto, più spesso e più largo. Ora la faccia dichiara `font-weight:100 900` e non viene più ispessita artificialmente.
3. **Zoom di Safari per sito.** Lo zoom impostato con «aA» in Safari non vale nell'app aperta dalla Home: l'interfaccia può sembrare più grande solo nell'app.
4. **Misure legate a vh** (menu, sottotitoli, mappa). Cambiano tra Safari con le barre e l'app a tutto schermo. Il blocco nuovo usa invece clamp e posizioni ancorate alle aree sicure.

Per misurare sul telefono: apri l'indirizzo con `?diag=1`, sia da Safari sia dall'icona sulla Home. Compaiono finestra, visualViewport, DPR, standalone, inset, canvas, camera, carattere, ms per fotogramma e P95. Senza `?diag=1` non cambia nulla.

## 3. Interventi sull'interfaccia

- **Viewport:** un solo meta viewport, zoom non bloccato, `text-size-adjust` 100%, `100dvh` con fallback.
- **Meta per la Home:** `apple-mobile-web-app-capable`, barra di stato traslucida, titolo «Palio», icona 180×180.
- **Ridimensionamento:** avviene su resize, rotazione, `pageshow`, ritorno dal background e visualViewport. I cambi sono accorpati in un solo `requestAnimationFrame` e la scena non viene ricreata. Il DPR non viene applicato due volte.
- **Ripresa dopo una sospensione:** nessuna pressione resta attiva. Sterzo, ritmo, richiamo e guarda tornano a zero su `visibilitychange`, `pagehide` e `blur`.
- **Blocco informativo unico:** stemma, evento, contrada, stato della mossa o dati di gara, e quattro barre con valore numerico. I numeri hanno larghezza fissa.
- **Suggerimenti:** stanno in un'area dedicata sotto il blocco, larga 212 px sul telefono, e vanno a capo in modo naturale.
- **Barra in alto a destra:** quattro icone vettoriali da 44×44 con `aria-label`. Guarda resta attivo finché si tiene premuto, anche scivolando fuori dal pulsante (pointer capture).
- **Hover:** solo su dispositivi con puntatore fine. Sul telefono Camera e gli altri pulsanti non restano chiari dopo un tocco.
- **Minimappa:** ancorata sotto la barra, in rapporto 3:2, larga 96–170 px.
- **Inviti (Parla, Nerba, Rincorsa):** nella fascia bassa a destra del centro, sopra l'indicatore Home. Non coprono il cavallo e si dispongono su più righe se sono più di uno.
- **Sottotitoli del mossiere:** in alto, fra il blocco informativo e la barra.
- **Joystick:** il cursore resta dentro il binario. La corsa disegnata si adatta alla larghezza, mentre la sensibilità dello sterzo è invariata.
- **Tutti i pulsanti di gara** sono da almeno 44×44, contro i 34 px di prima.
- **In gara** i pannelli non sfocano la scena 3D (backdrop-filter tolto) e il blocco informativo si aggiorna al massimo 15 volte al secondo, solo se cambia.
- **Cache:** `game.js?v=<hash>` e `index.html` sempre riconvalidato dal server, quindi un'icona già installata riceve la nuova versione senza reinstallare. Salvataggi e localStorage non vengono toccati.
- **Testi:** su touch spariscono i riferimenti ai tasti (T, R, Invio…), sostituiti dai nomi dei pulsanti.

## 4. Telecamera sulla rincorsa (richiesta del 16/12, 09:37)

- **Prima:** la finestrella riprendeva la scena dall'alto con i cavalli nel livello di dettaglio più basso, quindi pallini su una pista chiara.
- **Ora:** è la vista dagli occhi del fantino girati all'indietro, dalla testa del proprio cavallo verso la rincorsa, con zoom che si adatta alla distanza. I cavalli inquadrati usano il dettaglio pieno e il cielo segue la telecamera.
- **Quando si apre:** quando l'ultimo cavallo chiamato (il 7° in finale, il 5° in batteria) è fermo fra i canapi. Resta aperta durante allineamento e invito e fino a 3 secondi dopo lo sgancio.
- Si chiude in pausa e quando si è la rincorsa.

## 5. Richieste di gioco del 16/12, 09:46 (cambiano la logica di proposito)

- **Contatti:** i cavalli non si attraversano più, nemmeno nel tondino. Un urto innervosisce entrambi i cavalli, al massimo una volta ogni 1,5 s per cavallo, e il giocatore vede un sottotitolo.
- **Nervosismo:** la base è più bassa (azzurra, sotto 0,33) e lo stress cala più in fretta se il cavallo sta tranquillo o la mano lo calma. Lo stesso modello vale per tutti i cavalli, compresi quelli guidati dal computer.
- **Mossa:** se i cavalli erano allineati nell'ultimo secondo e mezzo prima dell'ingresso della rincorsa, la mossa è buona. Se non è valida viene detto perché: cavallo girato di traverso, cavallo che ha forzato sul canapo, cavallo fuori dal suo posto o troppo indietro, cavalli fuori ordine.

## 6. Verifiche

| Verifica | Esito | Come |
|---|---|---|
| Schermata dello screenshot (Finale rapida, Sant'Andrea, chiamate, invito, minimappa, sottotitolo) | riprodotta | `tools/scene.py` |
| 12 formati: 667×375, 812×375, 844×390, 844×340, 852×393, 874×402, 932×430, iPad 1180×820, PC 1366×768 e 1920×1080, 390×844, 430×932 | nessun errore JS, nessun pulsante di gara sotto 44 px (prima: 5 per formato) | `tools/matrix.sh` + `metrics.js` |
| Area coperta dai pannelli permanenti (unione dei rettangoli) | 844×390: 24,1% → 23,7%; 667×375: 31,8% → 30,2%; 390×844: 35,3% → 27,0%; 1366×768: 9,0% → 7,4% | `metrics.js` |
| Obiettivo −15/20% in orizzontale | **non raggiunto**: ridotto di 1–5% | i pulsanti da 44 px e i testi più leggibili assorbono lo spazio liberato |
| Rotazione | canvas, buffer e aspect corretti: 2,164 → 0,462 → 2,482 | `/tmp/rot.py` |
| Finale rapida, Prova la mossa, Palio completo | completati, nessun errore | `journey_g3.py 0 1 2` |
| 16 gare tra cavalli del computer | tutte arrivate; rincorsa in testa dopo 4 s in 3 gare su 16 | `batch.py` |
| Mossa non valida con cavallo girato | «Mossa non valida: Cappiano girato di traverso» | `judge.py` |
| Gara deterministica prima e dopo | non identica, per scelta: contatti nel tondino e nervosismo cambiano la logica su richiesta | — |
| iPhone 16 Pro, iPhone 12 Pro, Safari, icona Home, sospensione, zoom testo | **non verificato** (solo emulazione Chromium) | — |
| FPS e P95 su iPhone 12 Pro e su PC con GPU | **non misurati** (SwiftShader non è rappresentativo) | misurabili con `?diag=1` |
| Aree sicure | **emulate**: env() sostituito da variabili nella copia di prova | `tools/mkemu.py` |

## 7. Cavalli: confronto con dati reali (metodo mango-gamedev)

- Dati con fonti e test in `grafica/design/mezzosangue/` (json, plan.py, test_plan.py, misure_16dic.json).
- **Galoppo:** a 14 m/s il gioco fa 2,03–2,24 falcate/s, lunghe 6,3–6,9 m, con appoggio del 22–28%. È entro il 12% dei purosangue misurati in gara: nessuna modifica.
- **Altezza al garrese:** era 1,63–1,81 m. Ridotta del 4% (src/horse.js): ora è 1,57–1,70 m, come gli anglo-arabi (1,58–1,70 m). Il fantino e la visuale dalla sella seguono il cavallo.

## 8. Richieste del 16/12, 11:32

- **Tondino senza blocchi:** i cavalli si urtano, ma chi è chiamato ha la precedenza e chi aspetta si sposta. Se un cavallo chiamato resta fermo più di 2 s, per 3 s passa oltre i cavalli che aspettano (mai oltre il giocatore).
- **Chiamate ogni 5 s:** il mossiere chiama la contrada successiva 5 s dopo la precedente, appena questa ha passato il varco del canapo, o comunque dopo 9 s. Dalla prima chiamata all'allineamento: 38–51 s in 8 gare.
- **Prove senza soldi:**
  - con la rincorsa e con le altre contrade si stringe solo il patto «domenica corriamo insieme», che diventa un'alleanza per batteria e finale;
  - gli accordi con soldi (lasciami passare, non darmi noia, ostacola una contrada) valgono per domenica, i soldi restano impegnati e si pagano solo quando la contrada corre con te in batteria o in finale;
  - alle prove non c'è l'asta della rincorsa.
- **Rincorsa imprevedibile:** a ogni mossa ha un carattere a caso (impaziente, calcolatrice o furba).
  - prima dell'invito si avvicina e si allontana a caso;
  - aspetta tempi diversi, a volte entra senza allineamento perfetto, fa finte (fino a due) che innervosiscono i cavalli fra i canapi;
  - parte con un ritmo diverso ogni volta;
  - non sempre rispetta l'accordo pagato;
  - in testa dopo 4 s in 2 gare su 8.
