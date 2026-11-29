# V26 AI Studio — v26studio.com

Il sito di V26 AI Studio (Vetrina26 di Alessandro Marino), in quattro lingue (IT · EN · ES · FR).

La grafica è quella originale del sito, intatta: il cielo con le stelle e le costellazioni
vere, le animazioni, la versione Giorno. Sta tutta in `src/base.html`. Sopra ci si applica
soltanto uno strato di contenuti.

## Come è fatto

```
index.html            il sito pubblicato: si genera, non si modifica a mano
anteprima.png         immagine per le anteprime social (1200×630)
work-media/           le immagini dei lavori (project-NN.jpg)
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
3. Pubblica `index.html`, `anteprima.png` e le due cartelle di immagini.

Per aggiungere un lavoro: scegli un numero libero, crea `work.NN.title`, `.sector`, `.body`,
`.status` nelle quattro lingue, metti `work-media/project-NN.jpg` e aggiungi `"NN"` in
`src/update/order.json` (chi non è nell'elenco finisce in testa).

`node build.mjs --check` controlla soltanto lo strato dei contenuti.

## Cosa cambia rispetto al sito originale

- Onus come primo lavoro (al posto di «Prove raccolte mentre il corso si svolge», di cui usa
  l'immagine) e Atomic AoL aggiornato con la tesi.
- La sezione Ricerca elenca studi e incarichi di ricerca invece dei nove filoni aperti.
- Lavori da 13 a 9, «Prossimi sviluppi» da 11 a 3.
- Traduzioni inglese, spagnola e francese corrette contro l'italiano.
- Indirizzi assoluti per `og:image`, `og:url` e `canonical`.
