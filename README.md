# awesome-salesforce

Wspólne zasoby zespołu dla GitHub Copilot w projekcie Salesforce: skills, agenci, hooki i instrukcje.
Repo działa jak **marketplace pluginów Copilota**.

> **To repo jest publiczne.** Nie dodawaj tu poufnych informacji, w tym wewnętrznych zasad biznesowych
> i szczegółów orga. Usunięty plik nadal zostaje w historii gita.

Lista wszystkich zasobów: [docs/CATALOG.md](docs/CATALOG.md) (generowana automatycznie).

## Struktura

| Ścieżka | Zawartość |
| --- | --- |
| `plugins/<plugin>/` | Paczka do zainstalowania. Tu leżą źródła skills, agentów i hooków |
| `instructions/` | Instrukcje `*.instructions.md`, kopiowane do repo SFDX |
| `templates/` | Szablony nowych zasobów |
| `docs/CATALOG.md` | Katalog zasobów, generowany |
| `.github/plugin/marketplace.json` | Lista pluginów, generowana |
| `scripts/`, `tests/` | Walidacja, generator i testy, bez zależności npm |

Układ pluginu (format [Agent Plugins 1.0](https://agent-plugins.org/plugin-authors)):

```text
plugins/sf-apex/
├── plugin.json
├── README.md
├── skills/<skill>/SKILL.md
└── com.github.copilot/
    ├── agents/<agent>.agent.md
    └── hooks/hooks.json
```

Każdy zasób leży w jednym pluginie. Plugin nie może odwoływać się do plików spoza swojego katalogu,
dlatego nie ma wspólnych folderów `skills/` i `agents/` w katalogu głównym, inaczej niż w awesome-copilot.

### Research i wiedza domenowa

| Element | Rola |
| --- | --- |
| Agent `researcher` w `sf-research` | **Kto:** rola, narzędzia, ograniczenia i generowany spis domen |
| Skill `record-research` w `sf-research` | **Jak:** kroki researchu i format raportu |
| Skille `domain-*` w `sf-domain` | **Co:** obiekty, pola, statusy, zasady i wyjątki |

Plugin `sf-domain` powstanie z pierwszą domeną, zgodnie z
[instrukcją](CONTRIBUTING.md#wiedza-domenowa).

## Instalacja

Repo jest publiczne, więc nie trzeba nadawać do niego dostępu.

### Copilot CLI

```bash
copilot plugin marketplace add Vescik/awesome-salesforce
```

```bash
copilot plugin install sf-apex@awesome-salesforce
```

Aktualizacja:

```bash
copilot plugin marketplace update awesome-salesforce
```

```bash
copilot plugin update --all
```

### VS Code

Włącz `chat.plugins.enabled`, a potem dodaj marketplace w ustawieniach użytkownika
(`chat.plugins.marketplaces` jest oznaczone jako eksperymentalne):

```json
{
  "chat.plugins.marketplaces": ["Vescik/awesome-salesforce"]
}
```

### Dla całego projektu

W repo SFDX dodaj `.github/copilot/settings.json`. Klucz marketplace musi być taki sam jak `name`
w `marketplace.json`:

```json
{
  "extraKnownMarketplaces": {
    "awesome-salesforce": {
      "source": { "source": "github", "repo": "Vescik/awesome-salesforce" }
    }
  },
  "enabledPlugins": {
    "sf-apex@awesome-salesforce": true,
    "sf-lwc@awesome-salesforce": true,
    "sf-research@awesome-salesforce": true
  }
}
```

`sf-guardrails` dodaj dopiero po teście opisanym w [jego README](plugins/sf-guardrails/README.md).

### Instrukcje

Instrukcje nie są częścią pluginów. Skopiuj potrzebne pliki z `instructions/` do `.github/instructions/`
w repo SFDX i zacommituj je razem z kodem.

## Dodawanie zasobów

Zobacz [CONTRIBUTING.md](CONTRIBUTING.md). Przed PR uruchom:

```bash
npm run build
```

```bash
npm run check
```
