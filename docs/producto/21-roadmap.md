# Roadmap — Tarkor, Berig en alpha

**Actualizado:** 2026-10-21 ([la línea](#la-línea-usuaria-2026-10-21)); 2026-10-01 (mapa de roadmaps); hitos comprobados contra el código el 2026-09-29.
**Versión actual:** Alpha 0 · `v0.0.0-alpha` (etiqueta en `44f8ba3`).
**Siguiente hito:** `0.1` Llanuras estable. Plan de ejecución en
[plan-roadmap-0.1.md](plan-roadmap-0.1.md).
**Historial:** lo cerrado hasta Alpha 0 (el roadmap por trimestres, sus respuestas y el plan de
fases 1-13) está en [archivo/21-roadmap-2026-09-29-alpha0.md](../archivo/21-roadmap-2026-09-29-alpha0.md)
y [archivo/plan-roadmap-oct-2026-alpha0.md](../archivo/plan-roadmap-oct-2026-alpha0.md).

**Roadmaps temáticos (2026-10-01):** este documento es el **roadmap de roadmaps**: fija el orden
y el hito de cada fase de los roadmaps temáticos. Ver [Mapa de roadmaps](#mapa-de-roadmaps).

**Cómo se usa:**
- El roadmap va por **hitos de versión**. Cada hito se cierra entero, se verifica jugando, se
  etiqueta en git y solo entonces se empieza el siguiente.
- Al cerrar un punto se tacha aquí con su commit; el detalle va al registro correspondiente.
- **🧭 = decide Álvaro antes de empezar.** Nada marcado así se implementa sin su respuesta.
- Origen: **[A]** pedido o decidido por Álvaro · **[H]** hallazgo verificado en código · **[P]**
  propuesta de Claude.

## La línea (usuaria, 2026-10-21)

Un solo frente cada vez, en este orden. Lo que salga fuera de él va a la bandeja de ideas (abajo), no a un roadmap.

1. **Entorno congelado.** Ninguna tarea `QA-*` nueva salvo que algo bloquee de verdad. De una retro solo se aplica lo
   que la usuaria apruebe para aplicar ya ([CLAUDE.md](../../AGENTS.md#pruebas-de-juego)); el resto se apunta en la
   bitácora («Propuestas aprobadas…») y espera a cerrar las pruebas.
2. **Ramas cerradas.** Una línea de trabajo por cuenta; cada sesión, su rama (`QA-136`). Las ramas ya fusionadas que
   solo llevan la bitácora por delante de `main` se cierran; `claude/instalador-empaquetado` (parada desde el
   2026-09-28) se retoma o se archiva, lo decide la usuaria.
3. **Cerrar la puerta de pruebas** ([CLAUDE.md](../../AGENTS.md#pruebas-de-juego), [hallazgos](../records/pruebas-0.3-hallazgos.md)),
   que es el único frente activo. Lo que falta, al día: `python3 tools/qa/matriz-pruebas.py` (tareas sin jugar) y el
   resumen de cabecera de los hallazgos (`python3 tools/qa/marca-hallazgo.py --resumen`). Orden:
   1. Los graves (P240, P260) y las decisiones pendientes de la usuaria, si las hay.
   2. Jugar lo que falta de la matriz (sobre todo Mundo vivo).
   3. Comprobar jugando los arreglados y los arreglados en parte, por tandas de un sistema.
   4. El resto de pendientes.
4. **Limpieza ligera del roadmap** al cerrar las pruebas, sin reestructurarlo:
   - Cerrar formalmente el `0.1` y el `0.2`. Lo que espera a Álvaro pasa a [Preguntas abiertas para
     Álvaro](#preguntas-abiertas-para-álvaro) y no mantiene un hito abierto.
   - Las tareas en dos hitos y las asignadas sin definir que da `python3 tools/roadmap/cobertura.py`, a cero.
   - Entran las propuestas aprobadas de la bitácora, cada una en su hito.
5. **Vuelta al `0.3`** (Fases D y E del [plan](plan-roadmap-0.3.md)): **un solo hito activo** y como mucho una línea
   de trabajo por cuenta; cada tarea se juega al terminarla.

**Bandeja de ideas:** lo nuevo (una mejora, una herramienta, una tarea de otro hito) se apunta en
«Propuestas aprobadas para el roadmap cuando acaben las pruebas» de la [bitácora](../records/traspaso.md), sin hito
ni identificador. Solo entra en un roadmap cuando la usuaria lo aprueba en la limpieza del paso 4 o al cerrar un hito.

---

## Versionado (desde el 2026-09-29, decisión de Álvaro)

Formato: **`A.P.C-etapa+commit`**, por ejemplo `0.1.37-alpha+44f8ba3`.
- **A — versión de juego:** sube en 1 con cada continente nuevo, a modo de DLC. Berig es la `0`;
  Vaelira será la `1`.
- **P — proyecto de desarrollo:** sube en 1 al cerrar cada hito de este roadmap.
- **C — commits:** número de commits desde la etiqueta del hito. Lo calcula git solo
  (`git describe --tags`), nunca se toca a mano.
- **etapa:** `alpha` (ahora), `beta` o nada cuando sea estable.
- **commit:** hash corto del commit exacto, para saber qué código se jugó.

Cada hito cerrado se etiqueta en git (`v0.1.0-alpha`, `v0.2.0-alpha`…). La versión se muestra en
el juego y la devuelve el backend, y cada partida guarda con qué versión se creó y con cuál se jugó
por última vez.

## Hitos de un vistazo

| Versión | Hito | Qué significa terminarlo | Estado |
|---|---|---|---|
| `0.0` | **Alpha 0** | Todo lo hecho hasta el 2026-09-29: Reino, zona, caza, oficios, tiradas visibles, economía y expediciones de facción, relaciones iniciales | ✅ `v0.0.0-alpha` |
| `0.1` | **Llanuras estable** | Una partida completa con Gorhorn en Las Llanuras sin nada que rompa el juego, verificada jugando | Cerrado salvo Álvaro (preguntas 1, 11 y 13) |
| `0.2` | **Facciones vivas** | Las facciones sobreviven, deciden y actúan solas; el jugador ve y sufre las consecuencias | Cerrado salvo Álvaro (preguntas 10, 12 y 13) y `CFG-20` 🚧 |
| `0.3` | **Reino profundo** | Población que llega, forma familia y trabaja; ganadería; defensa | Pendiente |
| `0.4` | **Berig abierto: Cristal Helado** | Viajar entre regiones y jugar una segunda región completa | Pendiente |
| `0.5` | **Ciénaga Troncal** | Tercera región jugable con sus oficios y Maestros | Pendiente |
| `0.6` | **Margen Silencioso y Meseta del Orden** | Berig entero jugable | Pendiente |
| `0.7` | **Beta de Berig** | Instalador, rendimiento en la Steam Deck, narrador local afinado, el juego en inglés; paso a `-beta` | Pendiente |
| `1.0` | **Vaelira** | Segundo continente (DLC) | Lejano |
| `1.1` | **Personaje propio** | Crear un personaje desde cero, sin ser Gorhorn, con cualquier raza | Lejano |


---

## Mapa de roadmaps

### Los documentos

| Roadmap | Qué cubre | Prefijos de sus tareas |
|---|---|---|
| **Este documento** | Hitos de versión: contenido, mecánicas, regiones, robustez | — |
| [plan-roadmap-0.1.md](plan-roadmap-0.1.md) | Plan de ejecución del `0.1` (cerrado) | Fases A-G |
| [plan-roadmap-0.2.md](plan-roadmap-0.2.md) | Plan de ejecución del `0.2` (Facciones vivas) | — |
| [plan-roadmap-0.3.md](plan-roadmap-0.3.md) | Plan de ejecución del `0.3` (Reino profundo), el hito en curso | — |
| [roadmap-front.md](roadmap-front.md) | Diseño, componentes, configuración, tiradas, modales, paneles, HUD, narración, combate, atmósfera, pantallas previas, sonido | `CFG` `BAS` `DAD` `MOD` `PAN` `HUD` `NAR` `CMB` `ATM` `PRE` `SON` `QA` |
| [roadmap-front-ux.md](roadmap-front-ux.md) | Flujos, orden de vistas, bloqueos, entrada y salida | `UX` |
| [roadmap-front-zona.md](roadmap-front-zona.md) | Mapa de zona: acceso, fichas, movimiento, amenaza, cámara | `ZON` (fases Z-A…Z-F) |
| [roadmap-front-reino.md](roadmap-front-reino.md) | Panel de Reino: información y gestión | `REI` (fases R-A…R-F) |
| [roadmap-cronista.md](roadmap-cronista.md) | Historia viva de cada partida: Libro de Sucesos, mundo por partida, consecuencias, IA que escribe el lore | `CR` (fases 1-8) |
| [roadmap-imagenes.md](roadmap-imagenes.md) | Generador local de imágenes: escenas con elementos ya generados, medidas; datos visuales, panel de lore y generador moderno | `IMG` (fases I-A, I-B) |
| [roadmap-voces.md](roadmap-voces.md) | Generador local de voces y sonidos de fauna: herramientas de desarrollo y la voz en el juego; en pausa hasta el `0.3`, donde sale al traer `galivelop-voice-generator` | `VOZ` (fases V-A, V-B) |
| [roadmap-idiomas.md](roadmap-idiomas.md) | Internacionalización: todo texto nuevo por clave desde ahora, migración de lo antiguo por hitos e inglés en la Beta, antes de Vaelira | `IDI` (fases IDI-A…IDI-C) |
| [roadmap-mapas.md](roadmap-mapas.md) | Generador local de mapas: importar el `.map` de Azgaar una vez, formato y editor propios, canon protegido por tests, tierras nuevas y mapas de zona por generación | `MAP` (fases M-A…M-C) |

### Cómo se reparten

- Cada hito tiene **cuatro pistas** que avanzan a la vez: **juego** (lo de este documento),
  **mundo vivo** (Cronista), **interfaz** (front, UX, zona, Reino) y **generadores** (imágenes, mapas, voces).
- **Desde `0.3` cada región nueva llega con sus imágenes, su mapa y sus voces** (usuaria, 2026-11-24).
- **Una fase temática entra en el hito donde se necesita**, no antes: la interfaz de algo llega con
  ese algo, y las bases técnicas llegan justo antes de lo que las usa.
- **En `0.1` solo entran arreglos** (sigue la congelación del hito); lo grande empieza en `0.2`.
- Las tareas conservan el identificador de su roadmap (p. ej. `UX-3`, `CR-12`); al cerrarlas se
  tachan **en su roadmap y aquí**.
- **Todas las tareas tienen hito.** `python3 tools/roadmap/cobertura.py` cruza las tareas de los
  roadmaps temáticos con la tabla de abajo (rangos, fases R/Z/UX y fases del Cronista) y lista las que
  no tienen ninguno. Revisión del 2026-10-02: había 28 sin hito (BAS-9, 15 de Reino, 11 de zona y el
  resumen PAN-7); se repartieron en sus fases y ahora son 0 de 367.

### Qué entra en cada hito

| Hito | Juego (este documento) | Mundo vivo (Cronista) | Interfaz (front · UX · zona · Reino) | Generadores (imágenes · mapas · voces) |
|---|---|---|---|---|
| **`0.1` Llanuras estable** (cerrado salvo Álvaro: preguntas 1, 11 y 13; la Fase G pasa al `0.7`) | Fases A-F del plan del 0.1 | ~~**Libro de Sucesos mínimo**~~ → pasa al `0.2` (Fase A de su plan, 2026-10-02): la Fase D del `0.1` se cerró sin ella (noticias desde expediciones) | **Arreglos:** ~~`UX-3`~~ ✅, ~~`UX-4`~~ ✅, ~~`UX-13`~~ ✅, ~~`UX-16`~~ ✅, ~~`UX-24`~~ ✅ · ~~`DAD-1`…`DAD-6`~~ ✅ (fallos de Tameo y tiradas) · ~~`CFG-33`~~ ✅ (ocultar herramientas de admin) · ~~`BAS-1`~~ ✅ (fuentes empaquetadas) · ~~**Reino R-A**~~ ✅ (`REI-110`…`REI-116`, `REI-33`, `REI-40`, `REI-41`) · ~~**Z-A** del mapa de zona~~ ✅ (legibilidad: `ZON-10`, `11`, `13`, `14`, `17`, `19`, `20`, `62`) con los iconos del mapa | — |
| **`0.2` Facciones vivas** ([plan](plan-roadmap-0.2.md); cerrado salvo Álvaro: `ZON-1`/Z-C y `UX-14`, bandas de verdad (parte 49c), etiqueta; `CFG-20` 🚧 queda «dónde se muestran las tiradas» (con `DiceTray`, `0.3`); `CR-8` por correr con `--aplicar` en la base real) | Economía de supervivencia, IA de decisión de facción, motor de eventos, combate NPC 20+, comercio de volumen | **CR Fase 1** (`CR-1`…`CR-4`, Libro de Sucesos, venida del `0.1`) y **CR Fases 2, 3 y 5:** mundo por partida; motor sin IA (reacciones, consecuencias aplazadas, narrador de fondo, caída/escisión/fundación, nacimientos); conocimiento y rumores con la vista de Leyendas. El "motor de eventos de mundo unificado" de este hito **es** el de `roadmap-cronista.md` § 7 | **Configuración básica** `CFG-1`…`CFG-6`, `CFG-9`, `CFG-13`, `CFG-14`, `CFG-20`, `CFG-26`, `CFG-28` · **Base técnica** ~~`BAS-3`, `BAS-5`, `BAS-7`, `BAS-8`, `BAS-9` (catálogo visual)~~ ✅ · **Modales** `MOD-1`…`MOD-6` · **UX-B** (estado único), **UX-C** (capas y orden), `UX-6` (un narrador a la vez) y `UX-14` · `HUD-6` (notificaciones), `HUD-12` · **Zona** ~~Z-B~~ ✅, Z-C, ~~Z-D~~ ✅ · ~~`CR-19`, `CR-20` y `PAN-9b` (Leyendas)~~ ✅ · ~~`INT-1`…`INT-4`, `INT-9`, `NAR-9`~~ ✅, ~~`CFG-34`~~ ✅, ~~`CFG-35`~~ ✅ · **UX-F** ~~`UX-29`…`UX-31`, `UX-35`, `UX-36`~~ ✅ 2026-10-05, `UX-38` · ~~**Retro de la Fase D** `QA-8`…`QA-12`~~ ✅ | — |
| **`0.3` Reino profundo** ([plan](plan-roadmap-0.3.md)) | Población y reproducción, ganadería, defensa, postura de compañero, "Charlar con NPC", campamentos de bandidos (~~`CR-50`~~ ✅), comercio en persona con NPC (`CR-51`) | **CR Fases 4 y 6:** etiquetas, aprobación de compañeros, recuerdos de NPC, hilos; memoria del narrador | **Reino** R-B, R-C, R-D, R-E (`PAN-7` es el resumen de estas fases) · `DAD-7`…`DAD-12` (`DiceTray`) y, si se aprueban, `DAD-13`…`DAD-15` · `HUD-1`…`HUD-5`, `HUD-7`…`HUD-11` · `NAR-1`…`NAR-8` · `CMB-1`…`CMB-8`, `CMB-10` (castigo por estado en porcentaje) · `PAN-1`…`PAN-6`, `PAN-11` y `PAN-12`…`PAN-14` · UX-D parcial (`UX-18` epílogo, primero con textos de plantilla; la crónica llega en `0.4`), `UX-19`, `UX-20` · `INT-5`…`INT-8`, `INT-10`, `INT-11`, `NAR-10`, `NAR-11`, `NAR-12` (texto libre para lo que tiene sentido), `HUD-13`, `CFG-36`, ~~`CFG-38`~~ ✅ (prompt de imagen editable, excepción del 2026-10-24), ~~`CFG-39`~~ ✅, ~~`CFG-40`~~ ✅, `CFG-42`, ~~`CFG-43`~~ ✅ (interfaz local de imágenes), `CFG-41` (generador de prompts, RAG y LoRA de imágenes), ampliaciones de `PAN-4`, `PAN-6`, `PAN-11`, `PAN-12` · **UX-F** `UX-32`…`UX-34`, `UX-39`, `UX-42` (Leyendas con filtros) · **Marca** UX-G (~~`UX-40`~~ ✅, `UX-41`, diseño de interfaz de la marca, excepción a la regla de las pruebas, usuario, 2026-11-10) · **Población** ~~`REI-118`~~ ✅, ~~`REI-119`~~ ✅, ~~`REI-120`~~ ✅, ~~`REI-121`~~ ✅, ~~`CR-52`~~ ✅ (linajes y rastros) · **Economía y ganadería** ~~`CR-53`~~ ✅, ~~`CR-54`~~ ✅, ~~`CR-55`~~ ✅, ~~`CR-56`~~ ✅, ~~`CR-61`~~ ✅, ~~`CR-62`~~ ✅, ~~`CR-63`~~ ✅, ~~`CR-58`~~ ✅, ~~`CR-59`~~ ✅ · **Conflicto** ~~`CR-65`~~ ✅ (defensa y milicia), `CR-66` (postura), ~~`CR-67`~~ ✅ (intensidad de asaltos), `CR-68` (testigos que juzgan quién muere), `CR-69` (rumores que viajan con quien los vio), `CR-71` (hablar con súbditos) · **Retros** `QA-13`…`QA-25`, ~~`QA-28`…`QA-51`~~ ✅, `QA-52` (intermitente de `avanceDiario`), ~~`QA-53`~~ ✅, ~~`QA-54`…`QA-61`~~ ✅ (retro de la tercera tanda), ~~`QA-62`…`QA-65`~~ ✅ (retro del último tramo), ~~`QA-66`…`QA-70`~~ ✅ (retro de la tercera tanda de `QA-27`), ~~`QA-71`, `QA-72`~~ ✅ (retro del PR #51), ~~`QA-74`…`QA-76`~~ ✅ y `QA-73` 🚧 (retro del PR #50), ~~`QA-77`…`QA-80`~~ ✅ (retro del PR #53), ~~`QA-81`~~ ✅ (retro del PR #54), ~~`QA-82`…`QA-87`~~ ✅ (retro de la ronda `QA-27` del 2026-10-14), ~~`QA-88`, `QA-89`~~ ✅ (retro de los hallazgos de `QA-27`, 2026-10-15), ~~`QA-90`…`QA-93`~~ ✅ (retro del PR #60, 2026-10-17), ~~`QA-94`…`QA-97`~~ ✅ (retro de la ronda tras el PR #60, 2026-10-17), ~~`QA-98`…`QA-100`~~ ✅ (retro de P189-P205, 2026-10-19), ~~`QA-101`…`QA-107`~~ ✅ (proceso de pruebas, 2026-10-19), ~~`QA-108`~~ ✅ (mapa del agente, 2026-10-19), ~~`QA-109`…`QA-111`~~ ✅ (`/opt-tokens` previo al PR, 2026-10-19), ~~`QA-112`…`QA-115`~~ ✅ (retro del PR del proceso de pruebas, 2026-10-19), ~~`QA-116`…`QA-118`~~ ✅ (compactar sin perder, modelo por tarea y escalera de subagentes, 2026-10-19), ~~`QA-119`, `QA-120`~~ ✅ (retro, segunda vuelta, 2026-10-19) · ~~`QA-121`~~ ✅ (sesión directora, 2026-10-19), ~~`QA-122`~~ ✅ (puntos de `/clear`, 2026-10-19), ~~`QA-123`…`QA-130`~~ ✅ (`/opt-tokens` y `/retro` del PR de la ronda `QA-105`, 2026-10-19), ~~`QA-131`…`QA-135`~~ ✅ (`/opt-tokens` y `/retro` del PR de P223-P237, 2026-10-20), ~~`QA-136`~~ ✅ (cada sesión, su rama, 2026-10-20), ~~`QA-137`…`QA-139`~~ ✅ (retro del PR de `opt-ai`, 2026-10-20), `QA-140` 🚧 (falta el archivo de la Deck), ~~`QA-141`~~…~~`QA-154`~~ ✅ (lote 1: retro de pruebas-local y `/opt-tokens`; 151-154, retro del lote 1, 2026-10-20) · ~~`QA-160`…`QA-168`~~ ✅ (`/opt-ai` en la Deck, 2026-10-20) · ~~`QA-169`…`QA-175`~~ (retro del PR de `opt-ai`, 2026-10-20) · la skill `scout-updates` 🚧 (2026-10-20; pasa al `0.7`, Q-22) · ~~`QA-177`…`QA-180`, `QA-182`…`QA-184`~~ ✅, `QA-181` (retro del PR del banco del narrador, 2026-10-21) · ~~`QA-185`…`QA-187`~~ ✅ (retro del PR de la línea, 2026-10-21) · ~~`QA-188`…`QA-190`~~, `QA-191`, ~~`QA-192`~~, `QA-193`, ~~`QA-194`~~ (retro previa al PR de `puerta-pruebas`, 2026-10-21; 191 y 193 en el paso 3.4) · ~~`QA-195`~~, `QA-196`, ~~`QA-197`~~, ~~`QA-198`~~, `QA-199`, ~~`QA-200`~~ (retro del PR de `pruebas-3.3`, 2026-10-22; 196 y 199 en el paso 3.4) · ~~`QA-201`…`QA-204`~~ ✅, `QA-205`…`QA-207` (`/opt-tokens` y retro del PR de la puerta de pruebas, 2026-10-22; 205-207 en el paso 3.4) · ~~`QA-208`…`QA-214`~~ ✅ (`/opt-tokens` y retro del PR de `claude/pruebas-reino`, 2026-10-22) · ~~`QA-215`~~ ✅ (a `main` sin PR con `tools/qa/ci-local.sh` cuando se agota la cuota de Actions, 2026-10-22) · `QA-216`…`QA-221` (`/opt-tokens` y retro del PR de `claude/pruebas-mundo-vivo`, 2026-10-23) · ~~`QA-222`…`QA-227`~~ ✅ (`/opt-tokens` y retro del PR de `claude/imagenes-local`, 2026-10-24) · ~~`QA-228`…`QA-233`~~ ✅ (`/opt-tokens` y retro del PR de `claude/interfaz-imagenes`, 2026-10-25) · `QA-234` (leves del `/code-review` de ese PR) · ~~`QA-235`~~ ✅ (carpeta de difusión y skill `gw-media-content`, 2026-10-25) · ~~`QA-236`…`QA-239`~~ ✅ (retro de la difusión, 2026-10-25) · `QA-240`, ~~`QA-241`…`QA-242`~~ ✅ (retro de las voces, 2026-10-25) · ~~`QA-243`~~ ✅ (asentar el lore de la enciclopedia, 2026-10-26) · ~~`QA-244`~~ ✅ (la historia de la enciclopedia, completa, 2026-10-26) · ~~`QA-274`~~ ✅ (segunda pasada por la enciclopedia, 2026-10-26) · ~~`QA-245`…`QA-248`~~ ✅ (retro del lore de la enciclopedia, 2026-10-25), ~~`QA-272`…`QA-277`~~ ✅ (retro de la segunda pasada por la enciclopedia, 2026-10-26) · ~~`QA-249`…`QA-251`~~ ✅ (opt-tokens de las imágenes, 2026-10-25) · ~~`QA-252`…`QA-255`~~ ✅ (retro de las imágenes, 2026-10-25) · ~~`QA-256`…`QA-258`~~ ✅ (retro de los arreglos de la puerta, 2026-10-26) · ~~`QA-259`…`QA-261`~~ ✅ (retro de `INS-31`, 2026-10-26) · ~~`QA-262`…`QA-265`~~ ✅ (retro de `INS-33`, 2026-10-26) · ~~`QA-268`~~ ✅ 2026-10-26 · ~~`QA-269`~~ ✅ 2026-10-26 · ~~`QA-270`~~ ✅ 2026-10-26 · ~~`QA-266`~~ ✅ 2026-10-26 · `QA-267` (pasos de preparación de la puerta) · ~~`QA-271`~~ ✅ (limpieza, 2026-10-27), `QA-278`, `QA-279` (retro de la limpieza, 2026-11-02), ~~`QA-280`…`QA-284`~~ ✅ (retro de `claude/plan-imagenes`, 2026-11-03), ~~`QA-285`~~ ✅ (PR con `gh` desde la Deck, 2026-11-03), ~~`QA-286`~~, ~~`QA-287`~~ ✅ (retro de `claude/gh-en-la-deck`, 2026-11-03), ~~`QA-290`~~, ~~`QA-291`~~, ~~`QA-292`~~ (retro de la ronda de la puerta, 2026-11-03), ~~`QA-288`~~ ✅ (el Ollama simulado de `ci-local.sh` se para al salir, 2026-11-03), `QA-289` (tiempos y calidad del narrador en la Deck, 🚧), ~~`QA-293`~~ ✅ (P373, preparar un 1v1, 2026-11-04), ~~`QA-294`, `QA-295`~~ ✅ (`/gw-opt-tokens` de la v0.5.0, 2026-11-04), ~~`QA-296`~~ ✅ (retro de la v0.5.0, 2026-11-04), ~~`QA-298`~~ ✅ (preparar una partida de caza con piezas, 2026-11-09), ~~`QA-299`~~ ✅ (heridos en una caza y mochila con hueco, 2026-11-09), ~~`QA-300`~~ ✅ (`dar-reino` que resta, 2026-11-09), ~~`QA-297`~~ ✅ (licencias MIT y CC BY-NC-SA 4.0, 2026-11-05), `QA-301`…`QA-305` (retro y `/gw-opt-tokens` del paso 3.4 de la puerta, 2026-11-10), ~~`QA-306`~~ ✅ (`/gw-opt-ai` por umbral, 2026-11-11), ~~`QA-307`…`QA-310`~~ ✅ (`/gw-opt-ai` de la ronda local del narrador, 2026-11-11), `QA-326` (`/gw-opt-ai` de la ronda local 2 y la noche de imágenes, 2026-11-12), ~~`QA-311`, `QA-312`~~ ✅ (`/gw-opt-tokens` del PR de `claude/pedido-mapa`, 2026-11-11), ~~`QA-313`…`QA-316`~~ ✅ (retro de `claude/pedido-mapa`, 2026-11-11), ~~`QA-317`…`QA-321`~~ ✅ (retro y `/gw-opt-tokens` de los lotes F-I, 2026-11-11), ~~`QA-322`, `QA-323`~~ ✅ (`/gw-opt-tokens` de las tandas 117-118, 2026-11-11), ~~`QA-324`, `QA-325`~~ ✅ (retro de las tandas 117-118, 2026-11-11), ~~`QA-327`…`QA-331`~~ ✅ (RAG medible para el GVE, excepción de la usuaria, 2026-11-13), ~~`QA-336`~~ ✅ (forma del JSON del GVE e `indice_hash`, 2026-11-14), `QA-338` (tanda 1 del GVE 0.2: seis JSON del RAG en la Deck, la lanza la usuaria), ~~`QA-344`~~ ✅ (tanda del GVE 0.2: R10, R1 y R2 en `logs/gve/0.2/<id>/`, corrida en la Deck, 2026-11-14), ~~`QA-351`~~ ✅ (tanda del GVE 0.2b: R5 híbrida y R7 bge-m3, corrida en la Deck, 2026-11-15), `QA-358`…`QA-361` (pedido del GVE T9-T12: sin red, banco de narración, mandos del narrador y bge-m3 por defecto, 2026-11-15), `QA-544` (GVE T13: umbral de «poco anclado» 0,53, 2026-11-27), `QA-545` (GVE T14: forma de la consulta, R9, 2026-11-27), ~~`QA-332`…`QA-334`~~ ✅ (`/gw-opt-tokens` de la v0.6.0, 2026-11-14), ~~`QA-335`~~ ✅ (retro de la v0.6.0, 2026-11-14), `QA-337` (escenario con el Poste del Clan Serhu visitado, para P184; retro del lote J), ~~`QA-339`~~ ✅ (calentar el narrador al abrir la partida; primera palabra 25 → 12 s en la Deck, 2026-11-15), `QA-340`, ~~`QA-341`~~ ✅ (`/gw-opt-ai` de las rondas 5 de `QA-289` y local 2, 2026-11-14), `QA-342`, `QA-343` (`/gw-opt-tokens` de `QA-289`, 2026-11-14), ~~`QA-345`, `QA-346`~~ ✅ (retro de `claude/narrador-tiempos`, 2026-11-14), ~~`QA-347`~~ ✅, ~~`QA-348`~~ ✅ (`/gw-opt-ai` de la tanda de `QA-340`, 2026-11-15), ~~`QA-353`~~ ✅ (comprobación real pendiente en la Deck), `QA-354`…`QA-357` (`/gw-opt-ai` del grupo 3, 2026-11-15), `QA-501`, `QA-502`, ~~`QA-503`~~ ✅ (`/gw-opt-ai` del grupo 5, 2026-11-16), `QA-504`, ~~`QA-505`~~ ✅, `QA-506`, `QA-507` (`/gw-opt-ai` de la comprobación del grupo 5, 2026-11-17), ~~`QA-508`~~ ✅, ~~`QA-509`~~ ✅, ~~`QA-510`~~ ✅ (`/gw-opt-ai` de la tanda de comprobación, 2026-11-17), ~~`QA-512`~~ ✅, ~~`QA-513`~~ ✅, ~~`QA-514`~~ ✅ (`/gw-opt-ai` de la ronda local 2, tandas L1-L3, 2026-11-19), ~~`QA-515`~~ ✅ (revisión de bloque de la ronda local 2, 2026-11-19), ~~`QA-516`~~ ✅ (P479 y P482, nombre de pila de un conocido, 2026-11-19), ~~`QA-517`~~ ✅ y ~~`QA-518`~~ ✅ (`/gw-opt-ai` de la tanda L4, 2026-11-19), ~~`QA-519`~~ ✅ (P494, ronda local 2, 2026-11-20), ~~`QA-530`~~ ✅ (lote P472, P483, P484 y P485 de la puerta, 2026-11-25), ~~`QA-531`~~ ✅ (lote P266, P273 y P486 de la puerta), ~~`QA-520`~~ ✅ (retro de la ronda local 2, barrido de `iaRegistro.ts`, 2026-11-20), ~~`QA-521`~~ ✅ (`/gw-opt-ai` de la ronda local 3, 2026-11-20), ~~`QA-522`~~ ✅ (casos RAG con bge-m3, 2026-11-21), `QA-523`, `QA-524`, ~~`QA-525`~~ ✅, ~~`QA-526`~~ ✅ (`/gw-opt-ai` de la ronda local 3, L3-L5, 2026-11-21), `QA-527` (activar los controles de front de la v0.9.0 del flujo: tokens, Playwright, accesibilidad y capturas; usuaria, 2026-11-24), `QA-553` (turno de GPU de `grun`, Petición gvsd `P-m02eeb`, 2026-12-08), `QA-554` (GVE T16, lore embebido con tipo y etiquetas, Petición gvsd `P-kx8mks`, 2026-12-24), `QA-555` (material de Ulkha y Gistera para redes, Petición gvsd `P-1pc2qm`, 2026-12-25), `QA-556` (partida grabada para el vídeo, Petición gvsd `P-ra72w0`, 2026-12-25), ~~`QA-557`~~ ✅ (la promesa de Gorhorn en el canon, Petición gvsd `P-8x3z4q`, 2026-12-25), `CFG-44` (tema oscuro de Tarkor en la interfaz local de imágenes, Petición gvsd `P-ww0pzr`, 2026-12-08), ~~`QA-352`~~ ✅ (`marca-hallazgo.py`, cierre de las pruebas), ~~`QA-349`, `QA-350`~~ ✅ (`/gw-opt-tokens` y retro de la ronda de la nube, 2026-11-15), ~~`QA-363`~~ ✅ y `QA-362` (retro de la v0.7.0 del flujo, 2026-11-16), ~~`QA-511`~~ ✅ (retro de la v0.8.0 del flujo, 2026-11-18), ~~`QA-364`…`QA-366`~~ ✅ (`/gw-opt-tokens` de `UX-41`, 2026-11-16), ~~`QA-367`, `QA-368`~~ ✅ (retro de `UX-41`, 2026-11-16), ~~`QA-370`~~ ✅ (`ver.py` para la entrada de una tarea, 2026-11-16) · **De la ronda `QA-27`** (usuaria, 2026-10-13): `REI-122` (permiso para fundar), `ZON-88` (peligro en el aviso de salida), `ZON-89` (fauna y flora en fichas pequeñas), `HUD-14` (aviso de la Enciclopedia) · **Pruebas** `QA-27` (ronda jugando, 2026-10-09) y `ZON-87` (puntos fijos según la ilustración) · **Idiomas** IDI-A (`IDI-1`…`IDI-4` y `IDI-13`, base de i18n y términos de las lenguas del mundo, excepción a la regla de las pruebas, usuaria, 2026-11-05) | **Imágenes:** bloques A-D del plan por fases (rama `claude/imagenes-por-fases`, sin fusionar), `IMG-3`, `IMG-6`, `IMG-11`, `IMG-20`, `IMG-25`, `IMG-59`, hechas ✅: `IMG-4`, `IMG-5`, `IMG-14`…`IMG-19`, `IMG-21`…`IMG-24`, `IMG-27`…`IMG-33`, `IMG-65` (imágenes de lo nuevo: ganado Murgol, Corretolvas, Canizor, Cuernahoja y construcciones de defensa) · **Mapas:** hechas ✅: `MAP-1`…`MAP-9`, `MAP-14`, `MAP-16`…`MAP-18`, `MAP-19` 🚧, `MAP-20` · **Voces:** `VOZ-1`…`VOZ-3` (traer `galivelop-voice-generator`, fin de la pausa) |
| **`0.4` Cristal Helado** | Viaje largo entre regiones, Cristal Helado jugable | **CR Fase 7:** IA (cola con prioridades, Escriba, Cronista, Árbitro, epílogo) y `CR-41` (rumores falsos o deformados) | **Zona** Z-E (hora del día, cámara, `ZON-72` viaje entre zonas) · `ATM-1`, `ATM-2` (tema por región), `ATM-6` · `PAN-8`…`PAN-10` · `MOD-15`…`MOD-19` · `INT-12` (epílogo con la crónica) · `CFG-37` · `CR-57` (monturas) · `CR-60` (ingresos pasivos) · `CR-64` (todo viaja de verdad: expediciones, caravanas, patrullas, migraciones, llegadas… como viajeros en el mapa) · `CR-70` (Centro de Control y mensajeros) · **Idiomas** `IDI-5`, `IDI-6` (migrar los textos de interfaz y backend), `IDI-14` (glosario del mundo) | **Imágenes:** bloques E y F, `IMG-1`, `IMG-2`, `IMG-9`, `IMG-7`, `IMG-8`, `IMG-10`, `IMG-12`, `IMG-13`, `IMG-60` (Cristal Helado) · **Mapas:** `MAP-11`, `MAP-12`, `MAP-21` (Cristal Helado) · **Voces:** `VOZ-4`…`VOZ-6`, `VOZ-12` (Cristal Helado) |
| **`0.5` Ciénaga Troncal** | Oficios y Maestros Goshg, zonas de la Ciénaga | **CR Fase 8:** pulido, simulaciones largas, exportar leyendas | **Zona** Z-F · **Reino** R-F (plano, red de producción) · resto de `MOD-10`…`MOD-14`, `MOD-20`…`MOD-34` · UX-E (`UX-21`…`UX-23`, `UX-25`, `UX-27`, `UX-28`) · **Idiomas** `IDI-7` (contenido con idioma) | **Imágenes:** bloque H, `IMG-61` (Ciénaga Troncal) · **Mapas:** `MAP-13`, `MAP-22` · **Voces:** `VOZ-7`, `VOZ-8`, `VOZ-13` |
| **`0.6` Margen y Meseta** | Berig entero, control de escuadrones | Pesos y presupuesto ajustados con Berig entero | `BAS-2` completo y `BAS-4` (iconos y tokens), `BAS-6` · `ATM-3`…`ATM-5`, `ATM-7`, `ATM-8` · `PRE-1`, `PRE-2`, `PRE-4`, `PRE-6`, `PRE-7` · resto de `CFG` (`CFG-10`…`CFG-12`, `CFG-15`…`CFG-19`, `CFG-21`…`CFG-24`, `CFG-27`, `CFG-29`…`CFG-32`) · `ZON-21` (modo daltónico del mapa, con `CFG-29`) · **Idiomas** `IDI-8` (narrador e IA por idioma) | **Imágenes:** bloque G (`IMG-26`, con GVIG), `IMG-62` (Margen y Meseta) · **Mapas:** `MAP-15`, `MAP-23` · **Voces:** `VOZ-9`, `VOZ-10`, `VOZ-14` |
| **`0.7` Beta de Berig** | **Fase única de pruebas** (decisión de la usuaria, 2026-10-02): pasada de juego completa por todo lo implementado desde el `0.1` — retoma el guion y los hallazgos pendientes de [`fase-g-0.1-hallazgos.md`](../records/fase-g-0.1-hallazgos.md) — y arreglo de lo que salga · Instalador, narrador afinado, curvas dinámicas, rendimiento · `CMB-9` (tope de combatientes de 4 a 6-8) | Destilar un cronista propio desde los ejemplos capturados | `CFG-7`, `CFG-8` nativos con Tauri · `CFG-25` y **Sonido** `SON-1`…`SON-6` · `QA-1`…`QA-7` completo · `QA-26` (cifras provisionales) · **QA de las pruebas** `QA-176` (skill `gw-scout-updates`), ~~`QA-532`~~ ✅, `QA-533`…`QA-539` (propuestas aprobadas de herramientas y flujo de pruebas), ~~`QA-540`~~ ✅, `QA-541`…`QA-543` (retro del PR de QA-532), `QA-550` (retro de la actualización a v0.10.0) · `QA-551` (retro de la actualización a v0.10.2) · `QA-552` (camino a `main` por rama de versión) · **Idiomas** IDI-C (`IDI-9`…`IDI-12`, el juego en inglés) | **Voces:** `VOZ-11` · la partida completa de la Beta comprueba imágenes, mapa y voces de toda Berig y su rendimiento en la Deck |
| **`1.0` Vaelira** | Segundo continente | Legado entre partidas, si se aprueba (D-8 del Cronista) | el tema de atmósfera de cada región de Vaelira | `IMG-63` (Vaelira) · `MAP-10`, `MAP-24` · `VOZ-15` |
| **`1.1` Personaje propio** (usuaria, 2026-11-05: pasa detrás de Vaelira) | Creación completa, punto de inicio por raza | Sucesos fundacionales por origen del personaje; trasfondo del personaje con el Cronista (🧭 vía b) | `UX-15`, `UX-17` (asistente de nueva partida) · `PRE-3`, `PRE-5` · `UX-26` (primeros pasos) · `CR-72` (nombres por raza, `D-11`) · **Idiomas** `IDI-15` (🧭 entender una lengua según la raza) | `IMG-64` (retrato del personaje propio por raza) · `MAP-25` (puntos de inicio por raza) · `VOZ-16` (voz del personaje propio) |

### Dependencias que mandan el orden

```mermaid
flowchart LR
  CR1[CR Fase 1<br/>Libro de Sucesos] --> CR2[CR Fase 2<br/>Mundo por partida]
  CR2 --> CR3[CR Fase 3<br/>Motor sin IA]
  CR3 --> CR4[CR Fase 4<br/>Etiquetas · aprobación · recuerdos]
  CR3 --> CR5[CR Fase 5<br/>Conocimiento y rumores]
  CR1 --> CR6[CR Fase 6<br/>Memoria del narrador]
  CR4 --> CR7[CR Fase 7<br/>IA]
  CR5 --> CR7
  CR6 --> CR7
  BAS5[BAS-5<br/>partir GameView] --> UXB[UX-B<br/>estado único]
  UXB --> UXC[UX-C<br/>capas y orden]
  BAS7[BAS-7<br/>salidas] --> UXC
  UXC --> ZC[Zona Z-C<br/>mapa fuera del modal]
  HUD6[HUD-6<br/>notificaciones] --> CR5
  MOD1[MOD-1<br/>ModalShell] --> MODS[MOD-10…34 · modales de Reino]
  DAD7[DiceTray] --> ZON42[ZON-42<br/>encuentro con tirada]
  CR7 --> UX18[UX-18<br/>epílogo con crónica]
  CFG14[CFG-14<br/>animaciones] --> ATM[ATM · efectos]
```

Reglas que salen del gráfico:
1. **Nada del Cronista sin la Fase 1**, y nada que decida por partida sin la Fase 2.
2. **`BAS-5` (partir `GameView.tsx`) antes de tocar el estado de la partida** (UX-B) y antes de
   sacar el mapa del modal (Z-C).
3. **El gestor de capas (UX-C) antes de que el Cronista empiece a avisar de sucesos**: si no, los
   rumores y consecuencias se amontonarían como hoy los modales.
4. **La IA (CR Fase 7) va al final** de su pista: todo lo anterior funciona sin ella.
5. **Continuo, en cada hito:** `QA` del roadmap de front, `ZON-80`…`ZON-86` (técnica del mapa) y
   las pruebas de `roadmap-cronista.md` § 18 acompañan a la fase que tocan; no son una fase aparte.

### Orden dentro de cada hito

1. **Arreglos** que afectan a lo que se va a verificar.
2. **Bases** (datos, estado, componentes) que el resto del hito necesita.
3. **Mecánica de juego** del hito.
4. **Mundo vivo** que la acompaña.
5. **Interfaz** de todo lo anterior.
6. **Pasada de juego completa** con el guion del hito y etiqueta.


---

## `0.1` — Llanuras estable ▶

**Roadmaps temáticos en este hito:** arreglos de UX, tiradas, Reino y legibilidad del mapa de zona; Libro de Sucesos mínimo. Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


Regla del hito: **congelación de funcionalidades nuevas grandes**. Solo entra lo que hace falta
para que la partida en Las Llanuras sea sólida.

### Verificación jugando
- **Pasada de juego completa con Gorhorn** siguiendo un guion (primer turno y Gistera, zona y
  movimiento, caza en solitario y en grupo, cadáveres, recolección de cada oficio, combate con
  muerte y renacer, compañeros, Reino: fundar, construir, producir, taller con trabajador,
  diplomacia, mercado). Cada fallo se apunta y se arregla dentro del hito. **[P]**
- Lo que quedó sin verificar de Alpha 0: Goirnos al saquear un humanoide, Taller con trabajador,
  la ficha de flora (`44f8ba3`), la vida tras el golpe (`15d6ec2`), expediciones. **[H]**

### Huecos que se notan al jugar
- **Súbditos del Reino, versión mínima** (F9-7): llegada de pobladores desde la población de su
  raza cuando hay vivienda, comida y agua. Primera pieza de la propuesta de población. 🧭 Revisar
  antes la propuesta en `propuestas-lore.md`. **[A]**
- **El mundo vivo, visible:** noticias en el registro cuando una expedición vuelve, es
  interceptada o hay bajas, y cuando cambia la relación entre facciones. **[P]**
  Se construye sobre el Libro de Sucesos mínimo (`CR-1`…`CR-4` de
  [roadmap-cronista.md](roadmap-cronista.md)) para no hacerlo dos veces. 🧭 Si se prefiere no
  adelantarlo, la Fase D se hace como estaba y el Libro entra en `0.2`.
- **Migrar `worldAgenda.ts`** (conflicto fijo Serhu+Concordia contra Helsig+Goshg) a las
  `FactionRelation` reales. **[A]**
- **Maestro de diplomacia** (H-5, mitad hecha: ya sube por negociación). 🧭 Quién enseña y dónde. **[A]**

### Robustez
- ~~**Versión visible y grabada en cada partida**~~ ✅ `bf473bc` **[A]**
- ~~**Partidas que sobreviven a una actualización:**~~ ✅ `0bc4867` (`sync-item-catalog`). copias de objetos con estadísticas antiguas
  (reequilibrio del 2026-09-29), ofertas persistidas sin campos nuevos, migraciones al arrancar. **[P]**
- **Test intermitente de combate múltiple** (registro de deuda, 2026-09-29): causa raíz. **[H]**
- **Integración continua en verde**: la CI de GitHub lleva en rojo desde que existen los tests con
  Postgres real; le falta el servicio de base de datos. **[H]**

### Rendimiento
- **Latencia real por turno en la Steam Deck** y objetivo fijado. **[A]**

**Hecho cuando:** el guion completo se juega de principio a fin sin bloqueos, la suite está verde
en CI, y la latencia está medida. Se etiqueta `v0.1.0-alpha`.

---

## `0.2` — Facciones vivas

**Roadmaps temáticos en este hito:** Cronista fases 2, 3 y 5 (mundo por partida, motor de sucesos, rumores y Leyendas); configuración básica, estado único y capas de UX; mapa de zona Z-B…Z-D. Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


- **Economía de supervivencia de facción**: almacén con tope por edificios, agua obligatoria,
  comida y producción activa, sueldos en Goirnos, cascada de declive hasta la extinción.
  Propuesta en `propuestas-lore.md`, 🧭 números por decidir. **[A]**
  Dato de partida (2026-09-29): con la regla actual, el Clan Serhu (500 soldados, 150 trabajadores)
  pierde riqueza cada día hasta quedarse en 0 para siempre; el equilibrio de sueldos y rendimiento
  tiene que salir de este hito. **[H]**
- **IA de decisión de facción** según la Inteligencia de su líder (`liderNpcId`): construir,
  expandirse, pactar, declarar la guerra, lanzar expediciones. Las carencias de supervivencia son
  sus disparadores. **[A]** → ~~`CR-34`~~ ✅ 2026-10-05 (y ~~`CR-35`~~ ✅; construir `CR-36`, guerra contra el Reino `CR-37` y
  territorios y expansión `CR-39` van al `0.3`).
- **Motor de eventos de mundo unificado**: eventos discretos que alimentan relaciones, lore y
  misiones; función pura llamada desde el turno y desde `worldTick`. **[A]**
  Diseño completo en [roadmap-cronista.md](roadmap-cronista.md) § 7 (reacciones, consecuencias
  aplazadas, narrador de fondo); requiere antes el mundo por partida (Cronista, Fase 2).
- **Misiones secundarias por motor** en vez de por el LLM (momento de revisitar la fusión de los
  tres `pending*Offer`). **[A]** → ~~`CR-40`~~ ✅ 2026-10-05 (fusión de `pending*Offer` descartada: ADR 0001).
- **IA de combate NPC, tramo Inteligencia 20+**: retirada (decidida: huida inmediata con tirada),
  concentrar ataques en el mismo objetivo y órdenes de un capitán. **[A]** → ~~`CR-44`~~ ✅ 2026-10-05 (moral y
  retirada para todo NPC con mente) y ~~`CR-45`~~ ✅ 2026-10-05 (capitán y ataques concentrados).
- **Comercio de volumen Reino↔facción**: todo el catálogo, según el origen del objeto y el oficio
  de los NPC por raza y región. **[A]** → ~~`CR-47`~~ ✅ 2026-10-05 (fórmula decidida por la usuaria el 2026-10-05:
  Mercado con órdenes permanentes, caravanas del Reino y precio unidad a unidad).
- ~~Expediciones: que se vean en el mapa de mundo.~~ **[P]** → ~~`CR-46`~~ ✅ 2026-10-05.
- ~~Pasada de rendimiento del `worldTick` con el motor completo.~~ **[P]** → ~~`CR-48`~~ ✅ 2026-10-05 (ya es el avance diario: `CR-7`).

## `0.3` — Reino profundo

**Roadmaps temáticos en este hito:** Reino R-B…R-E; Cronista fases 4 y 6 (etiquetas, aprobación, recuerdos, memoria del narrador); `DiceTray`, HUD, narración y combate; base de idiomas (IDI-A); generadores: imágenes (`roadmap-imagenes.md`, bloques A-D), mapas (`roadmap-mapas.md`, `MAP-19`, `MAP-20`) y voces (`roadmap-voces.md`, `VOZ-1`…`VOZ-3`). Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


- **Población y reproducción al estilo Medieval Dynasty**, a tiempo real de juego: parejas, crías
  que crecen, vejez, muerte y marchas. Propuesta en `propuestas-lore.md`. 🧭 Edad adulta y vida de
  Goirntes, Nabieus y Faerus. **[A]**
- **Ganadería**: oficio de ganadero por raza y región y un corral por especie (Murgol, Corretolvas,
  Canizor, Cuernahoja; nunca el Corredor de Cauce). Propuesta en `propuestas-lore.md`. **[A]**
- Estaciones de recolección sin oficio (Leñera, Cantera, Fibrería), si hacen falta. **[P]**
- Edificios de defensa (empalizada, torre de vigía, foso) para los Cuarteles de Guerra. **[P]**
- Postura de compañero en combate (agresivo, defensivo, capturador, clemente). **[A]**
- **"Charlar con NPC" enriquecido** (Franja 4 del plan Interactuar): lore, reclutar e interrogar
  tras Clemente. 🧭 Falta la especificación. **[A]**

## `0.4` — Berig abierto: Cristal Helado

**Roadmaps temáticos en este hito:** Cronista fase 7 (IA); mapa de zona Z-E; tema por región; generadores: imágenes (bloques E y F, `IMG-60`), mapas (`MAP-11`, `MAP-12`, `MAP-21`) y voces (`VOZ-4`…`VOZ-6`, `VOZ-12`). Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


- **Viaje largo entre regiones** desde el mapa de mundo. 🧭 Hoy aparcado (la habilidad Viajar
  exige montura): decidir si se viaja a pie o se implementan antes las monturas. **[A]**
- **Cristal Helado jugable**: `ZonePoint` y grupos de fauna, recorrido de sus zonas, Maestros
  Helsig. **[A]**
- Sembrar la Casa de curas Helsig y el Obrador de piedra Serhu cuando existan sus Maestros. **[H]**

## `0.5` — Ciénaga Troncal

**Roadmaps temáticos en este hito:** Cronista fase 8; mapa de zona Z-F; Reino R-F; resto de modales y UX-E; generadores: imágenes (bloque H, `IMG-61`), mapas (`MAP-13`, `MAP-22`) y voces (`VOZ-7`, `VOZ-8`, `VOZ-13`). Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


- Los Maestros Goshg (los oficios de la Ciénaga ya existen) y un oficio de resina, para que sus
  talleres del lore sean edificios. **[A]**
- Edificios de facción Goshg en `campamento-goshg-interior`. **[H]**
- Zonas, fauna y recorrido de la región. **[A]**

## `0.6` — Margen Silencioso y Meseta del Orden

**Roadmaps temáticos en este hito:** iconos y tokens, atmósfera, pantallas previas, resto de Configuración; generadores: imágenes (bloque G, `IMG-62`), mapas (`MAP-15`, `MAP-23`) y voces (`VOZ-9`, `VOZ-10`, `VOZ-14`). Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


- Zonas, fauna, oficios y Maestros de las dos regiones (Keseg Sael, Feg Tusha, Concordia de
  Hierro, Los del Obelisco). **[A]**
- Opcionales de las fichas aprobadas: interior del Archivo del Refugio, `ZonePoint` del Jakut. **[A]**
- **Control de escuadrones** (patrullar, explorar), si el mundo vivo lo pide. **[A]**

## `0.7` — Beta de Berig

**Roadmaps temáticos en este hito:** resolución y ventana nativas con Tauri, sonido, calidad (`QA`), cronista propio destilado; voces (`VOZ-11`) y la comprobación de imágenes, mapa y voces de toda Berig. Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


- **Instalador** (investigación en [20-instalador-distribuible.md](../arquitectura/20-instalador-distribuible.md); carpeta e icono del AppImage, en su sección 7). **[A]**
- **Narrador local afinado** (guía en [fine-tuning-ia-local.md](../ia/fine-tuning-ia-local.md)):
  dataset de partidas reales, con el vocabulario del lore actual ("brillo de aurora", Holdo…). **[A]**
- **Curvas dinámicas** (§ 9 del diseño X4): pasada de *grounding* sobre movimiento en zona,
  oficios, talento y energía antes de diseñar nada. **[A]**
- Rendimiento aceptable en la Steam Deck con Berig entero. **[A]**
- **El juego en inglés**: interfaz, contenido y narrador (fase IDI-C de [roadmap-idiomas.md](roadmap-idiomas.md)). **[A]**

**Hecho cuando:** Berig se juega entero con Gorhorn, en español y en inglés; se etiqueta
`v0.7.0-beta`. Berig estable = quitar la etapa.

## `1.0` — Vaelira (DLC)

**Roadmaps temáticos en este hito:** generadores: `IMG-63`, `MAP-10`, `MAP-24`, `VOZ-15`.

Segundo continente: Kelife, Kalisar, Jusaly, Ilvenar y sus cuatro personajes. Fuera de juego hasta
que Berig sea estable.

## `1.1` — Personaje propio

**Roadmaps temáticos en este hito:** asistente de nueva partida (`UX-15`), creación de personaje (`PRE-3`, `PRE-5`), primeros pasos (`UX-26`); trasfondo con el Cronista; generadores: `IMG-64`, `MAP-25`, `VOZ-16`. Ver [Mapa de roadmaps](#qué-entra-en-cada-hito).


Decisión de Álvaro (2026-09-29): poder jugar con un personaje creado desde cero, no solo con
Gorhorn. La usuaria la pasó detrás de Vaelira el 2026-11-05 (antes iba en el `0.7`, antes de la
Beta): cada raza necesita su región jugable como punto de inicio, y con Vaelira ya están todas. 🧭 Si
entran también las razas de Vaelira o solo las de Berig se decide al llegar. El backend ya conserva una vía de "partida custom" de antes
de restringir el juego a Gorhorn (`routes/saves/creation.ts`); se parte de ahí.
- **Creación completa:** nombre, raza de Berig (Goirntes, orcos con su variante de clan y región,
  Nabieus, Faerus), clase respetando sus restricciones de raza, reparto de atributos, origen y
  motivación. **[A]**
- **Punto de inicio por raza y región**, con su introducción narrativa propia y su kit inicial
  (equipo, habilidades de clase y raciales, oficio de partida si procede). **[A]**
- **Reputación inicial** con las facciones según el origen elegido (un Faerus de Kegi no empieza
  igual con el Clan Serhu que un orco Serhu). **[A]**
- Enciclopedia y narrador sin suposiciones de "eres Gorhorn": revisar textos, prompts y fragmentos
  del RAG que den por hecho su historia. **[P]**
- 🧭 Puntos de atributo y límites, orígenes permitidos por raza, y si Gorhorn se queda como
  personaje de inicio rápido. **[A]**
- 🧭 **Trasfondo del personaje** (idea de Álvaro, 2026-09-29, se diseña al llegar a este hito): dos
  vías. (a) El juego genera el trasfondo automáticamente a partir de raza, origen y clase. (b) El
  jugador da sus datos y la IA local (o un motor aparte) redacta un trasfondo mínimo coherente con
  el canon. **[A]**

---

## Continuo: lore y documentación

- **Rondas de OpenCode** con la capa `canon-opencode/`. Primera prueba de control pendiente:
  `FAUNA margen`, `ITEMS llanuras` y `EVENTOS` orco, con HUECOS → ESCRIBE → REVISA. **[A]**
- **Propuestas SIN REVISAR** en [propuestas-lore.md](../borradores-opencode/propuestas-lore.md):
  población y reproducción, supervivencia de facción, ganadería, Dessa/Yerin/Riko como NPC. **[A]**
- `jakut-ger-interior`: interior (ciudadela) del Jakut Ger de los Feg Ger. 🧭 Qué hay dentro. **[H]**
- `razas.md` y `personajes.md` siguen hablando de "8 razas jugables" y "pregenerados"; solo
  Gorhorn es jugable. **[H]**
- Revisar la incoherencia de distancias: Karot Veku a ~110 km del Cruce en el mapa de Azgaar y a
  18-25 km en el grafo del juego. **[A]**
- `ampliar lore` de Las Llanuras: parado en la zona 15-17 (ver
  [ampliar-lore-checklist.md](../records/ampliar-lore-checklist.md)). **[A]**
- Tras cada cambio de lore: fragmentos del RAG (`loreChunks.ts`) al día y `./actualizar-mundo.sh`
  en local. **[P]**
- Documentación: convención "estado arriba, historial abajo" en el resto de `mecanicas/` y
  `rpgtarkor/`. **[P]**
- Registros: pasar las entradas cerradas de `revisar-partida-hallazgos.md`,
  `checklist-pruebas-juego.md` y `deuda-tecnica-hallazgos.md` a `archivo/`. **[P]**
- Prompts de imagen por nivel de Ayuntamiento y Cuartel, con los huecos de parcela (los genera y
  sube Álvaro). **[A]**

---

## Aparcado a propósito

No son fallos. Se retoman cuando cambie su condición.

| Qué | Por qué espera |
|---|---|
| Multijugador (`/multijugador` es un marcador de posición) | Hasta que el modo en solitario esté maduro |
| Tirada real de `comerciablePct` / `cortejablePct` | Solo avisos narrativos; falta diseñar la tirada |
| `percepcionPasivaFor` sin llamador | Sin diseño que la use |
| Fase 4 de clases (`RETIRAR`, cifras de `AUMENTO`/`DEBILIDAD`/`CURAZION`) | Álvaro rellena números en `clases.md` a su ritmo |
| Armas y armaduras marcadas "PENDIENTE DE IMPLEMENTAR" en `worldCatalog.ts` | Sin receta de crafteo |
| `saquito-arena-iman`: efecto protector en Las Agujas Imán | El crafteo existe; falta el efecto |
| `silbato-hueso-caza` | Sin diseño |
| PNG reales de banners de clase | Sin proveedor de imagen para esa categoría |
| Clemencia de enemigo y duelos de honor | Espera a la IA de combate NPC (`0.2`) |
| Sub-combates fragmentados (>4 contra 4) huérfanos si el servidor cae a mitad | Reverificar con `caza.integration.test.ts` |
| Dessa, Yerin y Riko como NPC | Hasta que Álvaro escriba su lore |
| Partir el bloque de combate múltiple de `turnResolution.ts` | Muy entrelazado; solo si frena algo |

---

## Preguntas abiertas para Álvaro

1. **Propuesta de población** (bloquea los súbditos de `0.1`): ¿vale la llegada de pobladores tal
   como está propuesta?
2. **Maestro de diplomacia**: ¿quién lo enseña y dónde?
3. **Gorhorn y los Goshg**: `clanes-orcos.md` dice "sin conexión previa"; `personajes.md` y
   `cronologia.md` dicen que de joven trabajó para tribus orcas de la ciénaga. ¿Cuál se queda?
4. **Viaje largo** (bloquea `0.4`): ¿a pie, o monturas primero? Las monturas ya tienen tarea en el `0.4` (`CR-57`).
5. ~~**Números de la economía de supervivencia**~~: decididos por la usuaria el 2026-10-06 (Fase D del `0.3`, `CR-53`, `CR-54`). ~~Fórmula del comercio de volumen~~: decidida por la usuaria el 2026-10-05 (`CR-47`).
6. **Edad adulta y esperanza de vida** de Goirntes, Nabieus y Faerus (bloquea `0.3`).
7. **Personaje propio** (bloquea `1.1`): puntos de atributo, orígenes permitidos por raza y si
   Gorhorn se queda como inicio rápido.
8. **Libro de Sucesos en `0.1`** (mapa de roadmaps): ¿se adelanta como soporte de la Fase D o
   espera a `0.2`?
9. **Decisiones del Cronista** D-1…D-10 (`roadmap-cronista.md` § 20): cada una tiene valor por
   defecto; bloquean solo si se quiere cambiar ese valor.
10. **Decisiones de interfaz** marcadas 🧭 en `roadmap-front.md`, `roadmap-front-ux.md`,
    `roadmap-front-zona.md` y `roadmap-front-reino.md`: la más urgente es dónde vive el mapa de
    zona (`ZON-1`, entra en `0.2`).
11. **Objetivo de turno** (Fase F del `0.1`): medida en la Steam Deck el 2026-11-14 (total 29,0 s de mediana, 44,7 s p90);
    ¿qué objetivo se fija con esas cifras?
12. **Bandas de verdad, parte 49c del Cronista** (`0.2`): espera una propuesta de lore de Álvaro.
13. **Cierre del `0.1` y del `0.2`**: las etiquetas `v0.1.0-alpha` y `v0.2.0-alpha` las sube Álvaro desde su máquina;
    además, para el `0.1` la población (pregunta 1, súbditos de la Fase E) y para el `0.2` `ZON-1` (pregunta 10: Z-C y,
    con ella, `UX-14`).
