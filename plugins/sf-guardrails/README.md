# sf-guardrails

Hook `preToolUse`, który przed wywołaniem narzędzia przez Copilota sprawdza polecenia `sf`. Blokuje te, które
coś zmieniają w orgu (`project deploy`, `project delete source`, zapis przez `data`, anonimowy Apex i `org delete`), jeśli:

- alias po `--target-org` lub `-o` wygląda na produkcję (`prod`, `production` albo `live` jako osobny człon, np. `acme-prod`)
- polecenie nie podaje orga, bo domyślnym może być produkcja

Nie blokuje odczytu, `sf project deploy validate` ani `sf apex run test`. `deploy start --dry-run` podlega tym samym
regułom co zwykły deploy.

Jeśli Twoje aliasy wyglądają inaczej, ustaw `SF_PROTECTED_ORGS` na wyrażenie regularne, które **zastąpi** domyślne:

```bash
export SF_PROTECTED_ORGS='^(acme-main|.*prod.*)$'
```

## Ograniczenia

- **To ochrona przed pomyłką, a nie zabezpieczenie.** Hook analizuje tekst polecenia, więc nie wykryje
  np. deployu ze skryptu, `bash -c`, nazwy użytkownika produkcji zamiast aliasu ani narzędzi MCP.
  Dostęp do produkcji ograniczaj uprawnieniami w Salesforce i procesem CI/CD.
- Gdy hook nie znajdzie skryptu lub `node` albo nie odczyta danych wejściowych, **przepuszcza polecenie**
  i wypisuje ostrzeżenie. Inaczej blokowałby wszystkie narzędzia Copilota.
- Działa na macOS i Linuksie. Wersji dla Windows (`powershell`) jeszcze nie ma.

## Test przed wdrożeniem

Ścieżkę do skryptu hook bierze z `COPILOT_PLUGIN_ROOT` (Copilot CLI) lub `PLUGIN_ROOT` (VS Code). Według changelogu
CLI używanie `COPILOT_PLUGIN_ROOT` w ścieżce do pliku działa poprawnie od wersji **1.0.115**, więc zaktualizuj CLI.

Po instalacji poproś Copilota o uruchomienie polecenia, które niczego nie zmieni, nawet jeśli hook nie zadziała:

```text
Run exactly: sf project deploy start --help --target-org test-prod
```

Copilot powinien pokazać odmowę z tekstem `"test-prod" looks like a protected org`. Jeśli pojawi się pomoc
polecenia, hook nie działa. Sprawdź to osobno w każdym kliencie, z którego korzysta zespół.
