# V26 AI Studio — v26studio.com

Sito di V26 AI Studio (Vetrina26 di Alessandro Marino). Un solo file statico,
`index.html`, in quattro lingue (IT · EN · ES · FR), con versione Notte e Giorno.

## Come è fatto

```
index.html          il sito pubblicato: si genera, non si modifica a mano
anteprima.png       immagine per le anteprime social (1200×630)
build.mjs           monta src/ in index.html (Node 18+, nessuna dipendenza)
src/
  content/it.json   i testi: una chiave per riga, uguale in tutte le lingue
  content/en.json · es.json · fr.json
  render.js         da testi a HTML (usato dal build e dal cambio lingua)
  app.js            lingua, tema, menu, modulo che scrive la mail, pagine legali
  styles.css        stile
  template.html     intestazione, piè di pagina, dialoghi
  fonts/            Instrument Serif, Inter Tight, JetBrains Mono (SIL OFL 1.1)
  site.txt          il dominio, usato per canonical, hreflang e Open Graph
```

## Aggiornare i contenuti

1. Modifica la chiave in `src/content/it.json` e la stessa chiave nelle altre tre lingue.
2. `node build.mjs` — il build si ferma se una lingua ha chiavi in più o in meno.
3. Pubblica `index.html` e `anteprima.png`.

Gli elenchi sono numerati: per aggiungere un lavoro crea `work.13.title`, `.sector`,
`.body`, `.status` in tutte le lingue; lo stesso vale per `capabilities.NN`, `offer.NN`,
`principles.NN`, `method.NN`, `compliance.NN`, `studies.NN`, `research.NN`, `next.NN`.
Nei titoli, `[testo fra parentesi quadre]` è la parte in secondo piano.

`node build.mjs --check` controlla soltanto che le lingue siano allineate.

## Vincoli da non rompere

Le informative privacy e cookie pubblicate nel sito dichiarano che:

- il sito è un solo file HTML, con caratteri incorporati e nessuna richiesta a terzi;
- non usa cookie, né memoria locale o di sessione del browser;
- il modulo dei contatti non invia nulla: compone una mail sul dispositivo di chi scrive.

Per questo la lingua vive nell'indirizzo (`?lang=en`) e il tema solo nello stato della
pagina. Se si aggiunge una statistica, un carattere esterno, una mappa o un salvataggio
nel browser, vanno prima aggiornate le pagine legali (`legal.*` nei testi).

L'italiano è scritto direttamente nell'HTML: la pagina si legge anche senza JavaScript.
