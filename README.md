# AZYL – Bezpieczna przestrzeń i osobisty kompas dnia (PWA)

Kompletna, działająca w **100% offline** aplikacja webowa typu **Progressive Web App (PWA)** w języku polskim, zaprojektowana pod kątem potrzeb sensorycznych i wykonawczych osoby z **ADHD** w procesie:
- kontrolowanej, powolnej redukcji alkoholu (21-dniowy protokół),
- stabilizacji glukozy i diety bez paraliżu decyzyjnego (system „Żabka 2.0”),
- doraźnej regulacji układu nerwowego (3-krokowy protokół SOS z trenerem oddechu `4 s wdech – 6 s wydech`).

---

## Szybkie uruchomienie lokalne

Aplikacja nie wymaga żadnych zewnętrznych bibliotek, bundlerów ani połączenia z internetem.

### Opcja 1: Jednym poleceniem przez wbudowany serwer Node.js (zalecane dla PWA i Service Workera)
W katalogu projektu uruchom:
```bash
node server.js
```
Następnie otwórz w przeglądarce: **`http://localhost:8080`**.

*(Alternatywnie możesz użyć dowolnego serwera plików statycznych, np. `npx serve .` lub rozszerzenia Live Server).*

### Opcja 2: Instalacja na ekranie głównym Androida („Dodaj do ekranu głównego”)
1. Wdróż folder `azyl` na dowolny darmowy hosting statyczny z HTTPS (np. Cloudflare Pages, Netlify Drop, GitHub Pages, Vercel) lub przekieruj port lokalny przez USB (`adb reverse tcp:8080 tcp:8080` i otwórz `http://localhost:8080` w Chrome na Androidzie).
2. Kliknij przycisk **„Zainstaluj”** w górnym pasku aplikacji lub wybierz z menu Chrome **„Dodaj do ekranu głównego / Zainstaluj aplikację”**.
3. Po zainstalowaniu aplikacja uruchamia się w pełnym trybie pełnoekranowym (`standalone`), działa bez internetu, a przytrzymanie ikony **AZYL** na ekranie Androida udostępnia szybkie skróty do **Trybu SOS** i widoku **Jedzenie**.

---

## Struktura projektu
- `index.html` – semantyczny interfejs aplikacji (4 główne widoki + ustawienia).
- `styles.css` – wyciszający Dark Mode (`#0F172A`, `#1E293B`, `#10B981`, `#F59E0B`, oraz `#EF4444` zarezerwowany wyłącznie dla trybu SOS), przyciski `>= 48px`, obsługa `safe-area-inset`.
- `app.js` – logika protokołu 21 dni, licznika porcji na żywo, 3 Kotwic Dnia (automatyczny reset o północy), trenera oddechu 4–6 s, generatora posiłków, listy zakupów oraz eksportu/importu/resetu `localStorage`.
- `manifest.json` – manifest instalacji WebAPK / PWA ze skrótami Androida.
- `sw.js` – Service Worker zapewniający pełne działanie offline.
- `icons/` – dyskretne ikony wektorowe (SVG) i rastrowe (PNG 192×192, 512×512, maskable).
- `server.js` – lekki, opcjonalny serwer lokalny oparty wyłącznie na standardowych modułach Node.js.
