# Economie vanaf de basis

**Bekijk de site: https://x4b5.github.io/economie-vanaf-de-basis/**

Nederlandstalige leersite over geld, beleggen en crypto, in eenentwintig interactieve hoofdstukken:
van ruilhandel en inflatie tot indexfondsen, blockchain, box 3 en de hypotheek. Geen voorkennis nodig.

De site legt uit hoe het werkt. Het is **geen beleggingsadvies** en hij zegt nergens wat jij met je geld moet doen.

De startpagina volgt één onderneming, van marktkraam tot pensioen. In zeventien momenten kom je ruilhandel, prijzen, inflatie, rente, een bank, aandelen, bitcoin, box 3 en je pensioen tegen.
Je kiest steeds zelf, ziet wat ervan komt en kunt terug om het anders te doen. Wie meer wil weten, klikt bij een moment door naar het hoofdstuk erachter.

De hoofdstukken hebben geen vaste opbouw. Elk hoofdstuk begint met wat bij het onderwerp past: een proefje, een brief van de belastingdienst, een schip naar Azië of de beurskrach van 1929. Ook de koppen verschillen.
Een hoofdstuk telt als gelezen zodra je onderaan bent. Onder aan elk hoofdstuk, behalve het laatste, staat een korte toets. Wat daar fout gaat, komt in de vrijwillige herhaaltoets van het slothoofdstuk vaker terug.

## Hoofdlijn en verdieping

Elk hoofdstuk heeft twee lagen. De hoofdlijn staat open, is zakelijk van toon, vraagt geen voorkennis en bevat geen formules. Ze is ook compleet als je alle verdieping weglaat.
De verdieping zit in uitklapblokken (`<details class="diep">`): formules met een gewone zin eronder, rekenmodellen, meetgegevens, uitzonderingen en vakliteratuur, tot universitair niveau.
De titel van een blok zegt wat erin staat. Eén knop bovenaan elk hoofdstuk klapt alles op de site open of dicht, en de browser onthoudt die keuze.

De rekenmodellen staan in `verdieping.js`, in de lijst `MODELLEN`. Een hoofdstuk plaatst er een met `<div class="model" data-model="naam">`. Ze worden pas getekend als het blok opengaat.
Formules zijn MathML en staan rechtstreeks in de hoofdstukken.

## Wat je zelf kunt proberen

| Deel | Labs |
|---|---|
| 1 · Geld en economie | een dag op de ruilmarkt, vraag en aanbod op de ijsjesmarkt, wat je € 100 later nog waard is, je eigen inflatie, zelf centrale bank zijn, de balans van een bank die geld schept, een gerucht dat een bank run wordt, een huis met geleend geld en een kettingreactie in de crisis |
| 2 · Aandelen en beleggen | lenen of aandelen verkopen, een orderboek waarin de koers ontstaat, duizend beleggingsjaren in één klik, rente-op-rente, 500 aandelen tegenover een indexfonds, wat kosten en paniekverkoop je kosten |
| 3 · Crypto en blockchain | een kasboek bij één bank tegenover een netwerk, een echte hashmachine (SHA-256), een ketting van blokken die je kunt vervalsen, zelf een nonce zoeken, een 51%-race, rode vlaggen van oplichting herkennen |
| 4 · Nederlandse praktijk | sparen of beleggen per tijdshorizon, je box 3-belasting uitrekenen, hoeveel werkenden één AOW'er dragen, annuïteit tegenover lineair aflossen |

Het slothoofdstuk zet alles op één kaart. Je koppelt er problemen aan hun oplossing en ziet hoe de hoofdstukken op elkaar ingrijpen. Een tijdlijn zet alle verhalen uit de geschiedenis op een rij.
Verder ontkracht het acht veelgehoorde mythes, zet het sparen, beleggen en crypto naast elkaar en zet het alle samenvattingen op een rij als spiekbriefje.
Je vindt er ook bronnen om verder te leren, een woordenlijst en een herhaaltoets waarin vragen die je eerder fout had vaker terugkomen.

Bedragen en regels over belasting, pensioen en hypotheek gelden **bij het schrijven (december 2026)**. Ze veranderen
regelmatig. Controleer actuele cijfers altijd bij de Belastingdienst, Rijksoverheid of je pensioenfonds.

Alle rekenmodellen draaien in de browser: er wordt niets naar een server gestuurd.
Hoe ver je bent, wordt alleen in je eigen browser bewaard.

Je kunt de site op je telefoon of computer installeren als app. Na één bezoek werkt hij ook zonder internet.

## Het beeld

De site ziet eruit als een reisaffiche: hemelsblauw en goud, grote kleurvlakken zonder omtrek. Elk onderwerp van
*Vanaf de basis* heeft een eigen stijl. De gedeelde basis staat in `stijl/` en is een kopie uit [x4b5/vanaf-de-basis](https://github.com/x4b5/vanaf-de-basis/tree/main/stijl).
Verander `plaat.css`, `helder.css` en `helder.js` daar, en zet daarna een nieuwe kopie hier neer.

Elk hoofdstuk heeft een opengewerkte tekening, zoals een bank met een kluis eronder of een slot met pinnen. Klik op een cijfer voor uitleg over dat onderdeel.
Bij elke plaat zit één schuif waarmee je het idee zelf bedient, met een opdracht erbij (`proef` in `scenes.js`).
De tekening op de startpagina verandert mee met wat je in het verhaal kiest. Lees je een hoofdstuk uit, dan kleurt de halte op de berg in het slothoofdstuk.
Met de pauzeknop zet je de beweging stil. Wie op het apparaat minder beweging heeft ingesteld, krijgt stilstaande beelden.
Elk lab kan op het hele scherm, met de opdracht ernaast. Het leerpad kun je op een breed scherm verbergen.

In de platen is goud altijd geld en rood wat misgaat. In een grafiek heeft elke soort een eigen kleur, en bij lijnen ook een eigen streep.
Dat regelt het blok «soorten» in `style.css`: `--a` is blauw, `--b` oranje, `--loss` rood en `--good` groen.

Een plaat aanpassen of toevoegen doe je in `scenes.js`, in een vlak van 640 bij 440. Bovenaan dat bestand staat hoe.
De plaat staat in de kop van het hoofdstuk, of op de plek van `<div class="plaatplek">` als die in het hoofdstuk voorkomt.
De momenten van de marktkraam staan in `kraam.js`, in de lijst `MOMENTEN`: per moment de tekst, de keuzes, de uitkomst en de tekening.

## Lokaal bekijken

Het is een statische site. Open `index.html` in een browser, of start een lokale server:

```bash
python3 -m http.server 8000
```

## Publiceren via GitHub Pages

Kies Settings → Pages → *Deploy from a branch* → `main` en map `/ (root)`. Door het bestand `.nojekyll` serveert
GitHub de bestanden ongewijzigd.

## Bestanden

| Bestand | Inhoud |
|---|---|
| `index.html` | Alle hoofdstukken, samengesteld uit `bron/` |
| `style.css` | Vormgeving, licht en donker thema, telefoon en print |
| `core.js` | Navigatie, voortgang en de uitleg bij vaktermen |
| `stijl/` | De gedeelde stijl: kleuren, letters, bladspiegel en genummerde labels |
| `toneel.js` | De platen op hun plek zetten: schuif, opdracht, uitleg bij de cijfers en meebewegen met het scrollen |
| `scenes.js` | De platen zelf, één per hoofdstuk |
| `quiz.js` | De vragen van de toets onder elk hoofdstuk en van de herhaaltoets: `q` vraag, `naar` de kop waar het antwoord staat, `a` drie antwoorden, `c` het goede, `why` de uitleg, `w` per fout antwoord waarom het niet klopt |
| `eindtoets.js`, `stijl/eindtoets.css` | Het onderdeel dat de toets toont, naar het voorbeeld van `stijl/eindtoets` in vanaf-de-basis |
| `kraam.js` | De route van marktkraam tot pensioen op de startpagina, met per moment een verdieping (`DIEP`) |
| `verdieping.js` | De knop voor alle verdieping en de twintig rekenmodellen in de uitklapblokken |
| `viz-geld.js`, `viz-beleggen.js`, `viz-crypto.js`, `viz-praktijk.js` | De labs van deel 1 tot en met 4 |
| `meester.js` | De simulatie over dertig jaar in het slothoofdstuk |
| `sw.js`, `manifest.webmanifest` | Offline gebruik en installeren als app |
| `foto/` | De foto's bij de verhalen uit de geschiedenis, van Wikimedia Commons. Maker en licentie staan in het onderschrift en moeten daar blijven staan |
| `favicon.svg`, `icon-*.png`, `og.png` | Pictogrammen en deelafbeelding |

## De tekst aanpassen

De hoofdstukken staan los in `bron/h01.html` tot en met `bron/h21.html`, de omlijsting in `bron/basis.html`.
De vaste diagrammen worden gemaakt door de scripts in `bron/gen/` en komen in `bron/diagram/` terecht. De tekeningen bij de voorbeelden (`vb-*.svg`) komen allemaal uit `bron/gen/gen_voorbeelden.py`.
Verander je een `.css`- of `.js`-bestand, verhoog dan het nummer achter `?v=` in `bron/basis.html`.
Na een wijziging bouw je `index.html` opnieuw:

```bash
python3 bron/bouw.py
```

## Datums bij de hoofdstukken

Boven elke titel staat wanneer het hoofdstuk gemaakt en gewijzigd is. `stijl/datum.js` leest dat uit `stijl/datums.json`. Vul de datums niet met de hand in:
na elke samenvoeging op `main` zoekt GitHub ze zelf op in de geschiedenis (`.github/workflows/datums.yml` draait `stijl/datums.py`). Alleen de tekst van het hoofdstuk zelf telt mee.
