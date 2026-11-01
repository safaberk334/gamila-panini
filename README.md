# Gamila Ristorante — Lecco

Sito ufficiale di **Gamila Ristorante** (Piatti · Burger · Pollo, 100% Halal), Piazza XX Settembre 37, Lecco.

![Gamila Ristorante](screenshot.png)

**Live:** [gamilapanini.it](https://gamilapanini.it) · **Menù (QR dei tavoli):** [gamilapanini.it/menu/](https://gamilapanini.it/menu/)

## Contenuto

- `index.html`: home (hero, chi siamo, piatti in evidenza, promo, prenotazione, dove siamo)
- `menu/`: menù completo con bevande e allergeni (pagina aperta dal QR)
- `privacy/`, `grazie/`, `404.html`
- `assets/`: `css/site.css`, `js/site.js`, `icons.svg`, font self-hosted (GDPR)
- `img/`: `brand/`, `food/` (WebP sm/lg), `lecco/`
- `_headers`: cache e header di sicurezza

## Note tecniche

- HTML/CSS/JS statico, nessun framework, hosting Netlify.
- Prenotazioni: Netlify Forms (`prenotazione`) con notifica email e messaggio WhatsApp precompilato.
- Google Analytics solo dopo consenso; Google Maps si carica al clic.
- Menù, prezzi e blocchi comuni (header/footer) sono generati da un file dati con uno script di build esterno a questo repository: non modificare a mano i blocchi `<!-- @nome -->`.

## Pubblicazione

```
netlify deploy --dir . --site <SITE_ID> --alias anteprima   # anteprima
netlify deploy --dir . --site <SITE_ID> --prod              # produzione
```
