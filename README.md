# Duel – drankspel

Mobile-first drankspel (PWA) voor op één gsm. Twee spelers duelleren met een opdrachtkaart, de rest gokt wie wint, de app toont wie moet drinken. Werkt offline en is installeerbaar op het beginscherm. De stand wordt in de browser bewaard: een refresh reset het spel niet.

## Lokaal draaien

Nodig: [Node.js](https://nodejs.org) (LTS).

```bash
npm install
npm run dev
```

Open http://localhost:5173. Om op je gsm te testen (zelfde wifi):

```bash
npm run dev -- --host
```

Vite toont dan een `Network:`-adres (bv. `http://192.168.1.20:5173`) dat je op je gsm opent.

Andere commando's:

| Commando | Wat |
| --- | --- |
| `npx vitest run` | logica-tests (duo-keuze, kaartstapel, Prebus-regels) |
| `npm run build` | productieversie in `dist/` |
| `npm run preview` | de productieversie lokaal bekijken (incl. offline/PWA) |

## Opdrachten en content aanpassen

- **Opdrachten**: `src/data/opdrachten.json`. Elke opdracht heeft `id`, `naam`, `uitleg`, `strafTekst`, `jury`, `actief`, `contentBron` (`"trivia"`, `"hitster"`, `"bekendePersonen"` of `null`) en `speciaal` (`"prebus"` of `null`).
- **Contentlijsten** in `src/data/content/`:
  - `trivia.json`: `[{ "vraag": "...", "antwoord": "..." }]` – het antwoord staat meteen onder de vraag.
  - `hitster.json`: `[{ "titel": "...", "artiest": "...", "jaar": 1999, "link": "https://open.spotify.com/track/...", "preview": "https://p.scdn.co/mp3-preview/..." }]`
    - `preview` is de 15–30 seconden lange mp3 die de app zelf afspeelt (titel en artiest blijven verborgen); `link` opent het volledige nummer in Spotify. Afspelen vraagt internet.
    - De 100 nummers komen uit de Spotify-playlist "Hitster Bingo - Netherlands". Het jaar is het jaar van de originele release.
  - `bekendePersonen.json`: `[{ "naam": "...", "geboortedatum": "12 maart 1990", "info": "beroep (hint)", "foto": "fotos/id.webp", "onthul": [0.3, 0.4, 0.6] }]`
    - `foto` staat in `public/fotos/` (staand 3:4). `onthul` = tot welke hoogte (0 = boven, 1 = onder) de foto zichtbaar is in stap 1 (haar), 2 (wenkbrauwen) en 3 (mond); stap 4 toont alles. Zonder `onthul` gebruikt de app `[0.3, 0.42, 0.62]`.
    - De foto's komen van Wikimedia Commons; makers en licenties staan in `fotoBronnen.json` en in de app onder Instellingen → Fotobronnen.

Je kan die bestanden rechtstreeks op GitHub aanpassen (potlood-icoon → *Commit changes*); de site wordt dan automatisch opnieuw gebouwd.

## Online zetten via GitHub Pages

De workflow in `.github/workflows/deploy.yml` bouwt en publiceert de app bij elke push naar `main`.

1. Maak een **publieke** repo op GitHub (bv. `drankspel`) en push deze map ernaar.
2. Ga in de repo naar **Settings → Pages** en zet *Source* op **GitHub Actions**.
3. Na ongeveer een minuut staat de app op `https://<jouw-gebruikersnaam>.github.io/drankspel/` (de link staat ook bij de workflow-run onder **Actions**).

Elke wijziging die je pusht staat ~1 minuut later online. Een geïnstalleerde app haalt de nieuwe versie op de volgende keer dat je ze opent.

### Installeren op de gsm

- **iPhone (Safari)**: deel-knop → *Zet op beginscherm*.
- **Android (Chrome)**: menu ⋮ → *App installeren* / *Toevoegen aan startscherm*.

### Alternatief: Netlify of Vercel

Beide kunnen dezelfde GitHub-repo koppelen: build-commando `npm run build`, publicatiemap `dist`. Daar is `BASE_PATH` niet nodig.
