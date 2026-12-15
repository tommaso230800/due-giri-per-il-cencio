// Configurazione di partenza del gioco. Si modifica da /config senza nuova build.
// Tutti i valori della mossa sono regolabili (sezione 5 del brief).
export const DEFAULT_CONFIG = {
  versione: 1,
  palio: {
    contradePerBatteria: 6,
    batterie: 2,
    passanoPerBatteria: 4,
    cavalliInFinale: 8,
    giri: 2,
    lunghezzaTotaleMetri: 850,
    maxMosseNulle: 5
  },
  mossa: {
    // Rincorsa: vantaggio limitato e credibile
    rincorsaVelIngressoMaxMs: 9.5,
    rincorsaAccelerazioneMs2: 4.2,
    // Cavalli al canapo: reazione realistica, diversa per ognuno
    reazioneMinS: 0.12,
    reazioneMaxS: 0.55,
    accelerazioneCanapoMs2: 5.0,
    // Mossiere
    probUscitaSeIrregolare: 0.9,
    secondiPrimaDiUscita: 4,
    // Mossa data a una contrada
    ritardoRincorsaDopoCennoS: 0.35,
    attesaCennoMaxS: 40,
    forzaCanapoAnnullaSeNonAllineati: true
  },
  folla: {
    densita: "media",
    metaHumanVicini: 24,
    versioniOttimizzate: 400,
    impostor: 6000
  },
  calendario: {
    domenicaPalio: null
  },
  meteo: {
    predefinito: "sole"
  },
  contrade: [
    "Borgonovo", "Botteghe", "Cappiano", "Ferruzza", "Massarella", "Porta Bernarda",
    "Porta Raimonda", "Querciola", "Samo", "San Pierino", "Sant'Andrea", "Torre"
  ]
};
