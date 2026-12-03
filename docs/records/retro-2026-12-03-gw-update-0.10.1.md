# Retro · `/gw-update` 0.10.0 → 0.10.1 (`claude/gw-update-0.10.1`, 2026-12-03)

**Estado:** decidida por la usuaria (2026-12-03): G1 y G2 aprobadas para `gw-harvest`; P1 aplazada a su propia rama.

Sesión corta: ensayo, `--update`, marcas, una línea de `AGENTS.md`, push con CI en verde y fase 1 sin hallazgos (diff
propio trivial, 24 líneas). Los cuatro tropiezos de la retro de 0.10 (G1-G4) ya vienen resueltos en 0.10.1 y esta vez
no aparecieron: `handoff.py set-row --create` creó la fila y la rama salió sin apartar el ledger.

Gasto (`measure.py`): 27 llamadas, contexto medio 111k, el 79 % arranque fijo (~88k); sin propuesta de tokens nueva.

## Del proyecto

- **P1 · `AGENTS.md` en 183 líneas** (`doctor.py` avisa por encima de 150; cada sesión lo carga entero). Propuesta:
  pasar el detalle de «Pruebas de juego» y de «Antes de ir a `main`: tres fases» a sus runbooks
  (`rondas-de-pruebas.md`, `skills-y-modelos.md` paso 6) y dejar en `AGENTS.md` una línea con el puntero. Riesgo:
  que una sesión no abra el runbook; contrapeso: el paso 6 ya lo enlaza y `reviewed.sh` exige la marca igual.

## Barrido

Esta rama no cierra un bloque ni una versión del proyecto (solo actualiza el flujo): no se propone barrido; ningún script suyo tiene dos o más leves abiertos.

## For Galivelop-workflow

- **G1 · El Stop de la nube pide commit solo por el ledger.** El gancho del entorno («There are uncommitted changes…»)
  saltó dos veces con solo `docs/metrics/ledger.jsonl` modificado; `AGENTS.md` dice no hacer ese commit, y cada aviso
  es un turno más (~111k de contexto). Propuesta: que las líneas nuevas del ledger esperen fuera del árbol
  (`<git dir>/gw/ledger-pending.jsonl`) y el `pre-commit` las añada al archivo versionado en el siguiente commit de
  trabajo.
- **G2 · `otherRepoReadWarn` durante `gw-update`.** El aviso de leer otro repo salta en cada orden sobre el clon del
  flujo (tags, `CHANGELOG`, `git diff` de plantillas), que la propia skill manda hacer en la sesión principal cuando
  la salida es corta. Propuesta: no avisar para la ruta de `workflowClone`, o solo si la salida pasa de ~200 líneas.
