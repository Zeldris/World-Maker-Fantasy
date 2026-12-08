<!-- galivelop-workflow v0.10.2 -->
# opt-tokens — notas del proyecto

Las lee la skill `gw-opt-tokens` antes de proponer nada, y se actualizan cuando la usuaria aprueba un cambio. El flujo
las crea una vez; desde entonces son del proyecto. Antes de proponer, lee también la tabla de `.claude/skills/README.md`:
un gasto que una skill ya resuelve se propone como usarla o mejorarla, no como regla nueva (usuaria, 2026-10-20). La IA
del juego (tiempos, modelos locales, RAG) no es de esta skill: es de `gw-opt-ai`. Lo aprobado entra como tarea con hito.

## Herramientas que ya ahorran

- `python3 .claude/gw/scripts/recover.py --state` y `--search "<texto>"`: recuperar lo que se llevó una
  compactación. `--state` es también la lectura de la bitácora al empezar (`QA-261`, `AGENTS.md` paso 1): `traspaso.md`
  entero se leyó 4 veces en la sesión de `INS-31` (37k arrastrados).
- **«Último commit en `main`» solo con la última fusión** (`QA-260`): la celda arrastraba 9 fusiones (~1,5k tokens por
  lectura de la bitácora); las anteriores, en `git log --first-parent origin/main`.
- `gw-orchestrate-dealer`: el trabajo de más de un paso, repartido a subagentes de contexto limpio.

- **Rondas de pruebas en texto** (`QA-104`): `tools/playwright-e2e/mcp/estado.js` (HUD, modales y cajones con sus
  botones, tarjeta del encuentro, tooltips, lo escrito, diario y combate en unas 10 líneas) y `pulsar.js` (pulsar
  por texto); se lanzan con `tools/playwright-e2e/orden.sh --ayuda <ayuda> '<tk>'`. Captura solo para lo visual.
- **Escenarios** (`QA-102`): `tools/qa/escenario.sh` guarda y carga la base de juego, avanza días y da objetos: no se
  vuelve a jugar para llegar a un estado.
- **Recorridos** (`QA-103`): `tools/qa/recorrer.sh`, una línea por comprobación ya escrita.
- **Matriz de cobertura** (`QA-101`): `tools/qa/matriz-pruebas.py --bloque <Bloque>` dice qué falta sin leer el roadmap.
- **SQL contra la partida** en vez de navegar la interfaz para mirar datos (`rondas-de-pruebas.md`, `QA-97`).
- **Mapa del agente** (`QA-108`): `docs/mapa-agente.md` da por sistema las funciones de entrada, tests, tablas e
  interfaz; si una sesión exploró para encontrar algo que no estaba, se añade ahí.
- **Compactar a 200k** (`QA-109` a 300k; 200k desde `QA-121`; 300k en `QA-122` y otra vez 200k en `QA-123`, porque
  con 300k el techo subió de ~145k a ~220k): `CLAUDE_CODE_AUTO_COMPACT_WINDOW` en `.claude/settings.json`, con los
  puntos de `/clear` de `QA-122`. Antes de `QA-109` el contexto crecía de ~76k a ~742k por tramo (media 428k por llamada).
- **Sesión directora** (`QA-121`, sustituye la sesión nueva tras cada PR de `QA-110`): skill `gw-orchestrate-dealer`.
  Si la sesión ya compactó, se propone `/clear` tras fusionar (`QA-187`, paso 6 de `skills-y-modelos.md`): la sesión de la línea encadenó
  3 PR con 25 compactaciones y ~113k de contexto medio.
- **Curva de contexto en `measure.py`** (`QA-111`): suelo, techo y llamadas por tramo entre compactaciones; desde
  `QA-127`, medio y techo de cada uno de los últimos 8 tramos y el medio sin el primer tramo a medias.
- **`measure.py --since <ISO|sha>`** (`QA-134`): mide solo desde una fecha o desde un commit (su fecha), con el primer tramo a medias descartado como en `--horas`.
- **`tools/qa/fusionar.sh <rama> "<mensaje>"`** (`QA-135`): merge `--no-ff` de la rama de un subagente, resuelve solo los conflictos de `pruebas-0.3-hallazgos.md` (queda el estado no pendiente), pasa los tests del paquete tocado y avisa si falta la marca de revisión.
- **`tools/qa/seccion.sh <archivo.md> "<título>"`** (`QA-311`): una sola sección `## …` de un runbook; la sesión que reparte lee así «Qué se prueba» (`AGENTS.md`).
- **`escenario.sh lista <patrón>`** (`QA-312`): solo las filas del índice que casan (el índice entero, ~3,7k tokens).
- **Rondas en un subagente `sonnet`** (`QA-124`): la principal reparte tandas y apunta; no lanza `orden.sh`.
- **Ayudas del driver** (`QA-125`): `interactuar` también con el menú del NPC del mapa, `opcion` por número de
  `[data-opcion]` y `pelear` (acercarse, interactuar y combatir en una orden). `orden.sh` guarda cada respuesta
  entera en `tools/playwright-e2e/shots/ultima-respuesta.txt` y muestra 40 líneas (`QA-128`).
- **Mapa de imágenes y análisis en subagente** (`QA-222`, `QA-223`): sección «Imágenes» de `docs/mapa-agente.md`; las tandas de `CFG-42` las mira un subagente y la principal solo las imágenes que deciden.
- **Mapa de voces** (`QA-241`): sección «Voces y sonidos» de `docs/mapa-agente.md`; `mapa-agente.py` comprueba también las rutas de `image-generator/` y `voice-generator/`.
- **`python3 tools/roadmap/cobertura.py --fila <ID>`** (`QA-242`): definición, hito (con su fila) y menciones de una tarea en `21-roadmap.md`, recortadas, en vez de leer el mapa de roadmaps; sale con 1 si no está definida o no tiene hito.
- **`bash tools/qa/ficha.sh <slug> [--canon]`** (`QA-245`): todo lo de un slug (ficha, despiece, región, enciclopedia, población, recetas, chunks y canon) en una salida, en vez de `grep`/`sed` sobre `worldCatalog.ts` (140 lecturas en `QA-243`). Sección «Enciclopedia y lore» de `docs/mapa-agente.md` (`QA-248`).
- **Auditorías de lore en tandas de una región o un catálogo** (`QA-247`, `ampliar-lore.md` § 0.5), con unas 30 llamadas como tope.
- **Tandas de edición con tope de 30-40 llamadas** (`QA-277`): un bloque más grande se parte en 2-3 tandas con el mismo
  encargo, y la principal revisa el diff entero. El bloque 1 de `QA-274` fue una sola tanda: 66 llamadas, 103k de
  contexto medio y 6,8M de entrada (el 13 % de la sesión).
- **Registros largos por secciones** (`QA-272`): `lore-hallazgos.md` (17 lecturas, 300k arrastrados en `QA-274`) se lee
  con `grep -n "^## "` y `sed -n` de la sección; `ficha.sh` acaba con el `archivo:línea` del slug en `backend/src/scripts` y `services`.
- **Tandas de arreglos de 5 hallazgos y ~90 llamadas** (`QA-257`, `AGENTS.md` § `gw-orchestrate-dealer`); la revisión con Opus junta dos tandas.
- **`marca-hallazgo.py` dice el estado actual al fallar** (`QA-258`): con 0 filas, los primeros 200 caracteres del estado; quita los espacios del borde del texto viejo.
- **`tools/qa/backend-dev.sh`** (`QA-224`): reinicia el backend de desarrollo y espera a `/health`, en vez de relanzarlo a mano.
- **`image-generator/interfaz/resumen.py`** (`QA-230`): la lista y el trabajo de la interfaz de imágenes en texto
  (`--tipo <tipo>`); la captura, solo para lo visual. La interfaz, en la sección «Imágenes» del mapa (`QA-229`).
- **Hoja de contactos del banco de imágenes** (`QA-249`): `bash docs/producto/plan-imagenes/hoja.sh <prefijo>` junta una
  ronda en hojas de 6 (una lectura por hoja); la finalista, entera.
- **`recover.py --state` con los worktrees** (`QA-250`): da también la fila de la rama de cada worktree; la sesión
  que trabaja en uno no relee `traspaso.md`.
- **`python3 tools/qa/plan.py`** (`QA-320`): la tanda siguiente, las tandas sin hacer y cada lote con sus P y lo último
  apuntado; `--tanda N` y `--lote X`, la fila entera. En los lotes F-I, `plan-comprobacion-puerta.md` se leyó 45 veces
  (1,65M arrastrados) y `pruebas-0.3-hallazgos.md` 46 (0,88M), casi siempre para saber qué tocaba.
- **La principal lee de `rondas-de-pruebas.md` solo «Qué se prueba»** (`QA-209`, recordado en `QA-321`):
  `sed -n '/^## Qué se prueba/,/^## /p' docs/runbooks/rondas-de-pruebas.md`. En los lotes F-I se leyó entero 2 veces
  y por trozos 9 (1,35M arrastrados).
- **`marca-hallazgo.py --lista <grupo>`** (`QA-322`): los hallazgos de un estado (pendiente, parte, arreglado, cerrado…)
  con el final de su estado, en vez de `grep`/Python sobre `pruebas-0.3-hallazgos.md` (480k arrastrados, tandas 117-118).
- **`tools/qa/aviso-lectura.py`** (`QA-349`, gancho PreToolUse de Bash y Read): avisa al leer enteros `plan-comprobacion-puerta.md`,
  `pruebas-0.3-hallazgos.md`, `traspaso.md` y `rondas-de-pruebas.md` con su herramienta. En las tandas 131-133 se
  leyeron 51 veces (1,7 M arrastrados de 13,2 M) pese a las reglas escritas.
- **«Qué se prueba» una vez por sesión** (`QA-323`, `AGENTS.md`): en las tandas 117-118 se leyó 4 veces entero (344k).
- **Diagnóstico de código en un subagente** (`QA-321`): leer el mismo archivo una y otra vez para entender un fallo
  (`moralGrupo.ts` 15 lecturas y `prepararReino.ts` 10 en la principal, lotes F-I, ~0,5M) va a un subagente con el
  P y el `archivo:línea` en el encargo; la principal recibe el diagnóstico.
- **Hoja de contactos con archivos sueltos** (`QA-283`): `hoja.sh --archivos <nombre> <png>…` para comparar banners
  (de `backend/uploads/`, del banco), en vez de leerlos uno a uno (14 lecturas, ~890k arrastrados, 2026-11-03).
- **Ir a la línea** (`QA-284`): `grep -n` a la tarea o a la clase de test, no releer (`roadmap-imagenes.md` 15 veces,
  `test_generar_perfil.py` 14, una con `cat` entero, 2026-11-03). Y `/clear` tras cerrar la última tarea, antes de
  preparar `main` (`QA-187`; aquella sesión siguió con suelo de ~65k y techo de 212k).
- **Revisión por bloques** (`QA-292`): en una rama larga, `/code-review` del diff nuevo al cerrar cada bloque de
  ~10 tandas; la de 152 commits antes de `main` costó 1,5M de entrada y dejó sistemas sin mirar (2026-11-03).
- **Revisión por arreglo** (`QA-126`): `/code-review` corto del diff de cada subagente antes de fusionarlo.
- **Tests de las herramientas** (`QA-113`): `measure.py` del flujo tiene el suyo en `tools/qa/tests/test_medir.py`; si se toca,
  se pasa `python3 -m unittest discover -s tools/qa/tests`.
- **Modelo por tarea** (`QA-117`): `measure.py` reparte la entrada por modelo, sesión principal y subagentes; el
  runbook `skills-y-modelos.md` manda escribir con un subagente `sonnet` cuando el plan está cerrado.
- **Salida de subagentes no fiable** (retro de `QA-176`): `measure.py` la da como «—» cuando su registro no la guarda.
- **Pre-push con tests de lo que cambia** (`QA-88`, `QA-98`): no hace falta pasar la suite entera tras cada cambio.
- **El pre-push levanta el Ollama simulado** si el 11434 no contesta, solo mientras corren los tests (`tools/qa/con-mock-ollama.sh`, desde `tests-vitest.sh integracion`, retro 2026-11-10): sin él, un push en la Deck perdía ~10 min en 20 rojos ECONNREFUSED.

- **`/gw-update` con desvíos locales** (R3 de la retro del 2026-11-02; movida con `QA-296`, R1 de la del
  2026-11-04): la reconciliación por subagente, en `docs/runbooks/skills-wmf.md`; la fase 1 sin las copias
  del flujo (`QA-294`), en el paso 6 de `skills-y-modelos.md`. La v0.4.3 sin la primera: ~0,6 M arrastrados por
  relecturas; la v0.5.0, dos compactaciones en 12 minutos.
- **Salidas acotadas** (`QA-295`): barridos con `grep -l` o `| head`; `mcp__github__actions_list` con
  `minimal_output` y `perPage` 3-5.
- **Subagentes `gw-worker`** (`QA-332`): sin MCP, arranque muy por debajo de los 71k de un `general-purpose`; los
  arreglos de revisión con `sonnet` (regla en `docs/runbooks/skills-wmf.md`, `gw-orchestrate-dealer`).
  Hasta el 2026-11-20 no existía: `.gitignore` dejaba fuera `.claude/agents/` y los subagentes eran `general-purpose`
  (~41k de arranque en `claude/ronda-local-2`); ya versionado (`!.claude/agents/`). Si falta, `doctor.py` no lo dice.
- **Bitácora archivada** (`QA-333`): «Hecho recientemente» antiguo, en `docs/records/traspaso-archivo.md`
  (`handoff.py archive` va por versiones publicadas y WMF no las etiqueta). Quedan 39k de 20k (`logSize`): el resto
  son filas de otras ramas y propuestas abiertas, que se encogen al cerrar esas ramas.
- **Bitácora bajo 20k** (`QA-342`, 2026-11-14): filas de ramas cerradas a `traspaso-archivo.md`; «Propuestas aprobadas» en `docs/records/propuestas-aprobadas.md` y pendientes leves de PR fusionados en `docs/records/pendientes-leves.md`. Al cerrar un PR, su sección de leves pasa a ese archivo.
- **`python3 tools/roadmap/resolver-conflicto.py`** (`QA-343`): al traer `main`, resuelve en los roadmaps los conflictos de tachados y filas añadidas; lo que queda (una misma fila cambiada por los dos lados), a mano y sin volcar el archivo.
- **`set-row` que imprime la fila** (retro del lote J, 2026-11-14, propuesta al flujo): la tarea leyó `traspaso.md`
  22 veces (759k arrastrados) para ver la propia fila; mientras llega, la fila se ve con `recover.py --state`.
- **Roadmap por id** (`QA-334`): en una revisión, `python3 .claude/gw/scripts/roadmap.py show <id>` para cada tarea
  tocada, no el diff de `roadmap-front.md` (en la fase 1 de la v0.6.0, 6 lecturas y 83k arrastrados).
- **Hoja para las piezas de interfaz** (`QA-364`, `QA-365`): `hoja.sh --archivos` también para `tarkor-final/` y los
  montajes del scratchpad; el `LEEME.md` de `tarkor-final`, por `grep` a su tabla (en `UX-41`, 18 imágenes sueltas,
  970k arrastrados, y el `LEEME.md` entero, 197k).
- **Aviso de diff de roadmap** (`QA-366`): `tools/qa/aviso-lectura.py` avisa de `git diff|show` de un `roadmap*.md`
  y apunta a `roadmap.py show <id>` (en `UX-41`, un diff de 5,6k arrastró 325k pese a `QA-334`).

- **Una tarea en el mapa de roadmaps**: `python3 tools/roadmap/cobertura.py --fila <ID>` (y su entrada, `python3 .claude/gw/scripts/roadmap.py show <ID>`), no `git diff`/lectura de
  `docs/producto/21-roadmap.md` (un `git diff … | head -60` costó 6,7k y arrastró 128k en la v0.8.0, `QA-511`).

## Costes conocidos

- **Tandas 117-118, arreglo de P454 y fase 1** (`claude/wonderful-volta-662qt8`, 2026-11-11): 129 llamadas, 14,2 M en la
  principal (110k de media, techo 132k, 1 compactación) y un subagente `sonnet` (26 llamadas, 2,4 M, 70k de arranque).
  Relecturas de registros ~950k (de ahí `QA-322` y `QA-323`). El arreglo de P454 leyó `combateMultipleOrquestacion.ts`
  10 veces en la principal (~240k): para un arreglo de un archivo con el diagnóstico ya en contexto sale más barato
  que un subagente (70k de arranque más redescubrirlo); `QA-321` es para el diagnóstico que aún no se tiene.

- **Ronda local del narrador y `/gw-opt-ai`** (`claude/pedido-mapa`, 2026-11-11): 279 llamadas, 25,0 M de entrada (61 % en
  subagentes); principal 105k de media, techo 165k, 1 compactación. `rondas-de-pruebas.md` leído 7 veces por la
  principal (430k arrastrados, pese a `QA-209`; de ahí `QA-311`) y `escenario.sh lista` entero (197k, `QA-312`). El
  subagente de `QA-307` (prefijo estable del narrador en combate) fue con Opus: 44 llamadas, 4,5 M; era código con el
  plan cerrado por `/gw-opt-ai`, que según `QA-117`/`QA-251` iba con `sonnet` y una revisión con Opus del diff.

- **Revisión de una `/gw-update` entera** (`claude/gw-update-0.5.0`, 2026-11-04): 326 archivos, el 89 % de las líneas
  copias del flujo; el subagente de `/code-review` (Opus, 27 llamadas) metió 2,51 M de 4,24 M. De ahí `QA-294`.
  En la misma tarea, un `grep -rn` de 2,4k arrastró 29k y un `actions_list` de 1,4k, 18k (`QA-295`).
- **Suelo fijo de ~77k por llamada**, también tras `/clear` (`measure.py`, sesión de `claude/gw-update-0.5.0`,
  2026-11-04): instrucciones del sistema y herramientas; sin palanca desde el proyecto. El 2026-11-16 (v0.7.0 del
  flujo) era ~81k, el 87 % del arranque: la única palanca es que la usuaria desconecte en claude.ai los conectores
  que no use en las sesiones de código (p. ej. Claude Docs), ~4k por llamada (`QA-363`). En la nube no se puede
  (usuaria, 2026-11-26): `QA-540` lo quita con `permissions.deny: ["mcp__Claude_Docs"]` en `.claude/settings.json`;
  la siguiente pasada comprueba con `measure.py` que el arranque fijo baja. **Comprobado: no baja** (`/gw-update`
  a v0.10.0, 2026-11-29): ~86k por llamada, el 75 %; la denegación impide llamar a sus herramientas, pero su descripción
  sigue en el arranque. No se propone otra denegación; la palanca sigue siendo desconectar en claude.ai.
  Medida de `/gw-update` a v0.10.1 (2026-12-03): ~88k por llamada, el 79 % de 3,0M en 27 llamadas; sin propuesta nueva.
  Medida de `/gw-update` a v0.10.2 (2026-12-08): ~81k por llamada, el 74 % de 3,2M en 29 llamadas; el resto, 0,85M (lo más
  pesado, la salida de `apply.py --dry-run --summary` con el CHANGELOG entero de la versión, ya resuelto en el flujo con
  `changelog.py`). La «alarma de bucle» del inicio era falsa (medía el arranque fijo); la 0.10.2 ya mide solo lo controlable.
- **Avisos que no frenan** (`/gw-opt-tokens` de `QA-532`, 2026-11-26): con `aviso-lectura.py` (`QA-349`) en marcha, la
  principal leyó `traspaso.md` 13 veces (184k arrastrados) y `plan-comprobacion-puerta.md` 8 (110k); `21-roadmap.md`,
  13 (91k), ya en el aviso (`QA-540`). Si vuelve a pasar, el siguiente paso es contar los avisos ignorados, no otro aviso.

- **Subagentes con Opus para lo mecánico** (`claude/interfaz-imagenes`, 2026-10-25, `QA-233`): 3 de 4; el de reescribir
  la interfaz con un plan cerrado fue con Sonnet y salió bien. Se aplica `gw-selector` al lanzar cada uno.

- **La ronda `QA-105` en la principal** (2026-10-19): 1.295 llamadas en 24 h, 1.150 órdenes de Bash, 44 capturas
  leídas, todo con Opus; 30 compactaciones. De ahí `QA-123`…`QA-128`.

- **Sesiones largas sin compactar**: el 2026-10-19, 578 llamadas en 24 h con 428k tokens de contexto medio (el 99 % de
  caché leída); en toda la sesión, 15 tramos de suelo ~76k y techo ~742k, unas 440 llamadas por tramo. (Las cifras
  de la primera medida, 543 llamadas y 566k, salían dobladas: `measure.py` contaba cada bloque de una respuesta.) Es la palanca más grande: contexto medio × llamadas
  (`QA-109`, `QA-110`).
- **Todo con el modelo grande**: en la sesión del 2026-10-19, la principal (Opus) llevó el 92 % de la entrada
  (2.795M de 3.046M) y 23 de los 61 subagentes también fueron con Opus (`QA-117`).
- **Rondas de pruebas**: muchas llamadas pequeñas (pulsar, mirar, pulsar). Encadenar pasos en una orden de
  `orden.sh` y mirar el estado al final.
- **Suites con base real** (backend, ~3.600 tests): la salida entera es grande; filtrar con `grep -E "Test Files|Tests
  |FAIL"`.
- **Páginas de documentación largas** (retro de `QA-176`, 2026-10-20): un WebFetch de la guía de skills metió 12k
  tokens en la principal y arrastró 144k. Se leen con un WebFetch de pregunta estrecha (qué dice sobre X) o en un
  subagente que devuelva solo lo que se busca.
- **Releer documentos largos enteros** (misma retro): `docs/scout/arquitectura.md` se leyó 26 veces (146k arrastrados);
  ahora `compare.py --section <título>`. Antes de un `cat` repetido, buscar la opción que lee un trozo.
- **La bitácora entera en la principal** (`QA-194`, 2026-10-21): 12 lecturas de `traspaso.md`, ~419k tokens arrastrados.
  La fila de la rama sale con `python3 .claude/gw/scripts/recover.py --state` (fila, commits y compactaciones); `traspaso.md` entero
  solo al empezar una sesión nueva.
- **Capturas en las tandas de juego** (`QA-189`): las tandas 6 y 7 del 3.3 hicieron 87 y 99 llamadas (tope 60) y 15-19
  capturas jpg cada una, ~95 % de lo que metieron en su contexto. Captura solo si el hallazgo es visual; el resto, por
  `estado.js`/`r.sh`/`panel.sh` (texto).
- **El registro de la sesión** pesa cientos de MB: medirlo con `measure.py`, nunca leerlo.

- **Subagentes de auditoría con un bloque entero** (`QA-243`, 2026-10-25): 9 subagentes, 32M de entrada (el 40 % de la sesión), con un contexto medio de 102-118k. De ahí `QA-247`.

- **Tandas de arreglos largas** (`claude/wonderful-volta-662qt8`, 2026-10-26): 8-11 hallazgos y 165-183 llamadas por
  tanda, 103k de contexto medio sobre 53k de arranque; los subagentes, el 92 % de la entrada. De ahí `QA-257`.

- **Imágenes del banco una a una** (`claude/plan-imagenes`, 2026-10-25): 66 lecturas de PNG, 3,99M arrastrados. De ahí `QA-249`.
- **Subagente mecánico sin `model`** (misma sesión): heredó Opus (2,9M de entrada), la segunda vez tras `QA-233`. Toda
  llamada lleva `model` (`QA-251`).
- **Salidas de fondo leídas enteras** (misma sesión): una de 11,7k arrastró 363k. Se leen con `tail -20` (`banco.sh`
  da una línea por prueba); entera solo si el final no explica el fallo.

## Ajustes en vigor

- Ventana de compactación automática: `CLAUDE_CODE_AUTO_COMPACT_WINDOW` en `.claude/settings.json` (200k, `QA-123`).

## Referencias medidas

- 2026-10-19, ronda `QA-105`: 1.295 llamadas en 24 h, 428k de contexto medio, 30 compactaciones (ver «Costes conocidos»).
