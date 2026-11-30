# V26 AI Studio — v26studio.com

Il sito di V26 AI Studio (Vetrina26 di Alessandro Marino), in quattro lingue (IT · EN · ES · FR).

La grafica è quella originale del sito, intatta: il cielo con le stelle e le costellazioni
vere, le animazioni, la versione Giorno. Sta tutta in `src/base.html`. Sopra ci si applica
soltanto uno strato di contenuti.

## Come è fatto

```
index.html            il sito pubblicato: si genera, non si modifica a mano
anteprima.png         immagine per le anteprime social (1200×630)
work-media/           le immagini dei lavori (project-NN.webp)
method-media/         le immagini del metodo
build.mjs             src/base.html + src/update/ → index.html (Node 18+, nessuna dipendenza)
src/
  base.html           il sito originale, com'era online il 28 novembre 2026
  update/content.json testi nuovi o corretti, per lingua
  update/remove.json  chiavi (o prefissi, se finiscono con un punto) da togliere
  update/order.json   ordine dei lavori nella sezione «Lavori»
  site.txt            il dominio, per canonical e anteprime social
```

## Aggiornare i contenuti

1. In `src/update/content.json` aggiungi o cambia la chiave in tutte e quattro le lingue.
   I nomi delle chiavi sono quelli del sito originale (`work.NN.title`, `research.NN.body`, …):
   si leggono in `src/base.html`, cercando `const CONTENT`.
2. `node build.mjs` — si ferma se una chiave nuova manca in una lingua.
3. Pubblica `index.html`, `sitemap.xml`, `anteprima.png`, le due cartelle di immagini e le
   cartelle delle pagine (`onus/`, `onus-en/`, `studi-professionali/`, `siti-e-gestionali/`).

Per aggiungere un lavoro: scegli un numero libero, crea `work.NN.title`, `.sector`, `.body`,
`.status` nelle quattro lingue, metti `work-media/project-NN.webp` (1200 px di larghezza) e aggiungi `"NN"` in
`src/update/order.json` (chi non è nell'elenco finisce in testa).

`node build.mjs --check` controlla soltanto lo strato dei contenuti.

## Pagine per tipo di cliente

Ogni file in `src/pages/` diventa una pagina con il suo indirizzo (`/studi-professionali/`,
`/siti-e-gestionali/`, `/onus/` e la sua versione inglese `/onus-en/`): stessa grafica della principale, ma con apertura, lavori, capacità e
sezioni scelti per quel pubblico, lingua fissa (niente scelta all'arrivo), titolo e descrizione
propri e un oggetto della mail diverso, così si capisce da quale pagina arriva un contatto.

Campi: `slug`, `title`, `description`, `label` (il nome del collegamento nel piè di pagina,
nelle quattro lingue), `order` (i lavori da mostrare, in ordine), `remove` (chiavi da togliere),
`hide` (sezioni o elementi da nascondere, come selettori CSS), `content.it` (testi propri),
`lang` (la lingua della pagina, se non è l'italiano), `alternate` (le versioni della stessa
pagina in altre lingue, per i motori di ricerca), `footer: false` (per non elencarla nel piè
di pagina delle altre).

Per i siti costruiti per i clienti, il collegamento da mettere in fondo alla loro pagina è:

```html
<a href="https://v26studio.com/siti-e-gestionali/" rel="noopener">Sito realizzato da V26 AI Studio</a>
```

## Cosa cambia rispetto al sito originale

- Atomic 231 è il progetto di punta, primo fra i lavori: Modello 231 dopo il d.lgs. 160/2026,
  in sviluppo e in ricerca accademica. La scheda normativa sul 231 è aggiornata di conseguenza
  e i riferimenti portano la data del 30 novembre 2026.
- Onus è il secondo lavoro (al posto di «Prove raccolte mentre il corso si svolge», di cui usa
  l'immagine) e Atomic AoL è aggiornato con la tesi.
- La sezione Ricerca elenca studi e incarichi di ricerca invece dei nove filoni aperti.
- Lavori da 13 a 9, «Prossimi sviluppi» da 11 a 2.
- Traduzioni inglese, spagnola e francese corrette contro l'italiano.
- Indirizzi assoluti per `og:image`, `og:url` e `canonical`; `sitemap.xml`.
- Tre errori corretti: la nota «sono esempi, non lavori consegnati» non compare più in fondo
  ai lavori veri; il titolo del modulo non mostra più le parentesi quadre; senza JavaScript
  la pagina parla di quattro lingue, non tre.
- `?lang=en` (o `es`, `fr`, `it`) nell'indirizzo apre il sito in quella lingua senza chiederla.
- La principale si apre nella lingua del browser, se è una delle quattro; altrimenti mostra la
  scelta della lingua com'era. Per tornare alla scelta per tutti: `LINGUA_INIZIALE = "scelta"`
  in `build.mjs`.
- Informativa privacy e cookie allineate al sito com'è online: dominio v26studio.com, servito
  dalla rete di Cloudflare (prima dicevano «non ancora pubblicato», «nessuna rete di
  distribuzione», «server nell'Unione europea»). Date dei tre testi legali: 30 novembre 2026.
- «I nomi dei committenti restano riservati, salvo dove la collaborazione è pubblica»: prima il
  sito diceva che nessun committente era nominato, ma NeoChat Agency lo è.
- Immagini in WebP: da 5,9 MB a meno di mezzo MB, stesse immagini.
- L'intestazione misura lo spazio e si compatta da sola (via il sottotitolo del marchio, poi
  voci più vicine, poi menu a scomparsa): prima, sotto i 1340 px circa, il pulsante «Parliamone»
  finiva fuori dallo schermo, e nelle altre lingue anche più su.
- «Ricerca» è anche nel menu del computer; cambiando lingua con un progetto aperto, il progetto
  cambia lingua; l'animazione d'ingresso non si ferma più al primo fotogramma; il riquadro
  «costruirlo insieme» non taglia più il testo sui telefoni stretti.
- La capacità 07 («Collaudo di sistemi già in uso») ha testi coerenti con il titolo.
