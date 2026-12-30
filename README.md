# PC Deals NL – website

De website van [PC Deals NL](https://t.me/pcdealnl): de beste gaming- en pc-deals,
automatisch gecheckt. Live op **https://manreykid.github.io/pc-deals-nl/**.

- Statische site (HTML, CSS, JavaScript), zonder build-stap, gehost op **GitHub Pages**.
- De deals staan in [`data/deals.json`](data/deals.json). Dat bestand wordt automatisch
  bijgewerkt door de (privé) dealbot zodra er nieuwe deals zijn; pas het niet met de hand aan.
- Geen cookies, geen tracking. Zie [`privacy.html`](privacy.html).

| Bestand | Wat het is |
|---|---|
| `index.html` | Startpagina met de live deals |
| `privacy.html` | Privacyverklaring |
| `assets/app.js` | Laadt `data/deals.json` en toont de deals |
| `assets/style.css` | Huisstijl (oranje `#F04E00`, donker `#15171C`) |
| `assets/brand/` | Originele logobestanden |

## Lokaal bekijken

```bash
python3 -m http.server 8000
```

Open daarna http://localhost:8000.
