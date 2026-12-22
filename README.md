# Portfolio CAD · Pietro Cammise

**English summary.** Interactive CAD portfolio: parametric gears, a drilled plate and a spiral staircase that recalculate in the browser, dimensioned drawings, 3D models and a floor plan drawn in Excalidraw that turns into a 3D building. Plain HTML, CSS and JavaScript, no build step. Made with AutoCAD, Inventor, Fusion 360 and Revit.

**Sito:** <https://auticad.github.io/portfolio-cammise/> (attivo quando il repository è pubblico con GitHub Pages)

![Portfolio CAD: nastro di Möbius e tavola quotata di una leva a forcella](assets/social-preview.png)

## Che cosa contiene

Il sito è una sola pagina divisa in otto tavole.

| Tavola | Contenuto |
|---|---|
| 00 · Indice | Animazione dal disegno al nastro di Möbius (schizzo, sweep con torsione, serie dei pioli), accanto al modello reale in Fusion 360 |
| 01 · Laboratorio | Tre modelli parametrici: coppia di ruote a evolvente, piastra forata con sezione e massa, scala a chiocciola con assonometrie e vista 3D. Esporta DXF e SVG |
| 02 · Meccanica | Coppia conica parametrica (Fusion 360) |
| 03 · Piastre e supporti | Sei tavole quotate con cartiglio. Viste assonometriche da modelli solidi AutoCAD 3D; quote e cartiglio aggiunti in post-produzione. |
| 04 · Tavole e assiemi | Tavole Inventor (A3 e A4) e manovellismo a quattro cilindri con moto ed esploso |
| 05 · Prodotto | Oggetti per la stampa 3D; borraccia con tappo che si svita; scatola snap-fit caricata dai file STL esportati da Fusion 360 |
| 06 · AutoCAD 3D | Scala a chiocciola e moka in esploso; due render con luce solare e materiali |
| 07 · Architettura | Tavola, vista esterna e vista interna in Revit, planimetria in AutoCAD; la pianta in Excalidraw diventa un edificio 3D; simulazione della casa con tetto che si solleva, ombre secondo l'ora, arredo e muri che si spostano |
| 08 · Profilo | Formazione e certificazioni |

## Come provarlo

Il sito non ha bisogno di build né di server: basta aprire `index.html` con il browser. Le scene 3D usano WebGL; se non è disponibile, la pagina mostra il resto dei contenuti.

La pianta del punto 07 si può scaricare, modificare in [Excalidraw](https://excalidraw.com/) e ricaricare dal sito: l'edificio si ricostruisce da muri (linee nere), finestre (blu) e porte (arancio).

## Struttura

```text
index.html             pagina unica con stili e logica del laboratorio
assets/
  *.webp               immagini (render, tavole, schizzi)
  pianta.excalidraw    planimetria usata dall'edificio 3D
  social-preview.png   anteprima per i link condivisi (1200 x 630)
  js/
    three.min.js       three.js r147 (MIT)
    OrbitControls.js   controlli orbitali di three.js (MIT)
    scenes.js          scene 3D: Möbius, scala, manovellismo, borraccia, scatola, edificio
    casa.js            simulazione della casa: tetto, luce e muri
    plan.js            lettura della pianta Excalidraw e costruzione dell'edificio
    scatola.js         i due file STL della scatola, incorporati come dati
```

## Note di trasparenza

- Le animazioni del manovellismo e della borraccia sono ricostruzioni semplificate fatte nel browser; il profilo della borraccia segue le proporzioni dei miei render in Fusion 360. La scatola snap-fit, invece, carica i file STL esportati da Fusion 360.
- Nella simulazione della casa muri, aperture e arredo seguono la planimetria AutoCAD, con posizioni misurate sull'immagine: le superfici sono indicative; tetto e spostamenti dei muri sono dimostrativi.
- Le tavole Inventor sono esercitazioni guidate dei corsi seguiti.
- Il laboratorio parametrico calcola tutto nel browser: la pagina non invia dati a nessun server.
- L'unico servizio esterno è Google Fonts, per i caratteri IBM Plex.

## Contatti

[pietro_cam@hotmail.com](mailto:pietro_cam@hotmail.com) · [GitHub](https://github.com/Auticad) · [LinkedIn](https://www.linkedin.com/in/pietrocammise)

## Diritti

Tutti i diritti riservati. Disegni, modelli, immagini, testi e codice del sito sono opera dell'autore: non è consentito riusarli o ridistribuirli senza permesso. Fanno eccezione `three.min.js` e `OrbitControls.js`, distribuiti con licenza MIT dagli autori di three.js (testo in `assets/js/three-LICENSE`).
