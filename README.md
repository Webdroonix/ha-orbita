<p align="center"><img src="images/icon.png" width="128" alt="Orbita"></p>

<h1 align="center">Orbita – Twój dom jako układ planetarny</h1>

<p align="center">
  <a href="https://github.com/hacs/integration"><img src="https://img.shields.io/badge/HACS-Custom-41BDF5.svg" alt="HACS"></a>
  <a href="https://github.com/Webdroonix/ha-orbita/releases"><img src="https://img.shields.io/github/v/release/Webdroonix/ha-orbita" alt="Wydanie"></a>
  <a href="https://github.com/Webdroonix/ha-orbita/actions/workflows/validate.yml"><img src="https://github.com/Webdroonix/ha-orbita/actions/workflows/validate.yml/badge.svg" alt="Walidacja"></a>
</p>

<p align="center">
  <a href="https://my.home-assistant.io/redirect/hacs_repository/?owner=Webdroonix&repository=ha-orbita&category=plugin"><img src="https://my.home-assistant.io/badges/hacs_repository.svg" alt="Otwórz w HACS"></a>
</p>

<p align="center"><img src="images/orbita-card.png" alt="Karta Orbita" width="760"></p>

Karta do Home Assistant, która pokazuje dom jako **planetę**:

- 🌍 **Planeta = dom**: pogoda, temperatura i ile świateł się świeci.
- 🌙 **Księżyce = domownicy**: kto jest w domu, krąży blisko, a kto wyszedł, odlatuje na daleką orbitę. Kliknij, żeby zobaczyć szczegóły.
- 🛰️ **Satelity = światła**: świecą kolorem żarówki. Kliknij, żeby włączyć albo wyłączyć.
- 📡 **Statki**: stream na żywo i serwer gry (np. Minecraft) z liczbą graczy.
- 🌕 **Faza księżyca** i **przycisk sceny** na planecie (np. „Tryb Kosmos”).
- 📱 Na telefonie układ sam przechodzi w pion. Szanuje ustawienie „ogranicz ruch”.

W zestawie jest też ciemny, kosmiczny **motyw Orbita** z tapetą.

## Instalacja

### HACS (polecane)

1. Kliknij przycisk **Otwórz w HACS** powyżej albo dodaj `https://github.com/Webdroonix/ha-orbita` jako własne repozytorium w kategorii **Dashboard**.
2. Pobierz **Orbita – układ domu** i odśwież przeglądarkę.

### Ręcznie

Skopiuj `orbita-card.js` do `config/www/` i dodaj zasób `/local/orbita-card.js` (typ: *moduł JavaScript*).

## Konfiguracja

Najprościej działa bez żadnych opcji: karta sama bierze wszystkich domowników i do 12 świateł.

```yaml
type: custom:orbita-card
```

Pełny przykład:

```yaml
type: custom:orbita-card
people: [person.ania, person.kuba]
lights: [light.salon, light.kuchnia, light.pokoj]
weather: weather.dom
temperature: sensor.temperatura_na_zewnatrz
moon: sensor.faza_ksiezyca
stream: binary_sensor.stream_na_zywo
mc_online: binary_sensor.serwer_mc_online
mc_players: sensor.serwer_mc_gracze
tryb: script.tryb_kosmos
tryb_stan: input_boolean.tryb_kosmos
```

| Opcja | Domyślnie | Opis |
|---|---|---|
| `people` | wszyscy `person.*` | Domownicy, czyli księżyce. |
| `lights` | pierwsze 12 `light.*` | Światła, czyli satelity. |
| `weather` | – | Encja pogody (ikona na planecie). |
| `temperature` | – | Czujnik temperatury. |
| `moon` | – | Czujnik integracji **Moon** (faza księżyca). |
| `stream` / `stream_nazwa` | – / `stream` | Czujnik „na żywo” i podpis statku. |
| `mc_online` / `mc_players` / `mc_nazwa` | – / – / `Serwer MC` | Serwer gry (np. integracja **Minecraft Server**). |
| `tryb` | – | Skrypt, scena albo automatyzacja pod przyciskiem na planecie. |
| `tryb_stan` / `tryb_nazwa` | – / `Kosmos` | Encja, która pokazuje, że tryb jest włączony, i podpis przycisku. |
| `height` | `620` | Wysokość karty na komputerze. |
| `jezyk` | język HA | `pl` albo `en`. |

## Motyw Orbita

1. Skopiuj [`themes/orbita.yaml`](themes/orbita.yaml) do `config/themes/`. Jeśli nie masz jeszcze motywów, dodaj w `configuration.yaml`:
   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```
2. Uruchom akcję `frontend.reload_themes` i wybierz **Orbita** w swoim profilu.

Tapeta ładuje się sama z tego repozytorium. Migające gwiazdy i szklane karty wymagają [card-mod](https://github.com/thomasloven/lovelace-card-mod); bez niego motyw też działa, tylko bez efektów.

---

### English

A Lovelace card that shows your home as a planet: people are moons (near orbit at home, far orbit when away), lights are satellites (click to toggle), plus ships for a live stream and a game server, the moon phase and a scene button. Works with zero config. Includes a dark space theme. Install via HACS (custom repository, category *Dashboard*) and add `type: custom:orbita-card`.

---

Twórca: [Webdroonix](https://webdroonix.github.io/o-mnie/) · Licencja: MIT
