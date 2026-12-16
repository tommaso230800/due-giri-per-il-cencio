# Due giri per il Cencio | kit grafico Three.js r170

**Versione di prova, 16 dicembre 2026.** Il pacchetto contiene il gioco, il codice e le prove. Il file da far leggere per primo a Claude Code è CLAUDE_CODE.md. Per verificare la versione senza modificare il progetto esistente, entra nella cartella estratta ed esegui

```sh
python3 -m http.server 8080 --directory game
```

Apri http://localhost:8080/ oppure http://localhost:8080/prova.html per la misurazione. Da iPhone usa il sito di prova HTTPS o l’indirizzo LAN del computer nella stessa rete. Aprire index.html con doppio clic fa saltare il caricamento esterno e mostra i vecchi modelli. Il caricamento usa la barra esistente e considera il progresso di ogni risorsa, la conclusione della decodifica o il ripiego e la costruzione del mondo. La percentuale non è una stima del tempo rimasto. I decoder JS e WASM vengono richiesti da KTX2Loader.

## Cosa copiare

- Per un nuovo sito statico copia soltanto il contenuto di game/ sotto un unico percorso. L’archivio web separato contiene gli stessi file. Nessuna dipendenza da CDN per gli asset della nuova grafica. Mantieni i nomi e le maiuscole. Servi JS come JavaScript, WASM come application/wasm, GLB come model/gltf-binary, KTX2 come image/ktx2 e HDR come application/octet-stream. Evita il fallback HTML sulle richieste degli asset. Se esiste una CSP, verifica la compatibilità con i worker blob di Three e la compilazione WASM. Pubblica i dati prima del bundle e invalida la cache della versione precedente in fase di rilascio.
- Per un progetto già presente, metti il kit fuori dall’area pubblica. Esegui `node integra.mjs "/cartella/web"` per i controlli, poi ripeti con `--apply`. Il programma accetta soltanto l’index e il game.js originali o l’esatta versione inclusa. Salva il vecchio JS in backup-* nel kit, copia le nuove risorse mancanti e sostituisce game.js per ultimo. Non aggiorna automaticamente il sorgente di un altro repository. Per annullare, ripristina il vecchio JS dal backup e rimuovi esclusivamente i file nuovi elencati durante l’installazione. Se i file di partenza differiscono, applica le istruzioni nel prompt.
- La pagina autonoma crediti.html attribuisce gli asset fase per fase, con collegamenti ai file e alle licenze. L’interfaccia originale non viene modificata. Prima del rilascio chiarire separatamente la provenienza delle immagini e dei segni distintivi già presenti nel progetto.
- Il kit contiene la base di confronto in orig/, il codice originale leggibile in src/original.js, il nuovo bundle leggibile in game-sorgente-leggibile.js e gli script di test. Non pubblicare il kit di sviluppo.

## Costruzione e varianti

Node 18 o superiore, npm e Python 3. La build ordinaria riusa i GLB, l’HDR e le mappe già confezionate. Dalla radice del kit

```sh
npm ci --ignore-scripts
npm run build
```

La build controlla gli ancoraggi del sorgente e ricollega Three alla stessa release con i suoi loader ufficiali. Ogni file in phases/ è un modulo cumulativo completo per esbuild. Ogni versione in builds/ è già autonoma per il browser. Per una prova intermedia, duplica game/ e sostituisci solo game.js nella copia con la versione scelta. Non collegare più versioni insieme.

| Fase | File cumulativo in builds/ | Sorgenti e contenuto |
| --- | --- | --- |
| 1 | fase-1.js | engine.js, load.js e horse.js. Scheletro e mantello, redini, andature, criniera, coda e tre LOD. |
| 2 | fase-2.js | rider.js. Mani, braccia, postura nella monta a pelo, caduta del fantino e casco. |
| 3 | fase-3.js | land.js e patch3.py. Fondo, impronte, erba, finiture e zolle. |
| 4 | fase-4.js | people.js e patch4.py. Spettatori a istanze, passaggio progressivo e reazioni. |
| 5 | fase-5.js | light.js e patch5.py. HDRI, profondità atmosferica, ombre, lente e ottimizzazioni. Coincide con game/game.js. |

Per rigenerare simultaneamente tutti i file dopo modifiche, usa una shell POSIX dalla radice del kit

```sh
python3 src/build.py 1 2 3 4 5
for n in 1 2 3 4 5
do
  node_modules/.bin/esbuild "phases/fase-$n.js" --bundle --target=safari15.4,chrome100 --format=iife --minify --legal-comments=inline --outfile="builds/fase-$n.js"
done
node_modules/.bin/esbuild phases/fase-5.js --bundle --target=safari15.4,chrome100 --format=iife --legal-comments=inline --outfile=game-sorgente-leggibile.js
```

I modelli di modelli/ sono GLB di lavoro prima della compressione Meshopt. In Blender isola il livello desiderato perché i tre livelli sono sovrapposti. Materiali finali, crini, finimenti e redini si vedono nel gioco. L’asse in avanti è +X, l’alto è Y e l’unità è il metro. Il cavallo è una superficie originale modellata proceduralmente con volumi anatomici, pelle continua e scheletro, con clip costruite a mano. Non è una scansione né una registrazione di movimento. I movimenti di curva e scarto usano pose parziali. Il fantino adatta il busto e risolve i gomiti leggendo i comandi correnti. Un cavallo scosso continua come previsto dallo stato di gara. Non è stata inventata una caduta del cavallo.

Solo se devi rigenerare gli asset, usa un ambiente Python con numpy, scipy, scikit-image, fast-simplification e Pillow. Esegui python3 src/sculpt.py poi python3 src/rider.py. I GLB non compressi vengono creati nella radice e quelli compressi in game/assets/. Per le mappe, python3 src/maps.py usa la versione Linux x64 SSE di basisu. Su macOS indica in pack() il binario nativo equivalente. I quattro JPEG di origine Poly Haven sono inclusi. Conserva l’HDR e i due decoder in game/assets/.

## Test ripetibili

Installa Playwright per Python in un ambiente isolato. Esegui i test in sequenza sulla porta locale 8123 libera. Per un eseguibile Chromium specifico imposta PALIO_CHROMIUM. Usa una macchina di sviluppo isolata. I test creano profili del browser temporanei, disabilitano la sandbox Chromium per quest’ambiente di prova e aprono solo il contenuto locale. Le prove accelerate usano input artificiali e pilotano il runner da Playwright, senza modifiche nel bundle. Gli script scrivono nella cartella checks/.

```sh
python3 -m pip install playwright
python3 -m playwright install chromium webkit
python3 smoke.py
python3 equality.py
python3 journey.py 2 0 1 3
python3 profiles.py all horse rider map tactical 0 1 2 3 4
python3 frames.py
python3 ride.py
python3 wkcheck.py
python3 realtime.py
```

- smoke verifica un render per versione. equality confronta i 121 campioni, l’esito e il tempo di abbassamento del canapo con seed 42. Cerca IDENTICAL True. Il test copre una batteria a sei. Non dimostra equivalenza universale.
- journey attraversa una carriera da capitano, finale rapida, allenamento da rincorsa e fra i canapi. Alcune gare intermedie sono risolte dal comando di simulazione esistente. ui.js controlla incroci tra i rettangoli di comandi visibili e parte dell’HUD nelle fasi campionate a 844 × 390 CSS e DPR 1. Nessuna garanzia sulle aree di sicurezza fisiche.
- profiles inietta contenuto corrotto con risposta HTTP 200 e prova l’avvio tattico. Un vero 404 può comunque lasciare una segnalazione di rete in console. Con postproduzione attiva, il contatore dopo render può riferirsi all’ultimo passaggio. Non interpretare il valore 1 come costo della scena.
- frames riprende la grafica senza interfaccia a parità di scenario. Horse, Corsa e Mossa usano camere di ispezione. Corsa impone una posa visiva a 15 m/s e fase 0,226. ride campiona la vera corsa simulata al tempo 174,3 s con camera soggettiva. I confronti sono tra versione iniziale e finale, non tra due stadi consecutivi.
- wkcheck verifica caricamento e singolo render in WebKit Linux. realtime misura circa 20 secondi prima di forzare la fine della prova dalla pagina di test. In prova.html aperto a mano, la batteria viene lasciata terminare, con limite di otto minuti. Il campionamento misura la cadenza requestAnimationFrame della pagina contenitore. Per una validazione completa misura anche il gioco a schermo intero.
- I registri di esecuzione sono in prove/. Verifica le righe ERROR, error, EXCEPTION ed END. Il ritorno volontario al menu dalla carriera può registrare l’eccezione già presente «Partita salvata. Torna con Continua» in src/original.js alla riga 26132. Il caso è stato osservato in una prova esplorativa, lasciato invariato e non fa parte dei percorsi completati.

## Limiti e prossime decisioni

La resa dei primi piani è ancora stilizzata. Pelle, dettagli di criniera, vincoli degli zoccoli e volti richiedono rifinitura. Possono esserci compenetrazioni di mani e redini e cambi di dettaglio visibili. Il pubblico usa transizioni retinate, i cavalli e i fantini usano soglie con isteresi. Non è una ricostruzione metrica della Buca. Le cromie provengono dal gioco e i motivi non sono stati autenticati singolarmente. La foto e la seconda registrazione mostrano un altro videogioco, la prima registrazione la finale reale. Nessuna ripresa reale in prima persona era disponibile per questa revisione.

Three.js permette scheletri, texture compresse, PBR, HDR e ombre locali in Safari. La priorità su telefono è ridurre i tempi di ogni fotogramma, soprattutto con otto cavalli e la folla in vista. UE5 può servire per una distinta versione nativa desktop con illuminazione globale dinamica e strumenti cinematografici, con porting e nuove prove. Epic esclude iOS dalla compatibilità Lumen mobile. Vedi https://dev.epicgames.com/documentation/unreal-engine/using-lumen-global-illumination-on-mobile-in-unreal-engine

Nessun asset di Full Stride, WildMesh o Feral Motion è incluso. Le due schede WildMesh con titolo uguale riportano licenze differenti, https://sketchfab.com/3d-models/horse-realistic-3d-model-demo-free-65d6a70a6721495f938c93e80a5998e4 e https://sketchfab.com/3d-models/horse-realistic-3d-model-demo-free-ce54104a7d834b41a3046c12cb3d08f6 . Verificare sempre la licenza del file effettivo prima di sostituire i modelli.

## Misura delle prestazioni e condizioni della prova

Il PC di esecuzione usa Chromium con SwiftShader, rendering software. Su una finestra di circa 20 secondi durante le chiamate, il misuratore della pagina prova.html segna 2,6 FPS e P95 di 733,3 ms su 44 intervalli con profilo Bassa. Con altri test in parallelo scende a 1,8 FPS. Entrambe le prove vengono chiuse artificialmente dopo il campione. Questi risultati non dimostrano i 30 FPS su iPhone o i 60 FPS su PC con GPU. I tempi dei test accelerati non sono benchmark. Per una verifica reale eseguire il protocollo di CLAUDE_CODE.md su Safari orizzontale, iPhone 12 Pro, e su PC con GPU e risoluzione documentate. Non considerare la versione approvata per la pubblicazione prima di queste verifiche.
