# Vlog IT

Aplicatia web realizata pentru proba departamentului de IT, plecand de la design-ul din Figma. Este o platforma
de vloguri pentru departament unde utilizatorii isi pot face cont, pot urmari clipurile postate si pot incarca
propriile vloguri.

## Ce poti face in aplicatie
- **Cont de utilizator:** Login si Register conectate la baza de date.
- **Pagina de vloguri:** Vizualizarea clipurilor, cautare dupa nume, filtrare dupa tag-uri si sectiunea cu cele
  mai apreciate vloguri (*Most Liked*).
- **Player video:** Poti deschide si urmari atat link-uri de YouTube si videoclipuri incarcate direct de pe
  calculator.
- **Profil & Postare:** Din pagina de profil iti poti vedea si administra postarile sau poti adauga un vlog nou
  (cu titlu, descriere, tag-uri si fisier video sau link).
- **Interactiuni:** Like-uri si vizualizari care se salveaza in baza de date, plus adaptare pentru ecran de
  telefon.

## Tehnologii folosite
- **Frontend:** React, Vite, CSS
- **Backend:** Node.js, Express, MongoDB

## Cum se porneste local

1. **Backend** (in folderul `backend`, cu un fisier `.env` configurat pentru baza de date):
   ```bash
   cd backend
   npm install
   npm run ViataDeCaine
   ```

2. **Frontend** (intr-un al doilea terminal):
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Despre parcursul meu si cum a fost experienta

Cand am inceput proba asta am plecat de la zero. Nu mai lucrasem cu frontend, backend sau GitHub si habar n-aveam
cum se leaga un site cap-coada. Am luat-o treptat, de la cum pui un buton in pagina si asezi elementele dupa
Figma, pana la cum salvezi progresul prin commit-uri si cum trimiti datele in baza de date. M-am mai ajutat pe
parcurs si de AI cand ma blocam in erori sau nu stiam de unde sa apuc o chestie noua, dar am incercat sa
inteleg fiecare pas pe care il fac. M-am lovit de destule chestii care nu mergeau din prima: ba nu se incadra fundalul de la pagina de home, ba
dadea eroare cand incercam sa urc un clip mai mare de pe laptop, ba modificam ceva la vlogurile demo si pe
site tot varianta veche ramanea. Pana la urma le-am luat pe rand si le-am dat de cap. Nu e un proiect perfect, dar per total mi s-a parut o 
experienta super misto. E tare sa vezi cum pleci de la niste ecrane goale si ajungi sa ai un site functional pe care poti sa-ti faci cont, sa urci 
un video si sa dai like.

