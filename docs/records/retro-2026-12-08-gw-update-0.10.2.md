# Retro · `/gw-update` 0.10.1 → 0.10.2 (`claude/gw-update-0.10.1`, 2026-12-08)

**Estado:** decidida por la usuaria (2026-12-08): P1 aplazada a su propia rama; P2 aprobada (`QA-551` en `roadmap-front.md`); G1-G3 aprobadas para `gw-harvest`.

Sesión corta, en la misma rama y el mismo PR #109 (Q-30): ensayo, cuatro preguntas (Q-27…Q-30, todas «a»), `--update`,
entrada vieja de `review-before-main.sh` quitada de `.claude/settings.json`, marcas a v0.10.2. Doctor sin FAIL,
`apply.py --check` en 0, CI en verde en `fa96310`. Sin código propio: el diff hecho a mano son 1 línea de
`settings.json` y 7 marcas.

Gasto (`measure.py`): 29 llamadas, contexto medio 111k, el 74 % arranque fijo (~81k); sin propuesta de tokens nueva.

## Del proyecto

- **P1 · `AGENTS.md` en 183 líneas** (aplazada en la retro de 0.10.1; `doctor.py` sigue avisando). Igual que entonces:
  pasar el detalle de «Pruebas de juego» y «Antes de ir a `main`» a sus runbooks y dejar el puntero. Recomendación:
  seguir aplazada a su propia rama.
- **P2 · Barrido de `tools/roadmap/resolver-conflicto.py`** (`QA-551`, para la siguiente versión aún sin empezar). La
  retro de 0.10.1 decía que ningún script tenía dos o más leves; no es así: `pendientes-leves.md` tiene **3** de este
  script (líneas 45-47: marcadores por texto exacto sin `conflict-marker-size` y con el setext `=======`; dos parsers
  de marcadores distintos con `tools/qa/resolver_hallazgos.py`; resolución manual, valorar un driver `merge=roadmap`)
  y **2** de `vigilante-memoria.sh` (líneas 74-75). Esta rama no cierra un bloque, así que solo se apunta; recomendación:
  aprobar `QA-551` con los tres leves de `resolver-conflicto.py` para cuando se vuelva al roadmap.

## For Galivelop-workflow

- **G1 · El Stop de la nube sigue pidiendo commit solo por el ledger** (ya en la retro de 0.10.1). Saltó dos veces
  más; la 0.10.2 (E150) arregló `reviewed.sh`, `check.sh` y `merge-main.py`, pero el gancho es del entorno, no del
  flujo. La única salida sigue siendo que las líneas nuevas esperen fuera del árbol y las añada el `pre-commit`.
- **G2 · `otherRepoReadWarn` durante `gw-update`** (ya en la retro de 0.10.1). Saltó en cinco órdenes sobre el clon
  del flujo que la propia skill manda (tags, `changelog`, diff de la skill y de las plantillas); E140 solo eximió
  `review-scope.py --workflow`. Propuesta: eximir la ruta de `workflowClone` cuando la orden la nombra la skill
  `gw-update`, o avisar solo por encima de ~200 líneas.
- **G3 · `before-stop.py` no vio el `ci-status.py --wait` en marcha.** Con `python3 .claude/gw/scripts/ci-status.py
  --wait 2>&1 | tail -5` en segundo plano, el Stop pidió igual programar la comprobación (E136 dice que lo calla). Un
  turno extra. Probable causa: busca la orden sin tubería o en otro registro de tareas; reproducir con esa misma línea.
