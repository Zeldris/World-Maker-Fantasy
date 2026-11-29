# Retro: gw-update 0.9.0 → 0.10.0 (`claude/gw-update-0.10`, 2026-11-29)

Fase 1 hecha en la sesión (diff trivial): 0 graves/medios, 1 leve (`ci.yml` propio sin fijar por SHA, en
`pendientes-leves.md`). `/gw-opt-tokens`: arranque fijo ~86k por llamada, el 75 % de la entrada; el gancho de inicio
avisa de bucle de compactación (cada tramo empieza al 63 % del corte de 160k).

## Propuestas

- **P1 · Desconectar en claude.ai los conectores que no se usan aquí** (proyecto, lo hace la usuaria). Medido: denegar
  Claude Docs con `permissions.deny` (QA-540) no baja el arranque; la descripción sigue entrando. Es la única palanca
  sobre el 75 % fijo y lo que corta el bucle de compactación. Riesgo: ninguno si se dejan GitHub y el remoto.
- **P2 · Barrido de leves `QA-550`: `narrador.ts`** (proyecto, para el siguiente hito sin empezar). Es el script con más
  leves abiertos (3, empatado con `interactuar.js`): el respaldo de combate dice «Aún no se ha resuelto ningún
  intercambio» al huir u hablar (P435, línea 17); `console.warn('[lint] campo-accion …')` en cada turno sin fallo
  (línea 63); `JSON_LEAK_REGEX` no casa `"hitoMotivo"` (línea 98). Este bloque no tocó scripts del juego; si se
  prefiere, `interactuar.js` (líneas 26 y 35). Riesgo: bajo, con los tests del narrador.

## For Galivelop-workflow

- **G1 · `gw-update` con el clon ausente o superficial.** `add_repo` dio el clon por adjunto y no estaba; clonado con
  `--depth 1`, el `--dry-run` no encontró la plantilla de v0.9.0 y hubo que traer la etiqueta. Propuesta: que
  `apply.py` traiga él la etiqueta de la versión instalada (`git fetch --depth 1 origin tag vX`) o que la skill lo diga.
- **G2 · Nombres antiguos que también son herramientas del proyecto.** La detección de nombres heredados propuso
  renombrar `mapa-agente.py` en `docs/tasks/QA-528.md`, pero cita `tools/qa/mapa-agente.py`, propio. Propuesta: no
  marcar una ruta que existe en el proyecto fuera de `.claude/gw/`.
- **G3 · `handoff.py` sin orden para crear fila.** `set-row` en una rama nueva encontró 0 filas y hubo que insertarla
  con `sed`. Propuesta: `handoff.py add-row <rama> "texto"`, o que `set-row` la cree.
- **G4 · Rama nueva con el ledger de métricas modificado.** El `checkout` a la rama de la actualización se bloqueó por
  `docs/metrics/ledger.jsonl`; se resolvió con `stash`. Propuesta: que la skill `gw-update` cree la rama con
  `git switch -c` tras apartar el ledger, como hace `merge-main.py`.
- **G5 · Denegar un conector no lo quita del arranque** (QA-540, ~86k por llamada). `gw-opt-tokens` debería proponer
  desconectarlo en el cliente, no `permissions.deny`.

**Estado:** aprobada por la usuaria el 2026-11-29: P1 la hace ella en claude.ai; P2 aprobada como `QA-550` (en `roadmap-front.md`, hito `0.7`); G1–G5 decididas para el flujo (las recoge `gw-harvest`).
