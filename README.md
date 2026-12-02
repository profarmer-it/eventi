# Eventi Pro Farmer · eventi.profarmer.it

Le pagine di iscrizione agli eventi di Pro Farmer. Dal 5/11/2026, prima erano
su riposa.profarmer.it, che però è l'app di piùLact e con gli eventi non c'entra.

- Repository `profarmer-it/eventi`, pubblicato con GitHub Pages dal ramo `main`
  (record CNAME `eventi` → `profarmer-it.github.io` su SiteGround).
- Una cartella per evento (`mammella/`, …), la home `index.html` li elenca.
- `assets/`: icone Pro Farmer, logo bianco, font Inter. Le pagine li prendono
  da `../assets/`.
- Anteprima sul Mac: configurazione `eventi` in `~/Claude/.claude/launch.json`,
  http://localhost:8780.
- **Prima di pubblicare: anteprima e via di Giulio.**

## Le iscrizioni

Non stanno qui: le pagine chiamano la funzione Supabase `iscrizione-evento`
(progetto «riposa», sorgente in
`piùLact/Riposa interno/integrazioni/supabase/functions/iscrizione-evento/`).
Tabelle `eventi` ed `eventi_iscrizioni` (`53-eventi-iscrizioni.sql`, permessi
stretti in `88`).

## Il cruscotto degli iscritti: `/gestione/` (dal 19/11/2026)

`eventi.profarmer.it/gestione/` (prima era un riquadro nel Cruscotto di Riposa
Pro, tolto il 19/11). Si entra con l'account di Pro Farmer di Riposa Pro
(e-mail e password, anti-robot Cloudflare: `eventi.profarmer.it` è nel
widget «Easy e Riposa Pro» dal 20/11/2026; dal browser interno dell'app Claude il
controllo non passa). Il database dà i dati solo agli interni (`sono_interno()`).
Per evento: persone attese sui posti (dal 2/12/2026: ogni iscrizione vale 1 + «altri dell'azienda»; le iscrizioni della stessa azienda si raggruppano per non contare due volte chi si è iscritto col suo nome e ha anche scritto «+1»), iscrizioni, lista d'attesa, pranzo (con le allergie),
visita, altri dell'azienda, presenti, ruoli; elenco con ricerca, filtri e
ordine; «Segna presente» il giorno dell'evento (per gli attestati); Excel
(CSV con «;», i testi che iniziano con = + - @ hanno una tabulazione davanti).
`#codice` nell'indirizzo apre quell'evento. File: `gestione/` più
`assets/antirobot.js` e `assets/vendor/supabase-2.45.4.js` (uguali a Riposa).
CSP stretta: script solo dal sito e da Cloudflare, connessioni solo a Supabase.
Banco di prova con iscritti inventati: `Eventi/collaudo-gestione/` (in
`profarmer-cloud`), anteprima `eventi-gestione` su http://localhost:8781/collaudo-gestione/
(`?accesso`, `?vuoto`, `?errore`; password di prova «prova»). Le e-mail partono da
`Pro Farmer Eventi <eventi@profarmer.it>`, le risposte vanno a info@profarmer.it.

## Un evento nuovo, passo per passo

1. **Materiali** in `Eventi/<Nome evento AAAA-MM-GG>/` (cartella in
   `profarmer-cloud`): copiare `genera.py`, `evento.css`, `locandina_A4.html`,
   `carosello.html`, `storie.html`, `video_storia.html`, `copertina.html`,
   `prepara_fondi.py`, `audio.py` dalla mattinata del 4/12 e cambiare testi,
   foto e colori. `python3 genera.py` fa PDF e PNG, `python3 genera.py video`
   anche il video.
2. **Pagina:** copiare `mammella/` in una cartella nuova con un nome breve
   (`/serata/`, `/vitelli/`…), cambiare testi, foto, `og:` e `canonical`, e la
   costante `EVENTO` nello script con il codice nuovo. Aggiungere il riquadro
   nella home `index.html`.
3. **Database:** una riga in `eventi`
   (`codice`, `titolo`, `quando`, `posti`, `chiude_il`), per esempio
   `vitelli-2027-02-10`. Il codice inizia col nome della cartella: il cruscotto
   ne ricava il link alla pagina di iscrizione. Se servono domande diverse (pranzo, visita…), vanno
   viste nella funzione e nella tabella.
4. **Funzione:** aggiungere i testi dell'evento nella costante `EVENTI`
   (titolo, data, luogo, mappa, calendario, tag ActiveCampaign) e ripubblicarla
   (`verify_jwt: false`), dopo aver confrontato la copia locale con quella online.
5. **QR** della locandina verso `https://eventi.profarmer.it/<cartella>/`
   (rileggerlo dopo averlo generato).
6. Anteprima, via di Giulio, push su `main`.
7. A evento finito: togliere il riquadro dalla home (la pagina può restare con
   «iscrizioni chiuse»: lo fa da sola dopo `chiude_il`).

## Eventi con un modulo Google (dal 20/11/2026)

Se un evento raccoglie le conferme con un modulo Google (la serata del 2/12 con
Embryovet: il link gira negli inviti), gli iscritti si vedono lo stesso nel
cruscotto: l'evento ha una riga in `eventi` con `origine = 'modulo Google'`,
`pagina` = il link del modulo, `pasto` (`pranzo`, `cena` o `nessuno`) e
`con_visita`; le risposte del foglio si importano con
`eventi_importa_modulo('<codice>', '<righe in JSON>')` (file `90`), che si
rilancia senza doppioni. Per la serata del 2/12: foglio «Iscritti Serata Mammella
2 dic 2026 - Embryovet» su Drive (profarmer.it@gmail.com), Claude lo legge col
connettore Google Drive e importa ogni mattina verso le 7:40 (attività pianificata
«Eventi · aggiorna iscritti del 2/12» sul Mac, con l'app Claude aperta) o quando
Giulio dice «aggiorna il 2/12». Il
cruscotto dice quando è stato l'ultimo import.

## Quiz dal vivo: `/quiz/` (dal 30/11/2026)

Domande proiettate con il QR, il pubblico risponde dal telefono, lo schermo mostra
le risposte che arrivano. `quiz/?d=<id>` è la pagina del telefono, `quiz/schermo/?d=<id>`
quella del proiettore (spazio = risposta giusta, ← → = domanda prima/dopo, F = schermo
intero), `quiz/schermo/qr/<id>.png` i QR (si rifanno con python `qrcode` e si
rileggono). Dati: tabelle `quiz_domande` e `quiz_voti` (`93-quiz-dal-vivo.sql`),
funzione Supabase `quiz` (sorgente in
`piùLact/Riposa interno/integrazioni/supabase/functions/quiz/`), voti anonimi (un
codice a caso del telefono). Ogni domanda ha la sua finestra (`aperta_dal`,
`chiusa_dal`); le copie `prova-…` sono sempre aperte per provare. Primo uso: la serata
del 2/12 con Embryovet (`pf-2dic-1…6`, presentazione in
`Eventi/Serata Mammella Embryovet 2026-12-02/presentazione/`).
