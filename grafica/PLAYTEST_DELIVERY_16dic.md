# Playtest e controlli di consegna, 16 dicembre 2026 (metodo mango-gamedev: skill playtest e delivery)

Stato del gioco: «Non ancora giocato da una persona» dopo queste correzioni. Tutte le prove sono di agenti automatici in Chromium senza GPU.

## Playtest: 12 mosse con cavalli guidati dal computer (semi da 1 a 12), stato letto ogni 0,1 s

Difetti trovati e corretti:
1. **Cavalli bloccati dentro i canapi** (fino a 40 s, con spostamento a scatto). Causa: con le chiamate ogni 5 s un cavallo chiamato dopo, con il posto più vicino al varco, si sistemava prima e chiudeva la strada a quello chiamato prima, che aveva il posto più interno. Correzione: si passa il varco nell'ordine delle chiamate e si aspetta prima del paletto finché chi deve andare più all'interno non è sistemato. Ora dal varco al posto servono al massimo 3,6 s in 10 mosse su 12; nelle altre due 14,7 e 20,6 s, senza blocchi.
2. **Cavalli che si attraversavano** (centri a 5–20 cm). Causa: il «passaggio fantasma» aggiunto per sbloccare il tondino si attivava anche quando il cavallo era solo in fila. Correzione: tolto. Bastano la precedenza a chi è chiamato e la fila al varco. Risultato: nessuna sovrapposizione nelle mosse di verifica.
3. **Richiami e penalità ingiuste** a chi aspettava in fila. Ora il tempo si conta dal passaggio del varco (per il giocatore resta dalla chiamata).

Valori misurati dopo le correzioni (12 mosse):
- dalla prima chiamata all'allineamento: 38–61 s;
- nervosismo dei cavalli fermi fra i canapi: azzurro (sotto 0,33) dal 50% al 90% del tempo;
- rincorsa: impaziente, calcolatrice o furba; finte in 5 mosse su 12;
- tutte le gare arrivate in fondo.

Pictures looked at: tondino dall'alto durante le chiamate, a 14, 24 e 34 s: cavalli vicini che si toccano, nessuno dentro l'altro.

## Consegna

- **Percorsi completi:** Finale rapida, Prova la mossa e Palio completo (prove, batteria, finale) senza errori.
- **Tempo di calcolo per fotogramma** (regole e animazione, senza disegno): 3 prove prima e 3 dopo, stessa gara, seme 3.

  | | mossa, mediana | corsa, mediana |
  |---|---|---|
  | prima | 0,4 / 0,5 / 0,8 ms | 0,6 / 0,6 / 0,9 ms |
  | dopo | 0,5 / 0,9 / 0,9 ms | 0,8 / 0,9 / 1,1 ms |

  La differenza (0,1–0,3 ms) sta entro la variazione fra prove uguali (0,3–0,4 ms): nessuna regressione misurabile.
- **Tempo per fotogramma sulla GPU dell'iPhone:** non misurato (serve il telefono: `?diag=1`).
- **Revisione cieca** di un agente che non ha scritto il codice: non fatta qui. Con il plugin in Claude Code si fa con l'agente `mango-gamedev:reviewer`.
