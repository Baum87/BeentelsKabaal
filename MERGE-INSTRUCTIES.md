# Merge-instructies: feature/cloudinary-sneeuw → main

Doel: de wijzigingen live zetten met **één** push, dus **één** Netlify-deploy.

> Alleen uitvoeren als de branch `feature/cloudinary-sneeuw` klaar is en je alles lokaal hebt bekeken.
> **Dit bestand staat tijdelijk in de branch** (om het op een andere pc te kunnen lezen). Verwijder het
> vóór de merge, zodat het niet op `main` terechtkomt (zie stap 0b).

## Op een andere pc beginnen
```
git clone https://github.com/Baum87/BeentelsKabaal.git     (alleen de eerste keer)
cd BeentelsKabaal
git fetch
git checkout feature/cloudinary-sneeuw
git pull
```
Lokaal bekijken: start een server in de projectmap (bijv. `python -m http.server 8080`) en open
`http://127.0.0.1:8080/index.html`. (`file://` werkt niet, want de site laadt JSON via `fetch()`.)

Wijzig je daar nog iets? Commit en push dan met **`[skip ci]`** in het bericht, zodat Netlify niet bouwt:
```
git add .
git commit -m "Omschrijving [skip ci]"
git push
```

## Wat zit er in de branch
- Cloudinary-optimalisatie (`cloudinary.js`): foto's gaan van ~5 MB naar ~100 KB
- Sneeuw (`snow.js`) met schakelaar in het CMS (Instellingen > Sneeuw: Automatisch / Altijd aan / Uit)
- Agenda-aanpassingen (sorteren, titel, jaarknoppen), zodra die in de branch gecommit zijn

## Stap 0: controleer de stand
Open een terminal in de projectmap (`BeentelsKabaal`).

```
git status
git branch --show-current
git log --oneline -5
```
- `git status` moet **"nothing to commit, working tree clean"** tonen. Is dat niet zo, commit eerst (`git add .` en `git commit -m "..."`), of laat het weg als het hoort bij dit bestand.
- `git branch --show-current` moet `feature/cloudinary-sneeuw` tonen.

## Stap 0b: dit bestand uit de branch halen
```
git rm MERGE-INSTRUCTIES.md
git commit -m "Opruimen merge-instructies [skip ci]"
```

## Stap 1: de branch naar GitHub (alleen als er nog lokale commits zijn)
```
git push -u origin feature/cloudinary-sneeuw
```
**Let op:** `netlify.toml` zet bij branch deploys alleen het buildcommando op `echo 'skip'`. Dat schakelt de
deploy niet uit. Of Netlify branches bouwt, staat in het Netlify-dashboard
(Site configuration > Build & deploy > Branches and deploy contexts). Zet de **laatste** commit van een push
daarom op `[skip ci]`, tenzij je in het dashboard hebt gezien dat Branch deploys op *None* staat.

## Stap 2: eerst `main` bijwerken (het CMS kan commits gezet hebben)
```
git checkout main
git pull
```
Dit haalt wijzigingen op die de beheerder via het CMS heeft gedaan (agenda, evenementen, enzovoort).

## Stap 3: samenvoegen
```
git merge feature/cloudinary-sneeuw
```
- Meestal gaat dit zonder meldingen.
- **Bij een conflict** (meestal in `content/*.json` of `admin/config.yml`): open het genoemde bestand, kies of combineer de juiste regels (zoek op `<<<<<<<`), en doe dan:
  ```
  git add .
  git commit
  ```
- **Wil je afbreken?** `git merge --abort`

## Stap 4: live zetten (de enige deploy)
```
git push
```
Netlify deployt daarna automatisch, na ongeveer 1–2 minuten.

## Stap 5: controleren op de live site
- [ ] Hoofdpagina laadt, sneeuw zichtbaar (in december automatisch)
- [ ] ❄-knopje linksonder werkt
- [ ] Een fotoalbum opent en de lightbox werkt
- [ ] Foto's laden snel (F12 > Netwerk > Img: een paar honderd KB)
- [ ] `/admin`: inloggen werkt, en onder **Instellingen** staat "Sneeuw op de website"
- [ ] Agenda toont de juiste volgorde en titel

## Terugdraaien als iets misgaat
Een merge ongedaan maken, zonder geschiedenis te herschrijven:
```
git revert -m 1 HEAD
git push
```
(Dat kost wel een tweede deploy. Controleer dus liever eerst alles lokaal.)

## Opruimen (optioneel, achteraf)
```
git branch -d feature/cloudinary-sneeuw
git push origin --delete feature/cloudinary-sneeuw
```

## Let op: Netlify-deploys
- Gebruik **`[skip ci]`** in een commitbericht als een wijziging geen deploy nodig heeft.
- Bundel wijzigingen: liever één push dan vijf losse.
- Het CMS zelf doet bij elke "Publiceren" ook een commit en dus een deploy.
