# AZYL – Bezpieczna przestrzeń, kompas dnia i wirtualny przyjaciel „Mori” (PWA)

Kompletna, działająca w **100% offline** aplikacja webowa typu **Progressive Web App (PWA)** w języku polskim, zaprojektowana pod kątem potrzeb sensorycznych i wykonawczych osoby z **ADHD**:
- **Wirtualny przyjaciel „Mori” (Duszek Mchu i Światła)** – żywy, interaktywny towarzysz inspirowany estetyką Studio Ghibli (60 FPS Canvas + fizyka sprężystości + kojący szum brązowy nocnego lasu WebAudio), którego można **jednym kliknięciem wyciągnąć na pulpit Windows w okienku „Zawsze na wierzchu”**,
- **21-dniowy protokół bezpiecznej, powolnej redukcji alkoholu** z licznikiem na żywo i 3 Kotwicami Dnia (automatyczny reset o północy),
- **System „Żabka 2.0”** – stabilizacja glukozy i diety w 5 minut bez paraliżu decyzyjnego + interaktywna lista zakupów,
- **3-krokowy protokół SOS** z trenerem oddechu `4 s wdech – 6 s wydech` oraz sekcją bezpieczeństwa medycznego („Czerwone flagi”).

---

## Jak wyciągnąć pupila „Mori” na pulpit Windows

Masz do dyspozycji **3 wygodne sposoby**:

1. **Jednym kliknięciem prosto z aplikacji („Zawsze na wierzchu”)**
   Otwórz [https://wvytz.github.io/azyl/](https://wvytz.github.io/azyl/) w Chrome lub Edge i kliknij zielony przycisk **„Wyciągnij na pulpit”** na karcie Mori. Duszek wyskoczy do pływającego okienka **Always-On-Top** (Document Picture-in-Picture), które unosi się nad wszystkimi programami nawet po zminimalizowaniu przeglądarki. Włącz w nim przycisk **„Zen”**, aby ukryć interfejs i zostawić na ekranie samą żywą, oddychającą polanę.
2. **Bezramkowy widżet pulpitowy (`Wyciagnij-Mori-Na-Pulpit.bat`)**
   Kliknij dwukrotnie plik `Wyciagnij-Mori-Na-Pulpit.bat` (lub uruchom `powershell -ExecutionPolicy Bypass -File .\Instaluj-Na-Pulpicie-Windows.ps1`, aby dodać skrót na Pulpit Windows i opcjonalnie ustawić tapetę HD).
3. **Artystyczne tapety HD (16:9 na pulpit i 9:16 na telefon)**
   Gotowe ilustracje znajdują się w katalogu `assets/` (`tapeta-pulpit-mori.jpg` oraz `tapeta-telefon-mori.jpg`) oraz bezpośrednio w rozwijanej sekcji galerii na karcie Mori w aplikacji.

---

## Szybkie uruchomienie lokalne

```bash
node server.js
```
Otwórz w przeglądarce:
- Główna aplikacja: **`http://localhost:8080`**
- Samodzielny widżet pupila: **`http://localhost:8080/companion.html`**

---

## Struktura projektu
- `index.html` – główna aplikacja PWA (polana Mori + 4 widoki główne + ustawienia).
- `companion.html` – samodzielny, lekki widżet pulpitowy z trybem Zen, wspólnym oddechem 4–6 s, szumem lasu i dwukierunkową synchronizacją `BroadcastChannel` + `localStorage`.
- `companion-engine.js` – proceduralny silnik 60 FPS Duszka Mchu i Światła (fizyka sprężysta ciała i listka, 3 Świetliki Kotwic, reakcje na głaskanie i wodę, synteza WebAudio szumu nocnego lasu i mruczenia).
- `styles.css` – wyciszający Dark Mode (`#0F172A`, `#1E293B`, `#10B981`, `#F59E0B`, oraz `#EF4444` wyłącznie dla trybu SOS).
- `app.js` – logika protokołu 21 dni, licznika porcji, Kotwic Dnia, SOS, posiłków oraz integracji Document Picture-in-Picture.
- `assets/` – ręcznie malowane tapety HD w stylu Ghibli (`tapeta-pulpit-mori.jpg` 16:9 oraz `tapeta-telefon-mori.jpg` 9:16).
- `Wyciagnij-Mori-Na-Pulpit.bat` & `Instaluj-Na-Pulpicie-Windows.ps1` – narzędzia skrótu i tapety dla pulpitu Windows.
- `manifest.json` & `sw.js` – manifest instalacji PWA ze skrótem do Mori oraz pełny cache offline (`azyl-offline-v2`).
