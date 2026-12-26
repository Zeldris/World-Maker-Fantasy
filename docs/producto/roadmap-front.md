# Roadmap de front — Tarkor

**Creado:** 2026-10-01. **Revisión 2 (mismo día):** pasada completa archivo por archivo de
`frontend/src` — las 7 páginas, los 30 modales, los paneles del cajón y las 5 secciones de Reino, `index.css`, los hooks
de flujo — más capturas reales de inicio, mundo y personaje.
**Relación con el roadmap principal:** complementario a [21-roadmap.md](21-roadmap.md). No rompe la
congelación del hito `0.1`: los bloques marcados **«arreglo»** son correcciones que encajan en
`0.1`; el resto entra en los hitos que decida Álvaro.

**Documentos hermanos:** [Reino](roadmap-front-reino.md) · [Mapa de zona](roadmap-front-zona.md) ·
[Experiencia de usuario: flujos, orden y bloqueos](roadmap-front-ux.md) ·
[Cronista: historia viva de la partida](roadmap-cronista.md).
**Orden y hito de cada fase:** lo fija el [mapa de roadmaps](21-roadmap.md#mapa-de-roadmaps) del
roadmap general; la tabla de § 15 de este documento queda como referencia de prioridades internas.

**Cómo se usa** (mismo convenio que el roadmap principal):
- Al cerrar un punto se tacha aquí con su commit.
- **🧭 = decide Álvaro antes de empezar.**
- Origen: **[A]** pedido o decidido por Álvaro · **[H]** hallazgo verificado en código ·
  **[P]** propuesta de Claude.
- Esfuerzo orientativo: **S** (horas) · **M** (1-2 días) · **L** (varios días).
- Cada punto lleva un identificador (`CFG-3`, `DAD-7`, `MOD-12`…) para poder citarlo en commits y
  en los registros.

## Índice

0. [Restricciones](#0-restricciones-que-manda-todo-lo-de-abajo)
1. [Diagnóstico general](#1-diagnóstico-general)
2. [Menú de Configuración](#2-menú-de-configuración-cfg--prioridad-máxima-a) — `CFG`
3. [Base técnica del diseño](#3-base-técnica-del-diseño-bas) — `BAS`
4. [Sistema de tiradas de dados](#4-sistema-de-tiradas-de-dados-dad) — `DAD`
5. [Sistema de modales](#5-sistema-de-modales-mod) — `MOD`
6. [Revisión modal por modal](#6-revisión-modal-por-modal) — `MOD-xx`
7. [Revisión panel por panel](#7-revisión-panel-por-panel-pan) — `PAN`
8. [HUD y dinamismo de partida](#8-hud-y-dinamismo-de-partida-hud) — `HUD`
9. [Narración y registros](#9-narración-y-registros-nar) — `NAR`
10. [Combate](#10-combate-cmb) — `CMB`
11. [Atmósfera y opciones gráficas](#11-atmósfera-y-opciones-gráficas-atm) — `ATM`
12. [Pantallas fuera de la partida](#12-pantallas-fuera-de-la-partida-pre) — `PRE`
13. [Sonido](#13-sonido-son-p-) — `SON`
14. [Calidad: cómo se verifica todo esto](#14-calidad-cómo-se-verifica-todo-esto-qa) — `QA`
15. [Lo que piden el Cronista, la zona y el Reino](#15-lo-que-piden-el-cronista-la-zona-y-el-reino-int) — `INT`
16. [Orden recomendado](#16-orden-recomendado)
17. [Decisiones pendientes](#17-decisiones-pendientes-)

---

## 0. Restricciones que manda todo lo de abajo

1. **No hay versión móvil.** Objetivo: escritorio (≥1280 px) y **Steam Deck (1280×800)** como
   pantalla mínima de referencia. Nada de este documento persigue layouts de teléfono. **[A]**
2. **GPU modesta.** El historial de bugs ya prohibió `backdrop-blur` (artefactos en la GT 730M, ver
   `PanelDrawer.tsx`), y la iGPU de la Steam Deck va ocupada por el narrador local (Ollama). Por
   tanto: animaciones solo de `transform`/`opacity`, nada de filtros en bucle, nada de WebGL
   permanente, todo efecto ambiental desactivable. **[H]**
3. **Distribución futura con Tauri** (`docs/arquitectura/20-instalador-distribuible.md`): ventana
   nativa y **sin conexión garantizada**. Todo recurso (fuentes, iconos, sonidos, texturas) va
   empaquetado, nunca desde un CDN. **[H]**
4. **Identidad visual ya fijada**: madera (`wood`), hierro (`iron`), cristal del mundo
   (`accent`/`accent2`), estados fijos (`moss`/`danger`/`cost`/`quest`), color por atributo y paleta
   por raza (`razaTheme.ts`). Se amplía ese lenguaje, no se sustituye.
5. **`prefers-reduced-motion` ya se respeta** en `index.css`; todo lo nuevo entra en esa lista y en
   el ajuste propio de animaciones (`CFG-14`).
6. **Las esperas del narrador son largas** (decenas de segundos en local). El front debe convertir
   esa espera en algo que se mira, nunca en un bloqueo silencioso.

---

## 1. Diagnóstico general

### 1.1 Lo que funciona bien (y hay que conservar)
- Sistema de tokens sólido en `@theme`: escalas madera/hierro, acentos tematizables por mundo
  (`applyWorldTheme`), paleta por raza, un color por atributo.
- Texturas 100 % CSS con identidad (`.plank-panel`, `.iron-band`, `.dust-road`, `.crystal-sky`,
  remaches, `corner-bracket`), baratas y coherentes con el lore.
- Catálogo de microanimaciones con intención (sello, sacudida, pop, campanada del hairline, latido
  de herida grave) y su bloque de `prefers-reduced-motion`.
- `SelectionModalShell`: foco, Escape y atrapado de Tab, con tests, ya usado por 22 modales.
- La tirada "en vivo" existe y está centralizada en `DiceRoll.tsx` para combate, iniciativa,
  turno normal, Huir y Tameo.
- El movimiento por la zona ya interpola posiciones (`transition: transform` en `ZonaPanel.tsx`).

### 1.2 Hallazgos verificados **[H]**

| # | Hallazgo | Dónde |
|---|---|---|
| H1 | **No existe menú de configuración ni preferencias guardadas** (cero usos de `localStorage`). | toda la app |
| H2 | **Fuentes no fiables**: Cinzel por `@import` de Google Fonts (sin red cae a una serif genérica, visto en las capturas) e **Inter nunca se carga**. | `index.css:3-7` |
| H3 | **Una tirada "vs" dura ~10 s** (`ROLL_DURATION_MS = 5000`, secuencial), sin acelerar ni saltar. | `DiceRoll.tsx` |
| H4 | **Cero estilos `focus-visible`**: con teclado o mando no se ve qué está seleccionado. | toda la app |
| H5 | **Ninguna animación de salida**: modales, cajón, tooltips y combate desaparecen de golpe. | todos los overlays |
| H6 | **Modales con cascarón propio sin Escape/foco/rol**: `DetailModal`, `DynamicModeModal`, `KingdomFoundingModal`, `ClaseModal`, `EspecializacionModal`, `MapZoomModal`; y **el cajón `PanelDrawer` tampoco cierra con Escape**. | ver lista |
| H7 | **91 colores de Tailwind sueltos** (`red-400`, `emerald-300`, `amber-400`…) y **81 valores arbitrarios** junto a los tokens; los mensajes de éxito usan `emerald-300` en unos modales y `moss` en otros. | `*.tsx` |
| H8 | ~~**Clases CSS muertas**: `animate-edge-flash-amber`, `animate-stamp-in-equip`.~~ ✅ 2026-11-16 (borradas por `QA-368`; `tools/qa/css-sin-uso.py` vigila que no vuelvan) | `index.css` |
| H9 | **Iconografía 100 % emoji**, que cambia según el SO (ya hubo un ❌ en lugar de ⚔️, comentado en `GameView.tsx`). El 🎲 (un d6) representa también los d20 y d100. | `NavTabs.ts`, paneles, tiradas |
| H10 | **Imágenes sin `loading="lazy"`, sin `decoding="async"` y sin fundido**: aparecen a saltos. | 13 `<img>` |
| H11 | **Pantallas previas planas**: tarjetas sin imagen, el personaje es una "G" en un círculo, "Continuar" deshabilitado casi invisible. | `CharacterSelect`, `WorldSelect` |
| H12 | **Textos de bajo contraste** (`wood-600/700` sobre madera): enlace de admin, versión, dificultad de las tiradas ("necesitas X" en `wood-600`). | `Home`, `DiceRoll` |
| H13 | **`GameView.tsx` tiene 2.129 líneas** con layout, HUD y todos los modales. | `pages/GameView.tsx` |
| H14 | **Sin sonido** de ningún tipo. | toda la app |
| H15 | **Sin división de código**: Enciclopedia (1.574 líneas), mapa y admin se cargan siempre. | `App.tsx` |
| H16 | **Sin atajos de teclado globales**: la barra de habilidades no responde a 1-9, los paneles no tienen tecla, solo hay un listener de teclado global (el visor de imágenes). | toda la app |
| H17 | **Herramientas de admin visibles al jugador**: `ImagePromptSlot` ("Prompt (inglés)", "Generar") aparece en Clase, Especialización y fichas de la Enciclopedia dentro de la partida. | `ImagePromptDisplay.tsx` + 9 usos |
| H18 | **Tameo: la segunda tirada no se vuelve a animar** — `DiceRollVs` se renderiza sin `key`, así que React reutiliza la instancia y su `useEffect(..., [])` no se repite (mismo patrón que el hallazgo 27 ya corregido en `CombatPanel`). Pendiente de confirmar jugando. **arreglo** | `TameoModal.tsx` |
| H19 | **Tameo: el veredicto llega antes que el dado** — "¡Gana confianza!"/"No cede esta vez" y el fondo verde/rojo se pintan en cuanto llega la respuesta, mientras el dado aún gira (en Recolección y en la iniciativa de combate ya se corrigió esto mismo con `onLanded`/`initiativeRevealed`). **arreglo** | `TameoModal.tsx` |
| H20 | **La tirada en vivo no enseña el total**: muestra dado, `+bono`, el desglose entre paréntesis y "necesitas X", pero nunca "= 19 vs 15 → Éxito" — hay que sumar de cabeza. El estático (`RollBadge`) sí lo enseña. | `DiceFace` en `DiceRoll.tsx` |
| H21 | **Cinco representaciones distintas de una tirada**: `DiceFace` (en vivo), `GatheringDiceReveal` (JSX propio con ventaja), `RollBadge` (estático), `ExtendedRollBadge` (d100 de sigilo, d6 de grupo, iniciativa de grupo en lista) y `CombatExchangeBadge` (combate estático). Cada una con su propio aspecto. | componentes de tiradas |
| H22 | **El fallo no tiene color propio** en las tiradas (`wood-400`, gris), y no existe tratamiento de crítico (20 natural) ni pifia (1 natural). | `DiceRoll.tsx`, `RollBadge.tsx` |
| H23 | **Etiquetas genéricas y truncadas** en los dados: "Tú" / "el enemigo" / "Resistencia", con `max-w-[6rem] truncate`. | `DiceRoll.tsx`, `CombatPanel.tsx`, `TameoModal.tsx` |
| H24 | **Cada tirada hace `scrollIntoView` suave** incondicional: si el jugador está leyendo más arriba, se le arrastra. | `useScrollIntoViewOnMount` |
| H25 | **Ningún resultado se anuncia a lectores de pantalla** (sin `aria-live` en tiradas, toasts ni narración nueva). | `DiceRoll.tsx`, `LogPanel.tsx` |
| H26 | **El selector de cantidad −/+ está copiado 5 veces** (Recolección, Curar, Comer ×2, Producción) sin "máximo", sin mantener pulsado y sin teclear el número. | modales de selección |
| H27 | **Los modales de lista son texto puro**: ningún objeto, NPC o recurso muestra su miniatura aunque la Enciclopedia la tenga. | Entregar, Capturar, Saquear, Viajar… |
| H28 | **Los estados de carga son solo una frase** ("Buscando…", "Cargando…", "Consultando…"), sin esqueletos; el contenido llega de golpe y el modal cambia de altura. | todos los modales asíncronos |
| H29 | **Inventario sin buscar, filtrar ni ordenar**, y los objetos son emoji por categoría. | `InventarioPanel.tsx` |
| H30 | **Momentos grandes tratados como formularios**: fundar reino, elegir clase (irreversible) y especialización usan el mismo modal estrecho `max-w-md` que "Cancelar acción". | `KingdomFoundingModal`, `ClaseModal`, `EspecializacionModal` |
| H31 | **El composer no recuerda acciones anteriores** (no hay ↑ para recuperar la última). | `ChatComposer.tsx` |
| H32 | **La pantalla de error** (`ErrorBoundary`) no ofrece volver al inicio ni copiar el error para reportarlo. | `ErrorBoundary.tsx` |

---

## 2. Menú de Configuración (`CFG`) — prioridad máxima **[A]**

> Petición de Álvaro (2026-10-01): "un botón de configuración como en todos los juegos, desde el
> cual el jugador podrá ajustar resolución y otro tipo de cosas".

### 2.1 Acceso y estructura
- ~~**CFG-1 · Botón ⚙️ fijo** en la cabecera de hierro de la partida (junto a la fecha) y en la esquina
  superior derecha de `Home`. **S**~~ ✅ 2026-10-02: `components/BotonAjustes.tsx` en `GameHeader` y
  `Home`.
- ~~**CFG-2 · `Esc` abre el menú** cuando no hay ningún modal/cajón abierto (si lo hay, `Esc` lo cierra
  primero, como en cualquier juego); botón *Menú/Start* del mando igual. **S**~~ ✅ 2026-10-02:
  escuchador en `GameView` sobre el gestor de capas: sin capa abierta, abre la pausa; con el cajón
  arriba, lo cierra; los modales cierran con su propio Esc (`ModalShell`). **Queda:** el botón
  *Menú/Start* del mando (Gamepad API, con `CFG-27`).
- ~~**CFG-3 · Menú de pausa** dentro de la partida: *Reanudar · Configuración · Guardar y salir a tus
  partidas · Salir al inicio*. Absorbe el actual "← Salir a tus partidas" de la cabecera. **M**~~
  ✅ 2026-10-02: `components/MenuPausa.tsx` (opciones con número, MOD-3), abierto con «☰ Menú» de la
  cabecera o Esc; sustituye a la confirmación de salida (la partida se guarda en cada turno; si hay
  algo en curso, avisa con el motivo de `canDo(fase, 'salir')`).
- ~~**CFG-4 · Panel de configuración** a pantalla casi completa, pestañas laterales (lenguaje de
  `SideNav`), `plank-panel` + `iron-band`. Pie: **Restablecer · Cancelar · Aplicar**, previsualización
  en vivo, aviso si se cierra con cambios sin aplicar. **M**~~ ✅ 2026-10-02:
  `components/PanelAjustes.tsx` sobre `ModalShell` (`lg`), pestañas Pantalla · Interfaz y texto ·
  Animaciones · Accesibilidad; vista previa sin guardar (`setAjustes(…, { vistaPrevia })`), aviso
  «Hay cambios sin aplicar» con Descartar / Aplicar y cerrar. Lo pinta `AjustesProvider`
  (`abrirPanel()`), así se abre desde cualquier pantalla. **Queda:** pestañas Sonido y Controles
  cuando lleguen sus ajustes (`CFG-25`, `CFG-26`).
- ~~**CFG-5 · Persistencia**: `localStorage` con clave versionada (`tarkor.settings.v1`) y migración
  entre versiones; con Tauri, fichero de configuración del sistema. **S**~~ ✅ 2026-10-02:
  `lib/ajustes.ts` (`cargarAjustes`/`guardarAjustes`, `normalizarAjustes` campo a campo, hueco de
  migración `CLAVES_ANTIGUAS`). **Queda:** el fichero de configuración con Tauri.
- ~~**CFG-6 · `SettingsContext`** que aplica los ajustes como variables CSS y atributos en `<html>`
  (`data-motion`, `data-contrast`, `data-texture`, `--ui-scale`, `--narration-size`…), para que los
  componentes no lean ajustes uno a uno. **M**~~ ✅ 2026-10-02: `AjustesProvider` (en `main.tsx`) +
  `useAjustes` y `aplicarAjustes`: `font-size` raíz (escala), `data-motion` («sistema» resuelto con
  `prefers-reduced-motion`), `data-contrast`, `data-narration-font`, `--narration-size`,
  `--narration-leading` y el factor de los dados (`lib/duracionTirada.ts`). Admite vista previa sin
  guardar para el panel (`CFG-4`). **Queda:** `data-texture` con `CFG-23`.
  Ya se aplican (falta su control en el panel `CFG-4`): escala (`CFG-9`), narración (`CFG-13`, clase
  `.texto-narracion`), animaciones (`CFG-14`, reglas `[data-motion]` sobre la lista de
  `prefers-reduced-motion`), velocidad de los dados (`CFG-20`, `duracionTirada()` en todo lo que
  espera a los dados) y alto contraste (`CFG-28`).

### 2.2 Pestaña Pantalla
| Id | Ajuste | Opciones | Notas |
|---|---|---|---|
| CFG-7 | **Resolución** | 1280×720, 1280×800, 1366×768, 1600×900, 1920×1080, 2560×1440, nativa | Real con Tauri (`setSize`). En navegador, deshabilitado con aviso "disponible en la versión instalada". 🧭 |
| CFG-8 | **Modo de ventana** | Ventana · Sin bordes · Pantalla completa | Navegador: `requestFullscreen()`; Tauri: `setFullscreen`/`setDecorations`. Atajo `F11`. |
| ~~CFG-9~~ ✅ 2026-10-02 | **Escala de la interfaz** | 80 %–150 % | `font-size` raíz; clave en Steam Deck y monitores 4K. Deslizador de 5 en 5 en la pestaña Pantalla. |
| CFG-10 | **Ancho máximo del juego** | 1600 px (actual) · 1920 px · sin límite | Hoy `max-w-[1600px]` fijo en `App.tsx`. |
| CFG-11 | **Calidad visual** | Alta · Media · Baja | Agrupa texturas, partículas y sombras; "Baja" pensada para Steam Deck en batería. |
| CFG-12 | **Brillo / gamma de la interfaz** | deslizador | Las texturas de madera son muy oscuras en pantallas con poco brillo. |

### 2.3 Pestaña Interfaz y texto
- ~~**CFG-13 · Tamaño y tipografía de la narración** (independiente de la escala general): tamaño
  pequeño · normal · grande · muy grande; fuente serif de lectura · sans · *Atkinson Hyperlegible*
  (empaquetada); interlineado normal/amplio. **S**~~ ✅ 2026-10-02: tamaño, fuente (Normal = la de
  siempre · Serif de lectura = Georgia · Muy legible) e interlineado amplio, sobre `.texto-narracion`.
  **Queda:** empaquetar Atkinson Hyperlegible (hoy cae en Verdana si no está instalada).
- **CFG-15 · Revelado del texto del narrador**: tal como llega del streaming (actual) o suavizado con
  efecto máquina de escribir (rápido/normal). **S**
- **CFG-16 · Tooltips**: siempre · con retardo · nunca. **S**
- **CFG-17 · Disposición**: registro de personaje a izquierda/derecha; recordar qué lado estaba
  colapsado (hoy `collapsedSide` se pierde al recargar); recordar la última subpestaña de cada panel. **S**
- **CFG-18 · Notificaciones** (ver `HUD-6`): posición, duración y qué tipos mostrar. **S**
- **CFG-19 · Formato de fecha ficticia** en cabecera: corto / largo. **S**

### 2.4 Pestaña Gráficos y animaciones
- ~~**CFG-14 · Animaciones**: Completas · Reducidas · Ninguna. Por defecto sigue a
  `prefers-reduced-motion`, pero se puede forzar. Implementación: `[data-motion]` reutilizando la
  lista de clases que ya existe en `index.css`. **S**~~ ✅ 2026-10-02: Como el sistema · Completas ·
  Reducidas · Ninguna («Ninguna» quita también las transiciones; «Completas» manda sobre el sistema).
- **CFG-20 · Tiradas de dados** (detalle en §4): velocidad *Dramática* (actual) · *Normal* · *Rápida* ·
  *Instantánea*; dónde se muestran (*en el registro* · *en primer plano* · *solo las importantes en
  primer plano*); saltar con clic/`Espacio`. **S** (resuelve H3) 🚧 2026-10-02: hecha la
  **velocidad** (`lib/duracionTirada.ts`: todo lo que espera a los dados usa `duracionTirada()`).
  2026-10-06: hecho **saltar** (clic en los dados o `Espacio` fuera de un campo de texto y de un
  botón con el foco): `temporizadorTirada`/`saltarTiradas` en `lib/duracionTirada.ts` adelantan
  todo lo que espera a los dados (aterrizaje, vida aplicada, iniciativa siguiente, consecuencias
  del registro), en su orden. **Falta:** dónde se muestran (en primer plano), que va con `DAD-7` en
  el `0.3` porque necesita el `DiceTray`.
- **CFG-21 · Efectos ambientales** (§11): sí/no. **S**
- **CFG-22 · Sacudidas de pantalla y destellos**: sí/no (también accesibilidad). **S**
- **CFG-23 · Texturas**: Detalladas · Lisas (versión plana de `.plank-panel`/`.iron-band`). **S**
- **CFG-24 · Imágenes en la narración** (banners de enciclopedia): sí/no. **S**

### 2.5 Pestaña Sonido (cuando exista §13)
- **CFG-25** · Volumen General · Música · Efectos · Ambiente · Interfaz · Voz/narrador (futuro), y
  *silenciar al perder el foco de la ventana*. **S**

### 2.6 Pestaña Controles
- ~~**CFG-26 · Atajos de teclado reasignables**: `I` Inventario, `M` Mapa, `P` Personaje, `H`
  Habilidades, `J` Diario, `K` Reino, `L` Enciclopedia, `1-9` barra de habilidades, `Z` moverse por
  la zona, `Enter` enviar, `↑` recuperar última acción, `Esc` menú. Hoy no hay ninguno (H16). **M**~~
  ✅ 2026-10-02: `lib/atajos.ts` (I, M, P, H, J, K, L, Z; reasignar intercambia si la tecla ya era de
  otra acción; números, Espacio, Enter, Esc y Tab reservados) y pestaña «Controles» del panel. En
  `GameView` abren o cierran su panel con las mismas pestañas bloqueadas que la barra lateral y el
  permiso de la fase; Z solo si se puede mover. **Queda:** `1-9` para la barra de habilidades y `↑`
  para recuperar la última acción.
- **CFG-27 · Mando / Steam Deck**: foco visible grande, esquema de botones, repetición al mantener
  la cruceta. Depende de `BAS-3`. **M**

### 2.7 Pestaña Accesibilidad
- ~~**CFG-28 · Alto contraste**: sube un paso los textos `wood-400/500/600` y engrosa bordes. **S**~~
  ✅ 2026-10-02: `[data-contrast='alto']` aclara `text-wood-400/500/600` un paso y marca los bordes
  `iron-700/800`.
- **CFG-29 · Modo daltónico**: éxito/fallo y los 7 colores de atributo con forma/icono además de
  color; paletas Deuteranopía/Protanopía/Tritanopía. **M**
- **CFG-30 · Subrayar enlaces a la enciclopedia** en el texto (hoy solo color). **S**
- **CFG-31 · Lector de pantalla**: anunciar tiradas, notificaciones y narración nueva (`aria-live`, H25). **S**

### 2.8 Pestaña Partida
- **CFG-32 · Confirmar acciones irreversibles** (matar convaleciente, cancelar acción, soltar
  captura, salir): sí/no. **S**
- **CFG-33 · Modo desarrollador**: muestra versión completa, id de partida, tiempos del narrador y
  las herramientas de prompts de imagen; **apagado por defecto**, de modo que `ImagePromptSlot`
  deja de verse en partida (H17). **S** — ✅ parte del 0.1 (2026-10-01): `lib/modoDesarrollador.ts`
  (`localStorage`, interruptor en la página de admin, que enseña las herramientas siempre);
  `ImagePromptSlot` y el bloque de prompts de `DetailModal` solo con el modo activo. Pendiente para
  el menú de Configuración (CFG-1): el interruptor allí, versión completa, id de partida y tiempos del
  narrador.
- ~~**CFG-34 · Estilo del mundo**~~ ✅ 2026-10-05 (ya lo hizo `CR-12`: «Ritmo del mundo» en Ajustes de la partida; cerrada en la ronda 1 de la Fase E) (Cronista D-7): *Tranquilo · Equilibrado · Caótico* — cuántos sucesos
  genera el narrador de fondo (presupuesto de tensión). Por defecto *Equilibrado*. **S**
- ~~**CFG-35 · Avisos de sucesos**~~ ✅ 2026-10-05 (ajuste `avisosSucesos` en «Interfaz y texto»; `debeAvisar` en `lib/noticias.ts`; cada noticia de un suceso lleva su nivel; una propuesta al Reino avisa siempre salvo con «ninguno»): a partir de qué importancia sale una notificación (`HUD-6`):
  todos · importantes (≥ 5, por defecto) · solo graves (≥ 8) · ninguno. **S** (Por defecto ≥ 5 confirmado
  en `CR-18` Q7, 2026-10-05.)
- **CFG-36 · Crónica**: escribir crónica diaria / semanal / solo al final; mostrar "por qué pasó"
  (causas) en Leyendas. **S**
- **CFG-37 · IA en la nube para el Cronista** (Cronista D-4): solo visible si hay clave configurada;
  apagado por defecto. **S**
- ~~**CFG-38 · Prompt de imagen editable**~~ ✅ 2026-10-24 (`promptUsado`/`promptUsadoAt` en `ImagePrompt`, rutas
  `GET /world/:slug/image-prompt` y `PUT …/usado`, caja «prompt usado» con Editar / Volver al base; probado en la
  enciclopedia real: editar, guardar, recargar y quitar) (usuaria, 2026-10-24; excepción a la puerta de pruebas aprobada por
  ella): en la caja de `ImagePromptSlot`, además del prompt base que genera la IA, un **prompt usado** editable
  —el exacto con el que se generó la imagen—. «Regenerar» solo cambia el base; el usado no se pierde nunca y es el
  que copia «Copiar». Campo nuevo en `ImagePrompt` (migración). Contexto:
  [reutilizable de imágenes](../arquitectura/reutilizables/01-generacion-imagenes-local.md). **S**
- ~~**CFG-39 · Generador de prompts de imagen con las reglas de FLUX**~~ ✅ 2026-10-24 (borrador estilo → sujeto →
  encuadre → luz → acabado → cierre; `finalizePrompt` quita medidas y deja el cierre una vez; fuera la lista negativa
  y `buildNegativePrompt`, que no usaba nadie; 11 tests. Probado con el LLM real y FLUX en la Deck: «like a worn wool
  sweater» le puso un jersey y «not like a goat's» lo hizo cabra, así que símiles solo de naturaleza, nada en
  negativo y tamaño sin cifras; `v8-cfg39-s7` ya da un múrgol masivo al ocaso. **Queda** el pelaje largo de `v5`:
  lo traen los prompts usados en `CFG-40`) (usuaria, 2026-10-24, tras el
  [banco del múrgol](../arquitectura/reutilizables/01-generacion-imagenes-local.md#banco-del-múrgol-2026-10-24-medido-en-la-deck)):
  `imagePromptGenerator.ts` escribe en lenguaje natural y en orden estilo → sujeto → pose → entorno → luz → acabado;
  sin px ni proporción en el texto, sin listas negativas ni comparaciones con el otro sexo; escena, hora y luz
  explícitas; cierre «No text, no signature, no watermark.». Tests que hacen cumplir cada regla. **S**
- ~~**CFG-40 · RAG del generador de prompts de imagen**~~ ✅ 2026-10-24 (`REGION_ESCENA` en
  `imagePromptGenerator.ts`: paisaje y luz en inglés de las 5 regiones núcleo, sacados de `docs/canon-opencode/regiones/`;
  el Margen, sin niebla, como dice el canon. La región sale como en la Enciclopedia: `harvestSourceRegion`, hogar del
  Npc y `lugarOrigen` del objeto, lo que arregla que toda la fauna dijera «de las Llanuras del Viento Rojo». Si el lore
  fija la hora, la luz sale de ahí. Hasta 2 prompts usados del mismo tipo (`ejemplosDePromptsUsados`) van como
  ejemplos, sin la instrucción de la imagen de referencia; regla nueva de traducir todo al inglés porque se colaban
  «cuernos» y «felino». Probado con el LLM real y en la Deck: `cfg40/cuernahoja-s7` en estepa roja con volcanes y
  ocaso. **Queda** ver cuánto aportan los ejemplos cuando haya más prompts usados; ahora solo está el del múrgol.
  **Leves de la revisión** (fase 1, 2026-10-24), para `CFG-42`: `finalizePrompt` no detecta una salida cortada de
  Ollama; el cierre solo se deduplica en su forma exacta; la regex de proporciones borra también horas (`6:00`); se
  quitó el bloque de seguridad (gore, desnudos) con CFG-39 por la regla de no nombrar lo que no se quiere, falta
  decidir si hace falta otro freno; la región toma el `lugarOrigen` solo del primer objeto, no del primero que lo
  tenga, como `regionFor`; el `PUT` del prompt usado (CFG-38) da 500 sin cuerpo o si la fila desaparece entre la
  lectura y la escritura, y no pide admin en el backend; `ImagePromptDisplay` no limpia el usado al cambiar de
  entidad sin `key`, no lo pide si llega por «Generar» sin `existingPrompt` y hace un `GET` por caja que la
  Enciclopedia podría traer ya)
  (usuaria, 2026-10-24): el contexto del canon (región, paisaje, luz) y los prompts usados (`CFG-38`) de la misma
  categoría como ejemplos para el LLM. **M**
- **CFG-41 · LoRA de estilo para las imágenes**: conjunto de imágenes ya generadas con sus prompts usados y prueba de
  entrenamiento en Colab, para no depender de la imagen de referencia. Antes, comprobar si una LoRA de klein base
  sirve en klein destilado y las condiciones de uso de las imágenes de origen. Tras `CFG-42`, que dirá qué estilo
  fijar. **M**
- **CFG-42 · Análisis de las pruebas de prompts de la usuaria** (usuaria, 2026-10-24): ella genera imágenes con sus
  prompts usados ([`probar.sh`](../../image-generator/scripts/probar.sh): `registro.tsv` y `notas.md` por elemento, en `generated/<tipo>/<slug>/`) y,
  cuando avisa, Claude en la Deck analiza los intentos (imágenes, prompts, notas) y propone mejoras al generador
  (`imagePromptGenerator.ts`, `REGION_ESCENA`) y a los parámetros. Pasos en el
  [README de image-generator](../../image-generator/README.md#probar-prompts-la-usuaria). **M**
  **Cómo se analiza** (`QA-223`): un subagente con el modelo grande lee `registro.tsv`, `notas.md`, los prompts y
  las imágenes, y devuelve por imagen qué funcionó y qué no, con su nombre; la principal mira solo las 2-3 imágenes
  que decidan cada propuesta (cada imagen pesa ~1.600 tokens y se arrastra el resto de la sesión).
- ~~**CFG-43 · Interfaz local del generador de imágenes**~~ ✅ 2026-10-24 (usuaria, 2026-10-24): `image-generator/abrir.sh`
  abre una página (`interfaz/servidor.py`, Python sin dependencias, solo en 127.0.0.1) donde se pega un prompt o se
  trae el usado o el base de una entidad, se genera con `probar.sh` (`PROMPT_ARCHIVO` para el pegado;
  `LIBERAR_OLLAMA=1` en `generar.sh` descarga los modelos de Ollama antes), se ve el paso del muestreo, se apunta la
  nota de cada imagen en `notas.md` y «Elegir esta» la copia con el nombre que busca el juego (a mano a
  `backend/uploads/images/`; dónde queda ahora, en «Por elemento»). Tests: `tools/qa/tests/test_interfaz_imagenes.py`.
  Pasos en el [README](../../image-generator/README.md#probar-prompts-la-usuaria). **S**
  Referencia (usuaria, 2026-10-24): `abrir.sh` copia las imágenes del juego a `referencias/images/` y, si la entidad
  tiene una, una casilla la usa (`-r`) y enseña la original. `sd-cli` corre con sus librerías (`LD_LIBRARY_PATH`).
  Tests: `test_interfaz_imagenes` (15).
  Por elemento (usuaria, 2026-10-24): todo va a `generated/<tipo>/<slug>/` (`intentos/`, `prompts/`, `logs/`,
  `registro.tsv`, `notas.md`, `elegidas.tsv`) y «Elegir esta» deja `<slug>-<perfil>.png` ahí mismo; sin tandas ni
  `salida/`. La página: lista de elementos por categoría con miniatura del juego, barra de progreso con tiempo
  estimado (mediana de los intentos anteriores) y galería con la imagen actual del juego y la elegida marcada.
  La lista trae toda la enciclopedia del backend del juego (`/world/<mundo>/enciclopedia`), con lo anidado
  (variantes por sexo, de raza y de día/estación, el mapa de `zona` de cada lugar y las habilidades de los `unlocks`)
  y las clases y especializaciones de `schema.prisma` (2.550 elementos el 2026-10-25), más los prompts de la BD, lo
  generado y las imágenes del juego. Tests: `test_interfaz_imagenes` (35). Lo siguiente del generador, en [roadmap-imagenes.md](roadmap-imagenes.md).

---

## 3. Base técnica del diseño (`BAS`)

- ~~**BAS-1 · Fuentes empaquetadas** **[H]** **S** — `woff2` en `frontend/src/assets/fonts`,
  `@font-face` + `font-display: swap`, fuera el `@import` de Google. Requisito para Tauri sin red.~~
  ✅ 2026-10-01: Cinzel e Inter variables (latin + latin-ext, OFL) en `src/assets/fonts/fonts.css`;
  Inter, que antes no se cargaba, ya se ve de verdad. Comprobado sin red en Chromium.
  🧭 Fuente de cuerpo: Inter (ya declarada) o una serif de lectura para la narración (*EB Garamond*,
  *Crimson Pro*, *Spectral*) manteniendo Inter en la interfaz.
- **BAS-2 · Iconos SVG propios** **[H]** **M** — `Icon.tsx` + sprite propio (el `public/icons.svg`
  actual es el sobrante de la plantilla de Vite, iconos de redes sociales). Navegación, HUD, combate,
  dados y estados; los emoji se quedan solo dentro del texto narrado. Permite animar iconos y
  distinguir d20/d6/d100. 🧭 Dibujados a mano o partir de un set libre (Game-icons.net, CC BY 3.0).
- ~~**BAS-3 · Foco visible y navegación** **[H]** **M** — `:focus-visible` global (anillo de cristal
  `accent-400` + glow suave); navegación con flechas/cruceta en rejillas (inventario, equipo, barra de
  habilidades, mapa).~~ ✅ 2026-10-02: anillo global en `index.css` (`:where(…):focus-visible`, sin
  los contenedores `tabindex="-1"`). Navegación **espacial** con flechas, Inicio y Fin
  (`lib/navegacionRejilla.ts`, `useNavegacionRejilla`, celdas marcadas con `data-celda`) en
  inventario, habilidades, equipo (muñeco + consumibles) y barra de habilidades. **Queda:** el mapa
  de zona (SVG con pines) va con el roadmap de zona (Z-B/Z-D).
- **BAS-4 · Limpieza de tokens** **[H]** **M** — colores sueltos a tokens (`danger-700..950` como
  estructurales, `success` = `moss` en vez de `emerald`); sombras repetidas como utilidades con nombre
  (`shadow-plank`, `glow-accent`, `inset-well`); `Button` con variantes `alert`, `compact`, `icon`;
  borrar clases muertas (H8).
- ~~**BAS-5 · Partir `GameView.tsx`**~~ ✅ 2026-10-06 **[H]** **L** — `GameHeader`, `GameFooter`, `GameModals`,
  `GameLayout`. Sin cambio visual; desbloquea HUD y Configuración. 🚧 en curso (2026-10-02): hecho
  `GameHeader` (`components/GameHeader.tsx`, con las animaciones de nivel y muertes) y `GameFooter`
  (`components/GameFooter.tsx`: fin, muerte, composer de combate como hueco, composer normal con
  barra de habilidades; el bloqueo y su motivo se calculan en GameView). **Queda, aplazado al
  final de la Fase B del 0.2:** `GameModals` y `GameLayout`. Medido: las 19 capas usan 135 nombres
  de GameView y solo el cajón de paneles 70; sacarlos a props solo cambiaría de sitio la lista. Se
  hará con un contexto/almacén del estado de la partida que les dé acceso directo.
  🚧 2026-10-06 (usuaria: hacerlo ahora, por pasos): paso 1 ✅ — el estado y los manejadores salen
  a `pages/useGameViewState.tsx` (`GameViewState` = su tipo de retorno); `GameView` solo pinta.
  Paso 2 ✅ — `GameViewContext` (`pages/GameViewContext.ts`, `useGameView()`) y `GameModals` (las 18
  capas modales, `pages/GameModals.tsx`). Paso 3 ✅ — `GameLayout` (raíles y los dos paneles) y
  `GamePanelCajon` (el cajón de paneles). `GameView` pasa de 2422 a 305 líneas: proveedores,
  cabecera, avisos de ocupado/combate, pie y las piezas. **Cerrada.**
- **BAS-6 · Carga** **[H]** **S** — `React.lazy` para Enciclopedia, `MapZoomModal`, `InteractiveMap`,
  admin y secciones de Reino; `loading="lazy"`, `decoding="async"` y fundido en todas las `<img>`.
- ~~**BAS-7 · Animaciones de salida y de cambio de layout**~~ ✅ 2026-10-06 **[P]** **M**
  - **A (recomendada):** hook propio `usePresence(open, ms)` + *View Transitions API* con degradado a
    corte seco donde el webview no la soporte. Cero dependencias.
  - **B:** `motion` (Framer Motion, ~30 KB gz) con `AnimatePresence`/`layout`.

  🚧 2026-10-02 — **se toma la opción A por defecto** (la recomendada; Álvaro puede cambiarla):
  `hooks/usePresence.ts` mantiene montado lo que se cierra durante su salida (cierra en seco con
  «Animaciones: ninguna»). Aplicado al cajón de paneles (`animate-drawer-down` + fondo que se
  aclara, 220 ms; sigue registrado en el gestor de capas mientras sale) y a las notificaciones
  (`saliendo`, 200 ms). **Falta:** salida de `ModalShell` (sus 19 usos se desmontan desde fuera:
  hay que pasar cada apertura por `usePresence`; mejor junto al resto de `BAS-5`) y View
  Transitions para los cambios de disposición (plegar un lado, cambiar de pestaña).
  ✅ 2026-10-06: `components/Presencia.tsx` envuelve cada capa de `GameModals` y la mantiene
  220 ms al cerrarse (`SaliendoContext`): `Capa` la desvanece y `ModalShell` encoge su panel
  (`animate-modal-out`); solo con «Animaciones: completas». `lib/transicionVista.ts`
  (`conTransicion`) usa la View Transitions API al plegar o desplegar un lado y al cambiar de
  pestaña en `Tabs`; sin soporte o sin animaciones completas, cambio en seco.
- ~~**BAS-8 · Librería de componentes base** **[P]** **M** — `QuantityStepper`, `EntityRow` (miniatura
  + nombre + subtítulo + acción), `Skeleton`, `ErrorBanner`, `SuccessState`, `Tabs` con indicador
  deslizante, `ProgressBar` (con barra fantasma), `Chip`. Hoy cada uno vive copiado en varios sitios.~~
  ✅ 2026-10-02: `components/base/` con `Chip`, `ProgressBar` (barra fantasma al bajar), `Tabs`
  (indicador deslizante, flechas/Inicio/Fin) y `EntityRow` (con `Miniatura`); los demás ya salieron
  con `MOD-2`/`MOD-5` (`EstadosModal`, `QuantityStepper`, `ErrorBanner`). `ResourceBar` usa
  `ProgressBar` y los chips de XP del registro usan `Chip`. **Queda:** pasar a ellos el resto de
  copias (barras de vida/energía, pestañas de los paneles, filas de Saquear/Recolectar) según se
  toquen.
- ~~**BAS-9 · Catálogo visual** **[P]** **M** — una ruta `/admin/ui` (como `/admin/enciclopedia`) que
  pinta todos los componentes y estados (vacío, cargando, error, deshabilitado) para revisar el
  diseño sin jugar. Sustituye a Storybook sin añadir dependencias.~~ ✅ 2026-10-02:
  `pages/AdminUI.tsx` en `/admin/ui` (chips, barras, pestañas, filas, cantidades, estados de modal,
  tarjetas de oferta, mantener pulsado, notificaciones y los 5 tamaños de `ModalShell`), con el
  botón ⚙️ para ver cada componente con los ajustes aplicados.

---

## 4. Sistema de tiradas de dados (`DAD`)

La tirada es el momento "de juego de rol" por excelencia y hoy es lo que más se repite en una
partida (cada turno, cada intercambio, cada recolección). Merece un sistema propio.

### 4.1 Problemas actuales (resumen de H3, H18-H25)
1. Cinco aspectos distintos para la misma idea (H21).
2. Dura ~5 s por dado, ~10 s en un "vs", sin saltar (H3).
3. Solo cambia un número; el 🎲 queda quieto y es un d6 aunque se tire un d20 o un d100 (H9).
4. No se ve el total ni la comparación final (H20); la dificultad está en gris casi ilegible (H12).
5. El fallo es gris; no hay críticos ni pifias (H22).
6. Tameo: no reanima la segunda tirada y desvela el veredicto antes de tiempo (H18, H19).
7. Nombres genéricos y cortados (H23); arrastra el scroll (H24); no se anuncia (H25).
8. Técnicamente: ~60 `setTimeout` por dado con `Math.random()` (puede mostrar el número final antes
   de aterrizar) y `GatheringDiceReveal` duplica la lógica en vez de reutilizarla.

### 4.2 Arreglos inmediatos **arreglo**
- ~~**DAD-1** · `key` por tirada en `TameoModal` (H18). **S**~~ ✅
- ~~**DAD-2** · Veredicto de Tameo diferido a `onAllLanded` (H19), como ya hacen Recolección e
  iniciativa. **S**~~ ✅ (también la subida de Felicidad y el color del recuadro)
- ~~**DAD-3** · Mostrar siempre `dado + bono = total vs dificultad → Éxito/Fallo` al aterrizar (H20). **S**~~ ✅
  (lo que el backend suma aparte, como el bono de tirada de una habilidad, sale como término propio;
  en las opuestas, `total vs total → ganador` al caer los dos dados)
- ~~**DAD-4** · Nombres reales en los dos lados (personaje y rival) en vez de "Tú/el enemigo", y
  quitar el truncado a 6rem. **S**~~ ✅ (iniciativa de combate y Tameo; el log ya los pasaba)
- ~~**DAD-5** · `scrollIntoView` solo si la tirada está fuera de la vista y el jugador no ha hecho
  scroll manual en los últimos segundos. **S**~~ ✅ (`lib/scrollTirada.ts`, 4 s)
- ~~**DAD-6** · Color propio de fallo (`danger-400`) y subir el contraste de "necesitas X". **S**~~ ✅
  (todo cerrado el 2026-10-01)

### 4.3 Nuevo componente único: `DiceTray` (bandeja de tiradas) **[P]** **L**
Un solo componente para todas las tiradas, con dos modos (**en vivo** y **histórico compacto**) y
cuatro fases:

1. **Lanzamiento** — dado SVG con su forma real (d20 icosaedro, d6 cubo, d100 = dos d10) que entra
   rodando con rebote y gira con `transform` (sin física ni WebGL). Las caras que se ven al girar
   nunca coinciden con el número final.
2. **Aterrizaje** — el número final con `stamp-in`; crítico y pifia con efecto propio (`DAD-9`).
3. **Modificadores** — chips que entran uno a uno junto al dado, cada uno con el color de su
   atributo: `+5 Fuerza`, `−2 salud`, `+3 habilidad`, `×1,5 ventaja de tipo`. Sustituye al paréntesis
   `(15 −3sal +4hab = 16 ×1.5 ≈24/2)` actual, que es correcto pero difícil de leer.
4. **Veredicto** — el total cuenta hacia arriba y se compara con una **regla horizontal** (1-40) con
   la marca de dificultad y la aguja del resultado; banda final **ÉXITO / FALLO / CRÍTICO / PIFIA**
   con margen ("por 4"). En "vs", las dos agujas en la misma regla, cada una con el retrato o
   iniciales de su lado.

Variantes que cubre (todas las que hoy existen):
| Tirada | Hoy | Con `DiceTray` |
|---|---|---|
| Turno normal / Huir | `DiceRollSingle` + `RollBadge` | modo simple contra dificultad |
| Combate (ataque/defensa) | `DiceRollReveal` + `CombatExchangeBadge` | modo "vs" con multiplicador de tipo |
| Iniciativa (combate y encuentro) | `DiceRollVs` + `IniciativaEncuentroBadge` | modo "vs" sin dificultad, texto "Lo ves primero / Te ve primero" |
| Iniciativa de grupo | lista `CombateGrupoBadge` | **orden de turnos** en fila de retratos con su número |
| Recolección con ventaja | `GatheringDiceReveal` | dos dados, el descartado se apaga y se aparta |
| Segundas tiradas por recurso | `SegundasTiradasBadge` | mini-reglas por recurso, en cascada |
| Sigilo de caza (d100) | badge con `≤ chance%` | dos d10 + **barra de probabilidad** con la zona de éxito marcada |
| Entrada de grupo (d6) | badge "uno más/menos" | d6 con la consecuencia como chip |
| Tameo | `DiceRollVs` + caja verde/roja | modo "vs" con la barra de Felicidad avanzando al final |

### 4.4 Presentación y ritmo
- **DAD-7 · Dónde se ve** (`CFG-20`): *en el registro* (actual), *en primer plano* (un modal ligero,
  centrado, fondo atenuado, que se cierra solo al terminar o con clic) o *solo las importantes en
  primer plano* (iniciativa, combate, Tameo, críticos). **M**
- **DAD-8 · Velocidad**: Dramática ~5 s/dado (actual) · Normal ~1,8 s · Rápida ~0,7 s · Instantánea.
  Los dos dados de un "vs" pueden caer **solapados** (el segundo empieza al 60 % del primero) en vez
  de estrictamente seguidos. **Clic/`Espacio`/`Enter` salta** a la fase final. **S**
- **DAD-9 · Críticos y pifias**: 20 natural → destello dorado, borde de cristal y partículas cortas;
  1 natural → grieta en la cara y sacudida seca. Solo efecto visual, la mecánica no cambia. **S**
- **DAD-10 · Tensión mientras el narrador escribe**: en combate el resultado ya llega antes que la
  narración (`onExchangeResolved`); aprovecharlo para que la bandeja se quede visible con el
  veredicto mientras aparece el texto debajo, en vez de desaparecer. **S**
- **DAD-11 · Accesibilidad**: `aria-live="polite"` con la frase completa ("Tirada de Fuerza: 14 más
  5, 19 contra 15. Éxito."); con animaciones reducidas, aparece directamente la fase final. **S**
- **DAD-12 · Implementación**: una sola animación con `requestAnimationFrame` (o CSS) por dado en
  lugar de decenas de `setTimeout`; secuencia de caras pregenerada sin el número final;
  `GatheringDiceReveal` y `DiceRollVs` pasan a ser configuraciones de `DiceTray`. **M**

### 4.5 Extras **[P]** 🧭
- **DAD-13 · Probabilidad antes de actuar**: "≈65 % de éxito" junto a cada habilidad de combate y a
  cada atributo de Tameo, calculado en cliente (d20 + bono contra la dificultad conocida). 🧭 Decisión
  de diseño de juego: puede quitar tensión; podría ser un ajuste de dificultad *Novato*. **S**
- **DAD-14 · Historial de tiradas**: pestaña en el Diario con las últimas tiradas, filtros por tipo y
  una curiosidad estadística ("tu media de d20: 11,2"). **M**
- **DAD-15 · Dados personalizables**: material del dado (hueso, hierro, cristal azul de Helek Sirik)
  como opción cosmética en Configuración. 🧭 **S**

---

## 5. Sistema de modales (`MOD`)

Hoy hay dos familias: 22 modales sobre `SelectionModalShell` y 8 overlays con cascarón propio (H6).
Todos tienen el mismo ancho (`max-w-md`), la misma entrada (`combat-enter`) y ninguna salida.

- ~~**MOD-1 · `ModalShell` único** **M**~~ — evolución de `SelectionModalShell` que absorbe los 8
  overlays propios:
  - **Tamaños**: `sm` (confirmar), `md` (selección, actual), `lg` (fichas de la enciclopedia,
    Tameo), `xl` (Moverte por la zona, editor de barras), `ceremonia` (pantalla casi completa,
    ver MOD-4).
  - **Cabecera** con icono o retrato opcional, título, subtítulo y botón ✕; **pie fijo** (los
    botones no se van con el scroll del contenido).
  - Escape, foco inicial, atrapado de Tab, **devolver el foco** al elemento que lo abrió, `role`,
    `aria-labelledby`.
  - **Animación de salida** (BAS-7) y **apilado** (z-index gestionado; hoy hay `z-50`, `z-[60]` y
    `z-40` repartidos a mano).

  ✅ 2026-10-02: `components/ModalShell.tsx` con tamaños, cabecera (icono,
  título, subtítulo, ✕ o texto propio), pie fijo, cuerpo con o sin scroll, Escape, Tab atrapado,
  foco devuelto al cerrar y `aria-labelledby`; `SelectionModalShell` es una envoltura suya. Migrados
  Clase, Especialización, Fundar reino, Modo dinámico, Detalle, Moverte por la zona y Mapa
  ampliado. El visor de imagen (`ImagePromptDisplay`) queda fuera a propósito: es un visor a
  pantalla completa sin marco, no un panel (ya cierra con Escape). El apilado lo lleva el gestor de
  capas (`UX-9`). **Queda:** la animación de salida, con `BAS-7` (🧭).
- ~~**MOD-2 · Estados comunes** **S** — `Skeleton` mientras carga (con la altura final aproximada, para
  que el modal no salte, H28), `ErrorBanner` con botón *Reintentar*, `SuccessState` con icono y
  sello animado (hoy cada modal escribe su frase en `emerald-300`).~~ ✅ 2026-10-02:
  `components/EstadosModal.tsx`: `CargandoModal` (filas de esqueleto con la altura final, `aria-busy`),
  `ErrorCarga` (con «Reintentar»; `useAsyncModalData` devuelve `reintentar()`) y `ExitoModal` (sello
  ✓ en tono `moss`). Aplicados en Saquear, Aprender oficio, Campamento, Entregar, Capturar, Viajar,
  Recolectar, Grupos de combate y Parcela. Viajar no ofrece reintentar (carga propia sin el hook).
- ~~**MOD-3 · Teclado en modales** **S** — `Enter` confirma, números `1-9` eligen opción en listas
  cortas (Modo dinámico, Viajar, Clase), flechas recorren la lista.~~ ✅ 2026-10-02: en `ModalShell`
  (`teclaDeModal`): números 1-9 pulsan la opción N marcada con `data-opcion`, flechas arriba/abajo
  las recorren y Enter pulsa la marcada con `data-confirmar` (no si el foco está en un botón o un
  área de texto; al escribir en un campo, números y flechas son del campo). Marcados Modo dinámico
  (con el número delante de cada opción), Viajar, Clase, Especialización y Fundar reino.
- ~~**MOD-4 · Modales de ceremonia** **M** — variante para decisiones grandes o irreversibles (fundar
  reino, clase, especialización, muerte, subida de nivel): ancho grande, ilustración, título en
  Cinzel grande, línea de cristal que se extiende (`line-extend`), botón de confirmar que hay que
  **mantener pulsado** 1 s en lo irreversible en vez del doble clic "Aceptar → Confirmar".~~ ✅ 2026-10-02:
  tamaño `ceremonia` de `ModalShell` (ancho grande, título grande, línea de cristal `line-extend`) y
  `components/BotonMantener.tsx` (mantener 1 s con ratón, toque, Espacio o Enter; soltar antes
  cancela). Aplicado a Clase y Especialización (aviso fijo «No podrás cambiar… más adelante» en vez
  de la pregunta del doble clic) y Fundar reino («Mantén para fundar»). **Queda:** muerte y subida
  de nivel no son modales hoy (la muerte sustituye al composer, la subida es una entrada del
  registro); pasarán a ceremonia si se rediseñan como modales.
- ~~**MOD-5 · `QuantityStepper` compartido** **S** — sustituye las 5 copias (H26): botón *Máx.*,
  mantener pulsado para repetir, rueda del ratón, número editable y vista previa del efecto.~~ ✅ 2026-10-02:
  `components/QuantityStepper.tsx` (−/+ que repiten al mantener, número editable, rueda sobre el
  número enfocado, «Máx.» hasta el `tope` con su motivo) en Curar, Comer, Beber y Recolectar.
  Producción ya usaba `NumeroGuardable`. **Queda:** la vista previa del efecto dentro del propio
  selector (hoy cada modal la enseña en su resumen).
- ~~**MOD-6 · `EntityRow` con miniatura** **S** — cada objeto, NPC, criatura o recurso de un modal
  enseña su miniatura de la enciclopedia o el icono SVG de su categoría (H27).~~ ✅ 2026-10-02:
  `components/Miniatura.tsx` (imagen `thumbnail` de la ficha por `entityType:slug` o por nombre;
  si no hay, el icono de la ficha o uno de reserva) en Curar, Comer, Beber, Entregar (objetos y
  NPC), Capturar y Aprender oficio. **Queda:** Saquear y Recolectar (filas con casillas y grupos,
  más complejas) y los iconos SVG de categoría de `BAS-2` en vez de emojis.

---

## 6. Revisión modal por modal

Todos heredan MOD-1…MOD-6; aquí solo lo específico de cada uno.

### Recursos y supervivencia
- **MOD-10 · Recolectar/Desollar** (`HarvestSelectionModal`) — la tirada pasa a `DiceTray`; los
  recursos encontrados aparecen como **cartas** que se dan la vuelta en cascada (ya hay escalonado de
  150 ms); botón *Coger todo lo que quepa*; barra de capacidad de inventario que se llena en vivo con
  la selección (hoy es una línea de texto); el aviso de "segunda tirada no suficiente" con la tirada
  visible, no solo el texto. **M**
- **MOD-11 · Curar** (`HealSelectionModal`) — la vista previa "Herido → Ileso" pasa a la propia
  barra de salud con el tramo que se recuperaría en verde translúcido; botón *Lo justo para quedar
  ileso* que elige la combinación mínima. **S**
- **MOD-12 · Comer/Beber** (`HungerThirstSelectionModal`) — dos barras de hambre y sed con
  previsualización (hoy porcentajes en texto), las dos columnas Comida/Bebida lado a lado, botón
  *Saciar con lo mínimo*. **S**
- **MOD-13 · Saquear la zona** (`SaquearZonaModal`) — un bloque por cuerpo con retrato, *Marcar
  todo/ninguno* por cuerpo y global, peso/hueco de inventario de lo marcado; los `<input type=checkbox>`
  nativos pasan a casillas con el estilo del juego. **S**
- **MOD-14 · Saquear en combate** (`CombatSelectionModal`) y **Cadáver** (`PostCombatInteractionModal`)
  — mismo tratamiento que MOD-13; el de cadáver enseña la imagen del rival caído en gris. **S**

### Viaje y movimiento
- **MOD-15 · Viajar** (`TravelDestinationModal`) — mini-mapa de la región con el destino resaltado al
  pasar el ratón por cada fila; ordenar por tiempo; icono de peligro/control de facción si se
  conoce; la hora de llegada estimada en fecha ficticia. **M**
- **MOD-16 · Volver al campamento** (`CampSelectionModal`) — se fusiona visualmente con Viajar
  (misma fila, con el tiempo de viaje que hoy no enseña). **S**
- **MOD-17 · Moverte por la zona** (`ZonaMovimientoModal`, 90 vh) — ver
  [roadmap-front-zona.md](roadmap-front-zona.md), que propone sacarlo del modal; resumen: leyenda de formas/colores
  plegable, zoom y desplazamiento con rueda/arrastre, ruta prevista dibujada antes de confirmar,
  atajo `Z`. **M**
- **MOD-18 · Salida de zona** (`ZonaSalidaModal`) — la imagen de la salida a ancho completo con
  degradado y el rumbo como **rosa de los vientos**; si no está visitada, silueta brumosa en vez de
  nada. **S**
- **MOD-19 · Punto de la zona / Grupo** (`ZonePointDetailModal`, `ZoneGroupDetailModal`) — retrato o
  imagen arriba, chips de tipo/color con la misma forma del pin del mapa (círculo, rombo…), acciones
  como botones con icono (Saquear, Desollar, Ir hasta, Ver ficha). **S**

### Personajes, criaturas y compañeros
- **MOD-20 · Tameo** (`TameoModal`) — arreglos DAD-1/DAD-2; retrato grande de la criatura o
  prisionero; los 7 botones de atributo con su color y el valor del personaje (hoy todos iguales y
  sin número); la Felicidad como barra con marcas de umbral y corazones/sellos que se llenan;
  historial de intentos; `bg-emerald-500` a token. **M**
- **MOD-21 · Capturar** (`CapturaModal`) — retrato y estado de salud de cada candidato; cuerdas
  disponibles visibles; animación de cuerda al atar. **S**
- **MOD-22 · Entregar** (`EntregaModal`) — hoy en dos pasos de lista (objeto → persona). Propuesta:
  dos columnas (inventario | personas presentes) y **arrastrar el objeto hasta la persona**, con la
  opción de clic como alternativa; aviso si el objeto es de misión para esa persona. **M**
- **MOD-23 · Equipo de compañero** (`CompanionEquipModal`) — mismo muñeco de ranuras que
  `EquipoPanel` del jugador, en pequeño, con comparador. **M**
- **MOD-24 · Grupos de combate** (`CombatGroupsModal`) — el arrastrar y soltar ya existe: añadir
  resaltado de zona de destino, orden dentro del grupo, retratos, y alternativa por teclado. **S**
- **MOD-25 · Aprender oficio** (`AprenderOficioModal`) — ficha del Maestro (retrato, oficio con su
  icono, qué desbloquea) y coste con el saldo de Goirnos al lado; éxito con sello en vez de texto. **S**

### Progresión y decisiones
- **MOD-26 · Elegir clase / especialización** (`ClaseModal`, `EspecializacionModal`) — variante
  ceremonia (MOD-4): tarjetas lado a lado con ilustración, rol, atributos que favorece (con sus
  colores) y habilidades de ejemplo; comparación directa; confirmación manteniendo pulsado; ocultar
  `ImagePromptSlot` (H17). **M**
- **MOD-27 · Fundar reino** (`KingdomFoundingModal`) — ceremonia: estandarte con el nombre que se
  escribe en vivo, color/emblema del reino (🧭 si se guarda), la región en un mini-mapa y, al
  aceptar, sello y entrada solemne en el registro. Añadir Escape/foco (H6). **M**
- **MOD-28 · Confirmar** (`ConfirmModal`) — tamaño `sm`, icono de advertencia, y en lo irreversible
  mantener pulsado (MOD-4) o al menos foco inicial en *Cancelar*. **S**

### Información
- **MOD-29 · Ficha de detalle** (`DetailModal`, 718 líneas, 4 tipos) — tamaño `lg`; diseño en dos
  columnas (imagen | datos) cuando hay imagen; pestañas para variantes por región/sexo/época (hoy
  apiladas); comparador para objetos equipables (▲▼ por atributo); navegación *anterior/siguiente*
  y "atrás" entre fichas enlazadas; Escape (H6). **M**
- **MOD-30 · Detalle de recurso / parcela** (`RecursoDetalleModal`, `ParcelaDetailModal`) — mismo
  patrón de ficha; la parcela con su producción como barra de progreso hasta la siguiente cosecha. **S**
- **MOD-31 · Relaciones entre facciones** (`RelacionesFaccionesModal`) — hoy lista de pares con
  `presión/100`. Propuesta: **matriz** facción × facción con color por relación y, cuando haya más
  facciones, un grafo; la presión como barra con flecha de tendencia. **M**
- **MOD-32 · Visor de imagen / mapa ampliado** (`ImagePromptDisplay`, `MapZoomModal`) — zoom con
  rueda y arrastre, pantalla completa ya existe; añadir Escape unificado y miniatura de navegación. **S**

### Narrativos
- **MOD-33 · Modo dinámico** (`DynamicModeModal`) — opciones numeradas con teclas `1-3`; la imagen
  con leve paralaje/zoom lento (Ken Burns) mientras se espera; marcador de vueltas (`Vuelta 2 de ~4`
  si se conoce); Escape = *Salir* con confirmación (H6). **S**
- **MOD-34 · Editor de barras de habilidades** (`SkillBarEditor`) — tamaño `xl`, la barra real en
  grande arriba y las habilidades disponibles en rejilla filtrable debajo; asignar también con clic +
  número. **S**

---

## 7. Revisión panel por panel (`PAN`)

Contenedor común: `PanelDrawer` (cajón inferior, `max-w-4xl`, 85 vh).
- **PAN-1 · Cajón** — Escape para cerrar (H6); animación de salida; arrastrar el asa hacia abajo
  para cerrar; recordar la altura; navegar entre paneles con `Tab`/`Shift+Tab` o `Q`/`E` sin
  cerrar; **modo lateral opcional** (cajón desde la derecha que deja ver el registro) para monitores
  anchos. **M**

### Tu personaje
- **PAN-2 · Inventario** — búsqueda, filtros por tipo y orden (nombre, tipo, nivel, recientes) (H29);
  barra de capacidad con colores (hoy texto `text-amber-400`); **rareza/nivel visible** en el borde
  de la carta (`tier` ya existe); menú contextual con clic derecho (Usar, Equipar, Soltar, Ver
  ficha); arrastrar al equipo (`isCompatibleWithSlot` ya existe); vista lista/cuadrícula. **M**
- **PAN-3 · Equipo** — silueta del personaje con las ranuras alrededor (estilo hoja de personaje) en
  vez de rejilla; resaltado de ranuras compatibles al arrastrar; resumen de bonos totales; las 6
  ranuras de consumibles como "cinturón". **M**
- **PAN-4 · Estadísticas** — los 7 atributos como **rueda** (mismo orden que `ATTRIBUTE_RING` de
  `attributeWheel.ts`, con sus colores), para que se vea de un vistazo la rueda de ventajas; reparto
  de puntos con +/− y vista previa antes de confirmar; barra de XP con barra fantasma. **M**
  Nueva subpestaña **Historia** del panel Personaje: **etiquetas ganadas** (Cronista § 8.1) con el
  suceso que las otorgó, y la **biografía viva** del personaje escrita por el Cronista. **M**
- **PAN-5 · Habilidades** (465 líneas) — tarjetas con icono SVG, color del atributo, rol
  (ataque/defensa/utilidad) como forma; filtros por categoría; arrastrar directamente a la barra de
  habilidades y al cinturón de combate. **M**
- **PAN-6 · Compañeros** — tarjetas con retrato, salud, lealtad/felicidad como barra y grupo de
  combate; acceso directo a su equipo (MOD-23). **S**
  Con el Cronista (§ 8.2): **barra de aprobación** con sus **valores** (piedad, honor, codicia…)
  como iconos, las últimas reacciones ("Kaila desaprueba: dejaste morir al prisionero") y aviso
  visible cuando la aprobación cae a zona de abandono. **S**
- **PAN-7 · Reino** (5 secciones) — **análisis completo y propio en
  [roadmap-front-reino.md](roadmap-front-reino.md)**; lo de abajo es solo el resumen:
  - *Visión general*: los indicadores (`KINGDOM_STAT_LABEL`) como medidores con tendencia ▲▼ y
    sparkline de los últimos días, críticos parpadeando una vez. **M**
  - *Edificios y parcelas*: **plano del asentamiento** (cuadrícula de parcelas dibujada) además de la
    lista; construir arrastrando a una parcela. 🧭 **L**
  - *Producción*: cada cadena como fila con barra de progreso hasta el siguiente lote y entradas →
    salidas con iconos; los campos "sin tope"/"∞" con `QuantityStepper`. **M**
  - *Súbditos*: retratos/avatares por raza (`razaTheme`), filtros por rol. **S**
  - *Diplomacia y mercado*: relación con cada facción como barra centrada (de Guerra a Alianza) con
    la paleta por raza; mercado con precios y tendencia. **M**

### El mundo
- **PAN-8 · Mapa** (Zona + Mapa) — **el mapa de zona tiene análisis propio en
  [roadmap-front-zona.md](roadmap-front-zona.md)**; ver ATM-7 (niebla, ruta animada, zoom suave); leyenda unificada
  entre Zona y Berig; botón "centrar en mí". **M**
- **PAN-9 · Diario** — búsqueda en el texto, filtros por canal (personaje/mundo/reino), saltar a
  una fecha ficticia, capítulos por día con separador (NAR-3) y exportar la partida como relato
  (texto/HTML). **M**
- ~~**PAN-9b · Leyendas de tu partida**~~ ✅ 2026-10-05 (`CR-20`: panel «Leyendas» y fichas «En tu partida»; Cronista § 14) — Crónica (por días y semanas), Personajes,
  Facciones, Lugares y Línea temporal, **solo con lo que el personaje sabe**; cada entrada enlaza a
  sus sucesos y a la Enciclopedia; filtros por familia (clima, diplomacia, vida y muerte…). 🧭
  ¿Pestaña del Diario o pestaña propia en el riel "El mundo"? → **panel propio, icono de libro, junto
  al Diario** (`CR-18` Q5, 2026-10-05). **L**
- **PAN-10 · Misiones** — misión seguida fijada en la cabecera (HUD-7); objetivos como lista con
  casillas; recompensa visible con iconos; las cerradas plegadas. **S**
- **PAN-11 · Enciclopedia** (1.574 líneas, 15 pestañas) — las 15 pestañas en un **índice lateral**
  agrupado (Seres · Lugares · Sociedad · Sistemas) en lugar de una fila que no cabe; búsqueda global
  (hoy solo por nombre dentro de la pestaña); marcas de "nuevo" en entradas recién descubiertas;
  **línea temporal** visual para Historia (Era Común / Era de las Semillas); fichas en `DetailModal`
  ampliado (MOD-29). **L**
  Con el Cronista: sección **"En tu partida"** en cada ficha (biografía viva, sucesos conocidos,
  estado actual: muerto, líder, caída); **facciones y NPC nacidos en la partida** aparecen como
  fichas propias marcadas; nada que el personaje no sepa. **M**
- **PAN-12 · Reputación** — bandas como barra segmentada con la posición actual y el umbral
  siguiente; animación al subir/bajar ya existe (`hit-flash`), añadir el número que cambia. **S**
  Con el Cronista: facciones **caídas** atenuadas con su fecha, facciones **nuevas** marcadas, y
  etiquetas `AMIGO_DE`/`ENEMIGO_DE` junto a cada facción. **S**

### Barras y composer
- **PAN-13 · Composer** (`ChatComposer`) — `↑`/`↓` para recuperar acciones anteriores (H31);
  contador suave de longitud; botón de enviar con estado *enviando* animado; los chips de objeto y
  habilidad con su icono SVG. **S**
- **PAN-14 · Barra de habilidades** (`SkillBarHud`/`SkillBarMenu`) — teclas `1-9` con el número
  impreso en cada hueco (H16); hueco no disponible con motivo (energía, montura…) como sombreado y
  tooltip; animación al lanzar. **S**

---

## 8. HUD y dinamismo de partida (`HUD`)

- **HUD-1 · Barras con barra fantasma** — salud, energía, hambre y sed: el tramo perdido se queda
  medio segundo en claro y luego se vacía; solo `transform: scaleX`. **S**
- **HUD-2 · Números que cuentan** al cambiar energía, XP, Goirnos, reputación. **S**
- **HUD-3 · Umbrales críticos**: hambre/sed laten suavemente en zona crítica (reutiliza `pulse-slow`)
  y su icono cambia (plato vacío, gota seca). **S**
- **HUD-4 · Texto flotante** "+15 XP", "−1 energía", "+3 Hierro" que sube desde el elemento que
  cambia; componente `FloatingText` genérico. **M**
- **HUD-5 · Subida de nivel con ceremonia**: viñeta de cristal que recorre la pantalla una vez,
  insignia "Nivel 7" con `stamp-in`, gemas que se encienden con los puntos a repartir y botón directo
  a Estadísticas. **M**
- ~~**HUD-6 · Notificaciones (toasts)**~~ ✅ 2026-10-02 (parte del `0.2`): pila arriba a la derecha con `plank-panel` y borde por tipo
  (`quest` misión, `moss` logro/obtenido, `danger` peligro, `accent` sistema, `accent2` mundo vivo):
  misión aceptada/completada, objeto obtenido, expedición vuelta, cambio de relación entre facciones
  (enlaza con "El mundo vivo, visible" del hito `0.1`). Agrupa repetidas. **M**
  Con el Cronista: es el canal de los **sucesos que el personaje llega a saber** (rumores, caídas,
  guerras, nacimientos notables, consecuencias), filtrados por importancia (`CFG-35`); cada
  notificación abre su entrada en Leyendas. Tras un viaje o descanso de varios días, **una sola**
  notificación resumen ("Mientras viajabas: 3 sucesos") en vez de varias (`UX-31`).
  Hecho en el `0.2`: `lib/notificaciones.ts` (tipos con su borde, agrupar repetidas «×N», tope de
  4), `useNotificaciones` (se van solas a los 7 s) y `components/Notificaciones.tsx`. Avisan:
  misión aceptada/completada, cambio de reputación (verde o rojo), oficio que sube de nivel, objeto
  nuevo en el inventario (solo los que llegan con un turno, no los de la carga) y noticias del
  mundo (`useNoticiasMundo`, `onNuevas`). **Queda:** los sucesos del Cronista filtrados por
  importancia (`CFG-35`) que abren su entrada en Leyendas, y el resumen tras viajes largos
  (`UX-31`); objetos que llegan por `refreshSave` (recolectar, cazar) aún no avisan.
- **HUD-7 · Misión seguida** en la cabecera, con su objetivo actual en una línea. **S**
- **HUD-8 · Barra de "Ocupado"** (`busyUntil`): hoy una línea de texto con cuenta atrás; propuesta:
  barra de progreso real con el icono de la actividad y la hora ficticia de fin. **S**
- **HUD-9 · Reloj del mundo**: la fecha ficticia con un pequeño disco día/noche que gira según la
  hora, y estación/clima con iconos SVG. **S**
- **HUD-10 · Brújula** central que apunta al rumbo de la última salida y tiembla en zonas peligrosas
  (requiere BAS-2). **S**
- **HUD-11 · Cabecera adaptable a 1280 px**: hoy son 6-7 chips en fila que hacen `flex-wrap`; agrupar
  hambre/sed/energía en un bloque compacto con tooltip detallado. **S**
- ~~**HUD-12 · "El mundo avanza"**: indicador discreto (gema que respira junto a la fecha) mientras
  corre el avance diario o el Cronista en segundo plano; **nunca bloquea nada** (`UX-29`). **S**~~
  ✅ 2026-10-02: gema en `GameHeader` (`mundoAvanza`, con `role="status"`). Hoy la señal es la
  ambientación en curso (`worldThinking`); el avance diario corre dentro del turno en el backend.
  **Queda:** engancharla al Cronista en segundo plano cuando exista (`CR-12`).
- **HUD-13 · Etiqueta principal** del personaje bajo su nombre en la cabecera (la de más peso, p. ej.
  "Verdugo de Torgash"), con las demás en el tooltip. **S**
- **HUD-14 · Aviso al desbloquear algo en la Enciclopedia** (usuaria, 2026-10-13, P146 de `QA-27`):
  como el aviso de un objeto nuevo en el inventario, uno cuando se desbloquea una ficha nueva de la
  Enciclopedia, que lleve a ella. **S**

---

## 9. Narración y registros (`NAR`)

- **NAR-1 · Capitular** (inicial grande en Cinzel) en la primera entrada de cada escena o día. **S**
- **NAR-2 · Cursor de pluma** parpadeante mientras el narrador escribe en streaming. **S**
- **NAR-3 · Separadores de escena** con gema y hairlines al cambiar de zona, día o estación. **S**
- **NAR-4 · Retrato pequeño** junto al diálogo de un NPC si la enciclopedia tiene `thumbnail`. **S**
- **NAR-5 · "Ir al final"** flotante cuando el jugador ha subido y llega texto nuevo, con contador de
  entradas nuevas. **S**
- **NAR-6 · Ofertas en el registro** (misión, modo dinámico, recurso, caza): hoy tarjetas con colores
  distintos pero misma forma; darles forma de "carta" con sello del tipo, y que al aceptarlas se
  sellen en vez de desaparecer. **S**
- **NAR-7 · Espera del narrador**: la tarjeta "El Narrador escribe" ya tiene barrido de luz y frases
  rotatorias (`waitingFlavor.ts`); añadir tiempo transcurrido discreto y, pasados ~30 s, una frase
  de tranquilidad ("el narrador local está pensando…"). **S**
- **NAR-8 · Banners de entidad** (`entityBanner`): fundido y leve zoom al cargar, en lugar de aparecer
  de golpe (H10). **S**
- ~~**NAR-9 · Rumores en "El mundo"**~~ ✅ 2026-10-05 (`NoticiaMundo`: un rumor en estilo pergamino con «Desde <región> · pasó el día N» y «Ver en Leyendas»; el texto sigue siendo «Se dice que…», Q8) (Cronista § 9): entradas con estilo propio (pergamino, "Se dice
  en las Llanuras que…"), región y antigüedad del rumor, enlace a Leyendas. **S**
- **NAR-10 · Reacciones de compañeros** en el registro de personaje (Cronista § 8.2): línea breve con
  el retrato y el valor afectado, como el aviso de aprobación de Baldur's Gate 3. **S**
- **NAR-11 · Informe del amanecer**: al cambiar de día, una sola tarjeta plegable que junta la
  crónica del día del Cronista y el informe del Reino (`REI-100`), en vez de dos piezas separadas. **M**
- **NAR-12 · El texto libre, para lo que tiene sentido** (usuaria, 2026-10-12, sale de P71 de `QA-27`): 🧭
  ronda de diseño pendiente. Equipar, curarse, comer y beber, viajar, recolectar o construir ya tienen
  su camino determinista, pero el cuadro de acción acepta cualquier cosa: «Me equipo la Maza orca» se
  narra y no cambia nada, y la jugadora cree que la lleva. El texto libre se centra en lo que solo él
  puede hacer, y lo que tiene botón o panel se lleva allí. Para la ronda de diseño:
  - **Para qué sí** (D&D 5e y Baldur's Gate 3: el máster interpreta lo que no cabe en un menú): hablar
    con quien está en escena, investigar o mirar, acciones creativas o de rol sin mecánica propia, y
    las intenciones que el motor ya traduce sin dudas (atacar en combate).
  - **Para qué no** (X4: todo lo que tiene sistema va por su menú; igual en Medieval Dynasty, Bellwright
    y Manor Lords): si el texto pide algo que tiene camino propio, no se narra como hecho; se responde
    con un aviso determinista y un botón que abre ese camino («Para equipar la Maza orca: Personaje →
    Equipo», con el botón).
  - Falta decidir: qué acciones se desvían, cómo se detectan (las reglas de intención que ya existen,
    sin modelo) y si el cuadro sugiere qué escribir. **M**

---

## 10. Combate (`CMB`)

- **CMB-1 · Indicador de turno** claro: franja superior "Tu ataque" (madera cálida) / "Tu defensa"
  (azul, `plank-panel-defense` ya existe) con transición cruzada. **S**
- **CMB-2 · Ficha del rival con retrato a sangre** (banner a ancho completo con degradado y nombre
  encima) y su salud como barra grande. **S**
- **CMB-3 · Impacto**: sacudida corta de la tarjeta del rival al recibir un golpe y del HUD propio
  al recibirlo (desactivable, `CFG-22`); números flotantes sobre la tarjeta. **M**
- **CMB-4 · Viñeta roja** en los bordes de la pantalla en GRAVE/CONVALECIENTE. **S**
- **CMB-5 · Orden de turnos** en combate de grupo como fila de retratos (DAD, iniciativa de grupo). **M**
- **CMB-6 · Cinturón de habilidades** con color de atributo, rol por forma y probabilidad (DAD-13 🧭);
  hoy rejilla de 2 columnas de texto. **M**
- **CMB-7 · Pantalla de victoria/derrota** con resumen (daño hecho/recibido, botín, XP) antes de
  volver, y animación de "envainar" al cerrar el panel. **M**
- **CMB-8 · Aviso de combate pendiente** ("⚔️ Combatir / 🏃 Huir"): hoy dos botones en la franja
  inferior; darle presencia de encuentro (retrato del rival, dificultad como calavera 1-5). **S**
- **CMB-9 · Subir el tope de 4 combatientes por grupo** a 6 u 8 (usuaria, 2026-10-07): el límite de 4
  nace de los tiempos de narración; en la fase de pulido, al mejorar esos tiempos, se sube
  (`MAX_COMBATIENTES_POR_BANDO` y el tamaño de los grupos de combate). Hito `0.7`. **M**
- **CMB-10 · Castigo por estado en porcentaje** (usuaria, 2026-10-11, sale de P10 de `QA-27`): hoy el
  estado resta una cantidad fija al atributo de la tirada (−2 herido, −5 grave, −10 convaleciente,
  `CONDICION_MALUS`, death.ts), que pesa mucho más a un personaje débil que a uno fuerte. Pasa a un
  porcentaje del atributo; propuesta: −20 % herido, −40 % grave, −60 % convaleciente (como X4, donde el
  daño del casco baja la velocidad en proporción, y Bellwright, donde las heridas recortan aguante y vida
  en proporción). Un rival convaleciente sigue pudiendo actuar y defenderse al rematarlo (decisión de la
  usuaria). Incluye el desglose de la tirada en pantalla («−2 heridas»), los tests de combate y las
  cifras en `cifras-provisionales.md`.

---

## 11. Atmósfera y opciones gráficas (`ATM`)

Todo detrás de `CFG-11` y `CFG-21`.
- **ATM-1 · Ambiente por hora, estación y clima** — el backend ya envía `entorno`: capa fija y barata
  detrás de los paneles que cambia el tinte (amanecer cálido, noche azulada con `crystal-sky`,
  invierno desaturado) y partículas CSS según clima (lluvia, nieve, polvo rojo, niebla). Máximo ~30
  partículas, solo `transform`, pausadas sin foco. **M**
- **ATM-2 · Tema por región** 🧭 — Llanuras = `dust-road`, Cristal Helado = madera escarchada y
  acento frío, Ciénaga Troncal = madera húmeda con musgo, Meseta del Orden = `iron-etched`. Encaja
  con los hitos `0.4`–`0.6`; revisar contra `docs/rpgtarkor/`. **M**
- **ATM-3 · Cielo de cristal animado en el inicio** 🧭 — parpadeo muy lento de pocos cristales y
  paralaje leve con el ratón; hoy es estático por decisión explícita. **S**
- **ATM-4 · Pantalla de carga con lore** — ilustración o mapa, consejo o cita (`waitingFlavor.ts`
  como base) y barra con la gema, en lugar de "Cargando partida...". **S**
- **ATM-5 · Cursor temático** 🧭 — guantelete/pluma en SVG, con opción de cursor del sistema. **S**
- **ATM-6 · Transiciones entre pantallas** con *View Transitions* (fundido de madera, deslizamiento
  entre los 3 pasos previos). **S**
- **ATM-7 · Mapa** — niebla de guerra sobre zonas no visitadas que se disipa al descubrirlas; ruta
  animada durante un viaje; zoom y arrastre suavizados; marcadores SVG. **M**
- **ATM-8 · Viñeta y grano** suaves opcionales sobre la vista de partida para dar profundidad
  (imagen estática superpuesta, coste casi nulo). **S**

---

## 12. Pantallas fuera de la partida (`PRE`)

- **PRE-1 · Inicio** — título "Tarkor" como protagonista (hoy domina la pregunta "¿Cómo quieres
  jugar?"), fondo con el mapa de Berig (`helek-sirik-berig.png` ya existe) oscurecido, menú clásico
  *Continuar · Partidas · Configuración · Salir*; el enlace de admin solo en modo desarrollador. **M**
- **PRE-2 · Elegir mundo** — tarjeta con imagen a sangre y paralaje al pasar el ratón. **S**
- **PRE-3 · Elegir personaje** — retrato grande (sustituye la "G"), atributos como rueda en color
  (PAN-4), "Continuar" deshabilitado que se lea como tal. *Crear desde cero* (68 puntos) con
  reparto visual y vista previa de la rueda. **M**
- **PRE-4 · Partidas guardadas** — miniatura de la última zona, fecha ficticia, nivel, tiempo jugado,
  dificultad con icono; renombrar/borrar con animación; confirmación de borrado con el nombre
  escrito en lo irreversible. **M**
- **PRE-5 · Selector de dificultad** — tres tarjetas con calaveras y lo que implica cada una (hoy
  texto). **S**
- **PRE-6 · Pantalla de error** (`ErrorBoundary`) — botones *Volver al inicio* y *Copiar detalles*
  (versión + error) para reportar (H32). **S**
- **PRE-7 · Multijugador "próximamente"** — mantener, con la misma estética de tarjeta que el resto. **S**

---

## 13. Sonido (`SON`) **[P]** 🧭

La mayor ausencia "de videojuego" (H14). Todo empaquetado; volumen en `CFG-25`.
- **SON-1 · Gestor de audio** (`AudioContext` propio o `howler.js`, ~10 KB): canales, precarga
  perezosa, sin solapar el mismo sonido. **M**
- **SON-2 · Interfaz**: clic de madera/hierro, abrir/cerrar cajón, pasar página en el Diario. **S**
- **SON-3 · Dados**: rodar y aterrizar, distinto en crítico/pifia; sincronizado con `DiceTray`. **S**
- **SON-4 · Combate**: golpe, bloqueo, fallo, muerte; tambor grave al entrar. **S**
- **SON-5 · Ambiente** por región/clima/hora. **M**
- **SON-6 · Música** por estado (exploración, combate, reino, muerte) con fundido cruzado. **L**
- 🧭 Origen (librería libre con licencia compatible o generados) y si la música entra en `0.x` o en
  la Beta.

---

## 14. Calidad: cómo se verifica todo esto (`QA`)

- **QA-1 · Resoluciones de referencia**: 1280×800 (Steam Deck), 1366×768, 1920×1080, 2560×1440, y
  escala de interfaz al 80 % y 150 %. Nada se corta ni hace scroll horizontal.
- **QA-2 · Rendimiento**: 60 fps en la Steam Deck con el narrador generando; ninguna animación en
  bucle fuera de la vista; medir con el panel de rendimiento antes y después de ATM-1.
- **QA-3 · Movimiento reducido**: con `CFG-14 = Ninguna` y con `prefers-reduced-motion`, todo el juego
  sigue siendo usable y las tiradas muestran directamente el resultado.
- **QA-4 · Teclado y mando**: una partida completa sin ratón (guion del hito `0.1`).
- **QA-5 · Sin red**: arrancar sin conexión y comprobar fuentes e iconos (BAS-1, BAS-2).
- **QA-6 · Tests**: cada componente base (BAS-8, `ModalShell`, `DiceTray`) con tests de
  `@testing-library/react` como los que ya existen (`SelectionModalShell.test.tsx`,
  `DiceRoll.test.tsx`).
- **QA-7 · Capturas de referencia**: script de Playwright (Chromium ya está instalado en el entorno)
  que fotografía las pantallas principales para comparar antes/después de cada bloque.

Del `/retro` de la Fase D del `0.2` (2026-10-05, aceptadas todas por la usuaria; van al `0.2`):

- ~~**QA-8 · Tests que no ensucian el catálogo**~~ ✅ 2026-10-05 (`backend/vitest.bdReal.globalSetup.ts`; comprobado: progreso de los NPC idéntico antes y después de la suite): `globalSetup` del proyecto `bd-real` que guarda y
  restaura el progreso de oficio de los NPC (`NpcProfessionProgress`, compartido) y borra los
  interiores de prueba que dejan los tests de cuartel avanzado. Causa del «expected 2399 to be
  greater than 2399» que salió dos veces en la Fase D.
- ~~**QA-9 · Verificar al subagente ligero**~~ ✅ 2026-10-05: en `docs/runbooks/skills-y-modelos.md`, lo que reporta un
  Explore ligero se comprueba con un grep antes de llevarlo a una pregunta de diseño; y en
  `roadmap-cronista.md` § 13.1, el puntero a `avanceDiario.ts` como entrada de todo lo diario por partida.
- ~~**QA-10 · Arranque del entorno**~~ ✅ 2026-10-05 (`.claude/hooks/session-start.sh` + `.claude/settings.json`, solo en la nube; ~20 s con todo ya montado): hook de inicio de sesión que levanta Postgres (crea la base si
  falta, migra y siembra) y el Ollama simulado.
- ~~**QA-11 · Tests rápidos**~~ ✅ 2026-10-05 (`vitest run --changed` en backend y frontend: solo los tests que dependen de lo no confirmado; un cambio en `package.json` o en la config de vitest los lanza todos): `npm run test:rapido` (solo lo relacionado con los cambios) para iterar;
  la suite completa, antes de cada push.
- ~~**QA-12 · Intermitente de `ProduccionSection.test.tsx`**~~ ✅ 2026-10-05 (era un fallo real de `NumeroGuardable`: el efecto que copiaba `valor` al borrador corría también al montar y pisaba lo escrito antes de los efectos; ahora se ajusta en el render solo si `valor` cambia. Test de regresión determinista en `NumeroGuardable.test.tsx`; bucle de estrés 0/80 tras el arreglo, ~1/20 antes): diagnosticarlo con `diagnosing-bugs`
  (1 fallo en ~12 pasadas, 2026-10-05).

Del `/retro` de la Fase D del `0.3` (2026-10-07, PR #28 y #29; aceptadas todas por la usuaria; van al
`0.3`):

- ~~**QA-13 · Comprobación antes de subir**~~ ✅ 2026-10-07 (`.githooks/pre-push`, ~45 s; también corre la cobertura del roadmap): hook `pre-push` en `.githooks/` con `tsc` de backend y
  frontend y `oxlint`; el hook de inicio de sesión lo activa (`git config core.hooksPath .githooks`).
  Motivo: el paso 61a de `CR-61` se subió con un error de `tsc` y la CI solo corre en el PR.
- ~~**QA-14 · Cobertura del roadmap en la CI**~~ ✅ 2026-10-07 (job `roadmap` en `ci.yml`; `FANTASMAS_CONOCIDOS` en `cobertura.py`): un paso de la CI ejecuta `tools/roadmap/cobertura.py` y
  falla con «SIN HITO» distinto de 0 o con un identificador sin definir que no esté en la lista de los
  que ya había (hoy unos 20 `ZON-*`). Motivo: `CR-62` llegó tachada al mapa sin entrada en su roadmap.
- ~~**QA-15 · Variables de entorno en toda la sesión**~~ ✅ 2026-10-07 (se nota desde la próxima sesión): el hook de inicio escribe `DATABASE_URL`,
  `DIRECT_URL` y `OLLAMA_BASE_URL` en `$CLAUDE_ENV_FILE`. Motivo: cada `vitest` necesitaba un `export`
  a mano; sin él fallan 29 archivos.
- ~~**QA-16 · Guía de revisión**~~ ✅ 2026-10-07 (`REVIEW.md` con los puntos de las dos retros; test general en `crafting.test.ts`: frase de ejemplo por receta, y destapó que «Ahumo carne de jusha» también hacía `smokeMeat`, arreglado): `REVIEW.md` con lo que se repitió en las dos revisiones (10 hallazgos
  cada una): procesos de fondo que pueden quedarse a medias, decimales de recursos que se pierden al
  redondear y ticks de varios días con los datos del primero, entidades muertas o en combate que se
  pueden mover, reglas del roadmap, y la regla del ADR 0003 (cada mecánica de viajeros dice cómo la
  usan las facciones). Además, un test general de recetas: cada una con frases de ejemplo y cada frase
  dispara solo la suya (hoy solo las de cocina).
- ~~**QA-17 · Bitácora corta y avisos que faltan**~~ ✅ 2026-10-07 (bitácora de 37 000 a 16 000 caracteres; los avisos de Prisma, en sus comandos): la celda «Tarea en curso» de `traspaso.md` solo con
  la tarea actual y el siguiente paso (hoy ~5 500 caracteres con restos del `0.2`) y una línea en
  `CLAUDE.md` que la limite a 5 líneas; corregir el comentario de `Building.tier` en `schema.prisma`
  (también es el escalón de los edificios de oficio); en la receta de migraciones del runbook, que
  `prisma format` reformatea todo el esquema.

Del `/retro` de las fases pendientes (2026-10-07: `0.2` Fases E y G, `0.3` Fases A, B y C; aceptadas
todas por la usuaria; van al `0.3`). `QA-16` suma tres puntos: una escritura que puede ocurrir a la vez
va bajo el candado del avance o con un update condicionado; quien come o cobra se cuenta una sola vez;
lo que es por persona (recuerdos, aprobación, rencor) solo vale para NPC con nombre, nunca fauna ni
genéricos. Y además:

- ~~**QA-18 · Revisión sin tope de hallazgos**~~ ✅ 2026-10-07: en `docs/runbooks/skills-y-modelos.md`, el
  `/code-review` de cada PR a `main` va con `--max-findings all`. Motivo: cinco revisiones seguidas
  dieron justo 10 arreglos (la de la Fase E, 9); probablemente el tope por defecto.
- ~~**QA-19 · N días de golpe = N veces un día**~~ ✅ 2026-10-07 (`saltoDeDias.integration.test.ts`: `tickKingdom` y el tick del Reino en la base cruzando un cambio de estación; las medias de comida se reparten con `porcionDelDia`, sin restos, y el Reino calcula la comida de cada día con su estación y su reserva. Queda: el mismo test para `producirFacciones` cuando su azar se pueda fijar —hoy usa `Math.random` en el rebaño—): un test por cada proceso del avance diario que compare
  avanzar N días de una vez con avanzar N veces 1 día (misma semilla). Motivo: el salto de varios días
  falló en la Fase E (difundir tras el resumen), en la A del `0.3` (informantes), en la D (bajas) y en
  el PR #29 (estación y reserva del primer día).
- ~~**QA-20 · Retros que no se quedan atrás**~~ ✅ 2026-10-07 (las fases ya cerradas, marcadas «retro ✅» o «sin retro»): `cobertura.py` avisa de una fase ✅ de un
  `plan-roadmap-*.md` sin «retro ✅» en su celda, y la bitácora lleva una línea fija «Retros
  pendientes». Motivo: se acumularon cinco fases sin retro.

Retro del 2026-10-08 (`CR-63`, `CR-65`, `CR-50`, `CR-37`, `CR-67`; propuestas aprobadas por la usuaria):

- ~~**QA-21 · Los principios, donde se diseña**~~ ✅ 2026-10-08: en el paso 2 del runbook de skills,
  cada pregunta de una ronda pasa tres comprobaciones (de qué juego sale, ¿estado o temporizador?,
  ¿apaga o regula?) con el enlace a los principios 9 y 10 del Cronista. Motivo: tres correcciones de
  rumbo de la usuaria en una tanda (ronda sin juegos, «sin asaltos», «cada 7 días»).
- ~~**QA-22 · Reglas de revisión de lo que se escapó**~~ ✅ 2026-10-08: `REVIEW.md` con «Del Reino es
  `esDelReino`», «El tope cuenta al decidir», «Un GET solo lee» y «Listas del cuerpo»; helper
  `idsDelCuerpo` (`routes/saves/cuerpo.ts`) en lugar de las dos copias de `ids()`. Motivo: las tres
  revisiones (18, 13 y 11 hallazgos) repitieron esos cuatro tipos de error.
- ~~**QA-23 · Tiempo de Berig y regiones jugables**~~ ✅ 2026-10-08: entradas en `GLOSSARY.md` (año de
  120 días, unidad de cada fecha; solo Las Llanuras tiene caminos hasta el `0.4`) y línea fija en la
  bitácora. Motivo: un test falló por años de 365 días y otro esperaba campamentos fuera de Las Llanuras.
- ~~**QA-24 · Suite completa en segundo plano**~~ ✅ 2026-10-08: en el paso 3 del runbook, los tests de
  lo tocado en cada paso y la suite del backend (5-6 min) en segundo plano y aparte del push.
  Motivo: una suite encadenada al push pasó del límite de 10 minutos.
- ~~**QA-25 · Cifras provisionales en un sitio**~~ ✅ 2026-10-08:
  [`cifras-provisionales.md`](cifras-provisionales.md) con cada cifra, su valor y su constante; se
  apunta en el mismo commit que la cifra. Motivo: decenas de cifras provisionales repartidas.
- **QA-26 · Revisar las cifras provisionales jugando** (fase de pruebas del `0.7`): pasar por cada
  fila de [`cifras-provisionales.md`](cifras-provisionales.md), ajustar la cifra y borrar la fila.
- **QA-27 · Ronda de pruebas jugando** (`0.3`, pedida por la usuaria el 2026-10-09; pausa el roadmap):
  🚧 en curso. Jugar una partida como una jugadora normal en el navegador (Chromium con Playwright,
  Ollama simulado, viajes acortados), apuntar cada bug o incoherencia en
  [`pruebas-0.3-hallazgos.md`](../records/pruebas-0.3-hallazgos.md) y arreglarlo con su test.
  Hecho (2026-10-09): P1 (zonas saturadas: 2-3 sueltos y grupos de hasta 6), P2 (fauna ambiental
  fuera del mapa, con Colmena de Lebude, Pared de arcilla y Fango de los Quios como recursos), P3
  (la tirada del encuentro cuenta el equipo), P4 (cancelar un viaje), P6 (salir por la salida en la
  que estás), P7 (entrar y salir de las zonas interiores) y P8 (avisos del mapa visibles); P5 no
  aplica (era el Ollama simulado).
  P43 y P44 (interiores de otras partidas: `Location.saveId`) arreglados; el resto de P9-P51,
  apuntados en el registro sin arreglar (la usuaria: solo lo que bloquee). 2026-10-10, los 11 más
  rápidos que eligió la usuaria: P13, P15, P21, P25, P28, P29, P31, P32 (el mapa no entraba en el
  inventario hasta recargar), P35 (y 41 notas internas más en el catálogo), P38 y P42. 2026-10-11
  (la otra cuenta, rama `claude/wonderful-volta-662qt8`, reparto de la usuaria): P9, P11, P12, P14,
  P17, P18, P19, P20, P24, P26, P33 y P51, y los nuevos que salieron jugando: P53 (intro con las
  Llanuras al este), P54 («Chaman»), P55 (en combate de grupo los demás ataques y los golpes gratis
  no salían en el diario) y P56 (dos tiradas para la misma acción). 2026-10-12: P36, P37, P39
  (beber de una fuente sin odre), P41, P45 y P46 (sin comprobar en vivo); P10 pasa a `CMB-10`, P30
  y P40 no aplican; P27 (aviso de riesgo también cuando te cortan el paso), la huida real de P12 (1v1), P47 (el aviso
  de interrupción nombra a quien sale al paso) y P50 (grupos de fauna repartidos); P23 y P48 no
  aplican (por diseño). 2026-10-12, segunda tanda jugando con Gorhorn, sin código salvo bloqueantes:
  P57-P82 apuntados. Comprobados en vivo P12, P17, P27, P33, P39, P50, P53 y P55. P71 pasa a `NAR-12`.
  Arreglado el único bloqueante, P82 (al reaparecer se podía morir en bucle hasta la muerte
  permanente). 🧭 P80 (Carisma 10 para fundar el Reino) espera a la usuaria. **Pausada por la
  usuaria el 2026-10-12.** Falta: P16 (sin reproducir), P49 (ilustración), los pendientes de
  P57-P81 y probar lo propio del `0.3` que no se llegó a jugar (Reino fundado, ganadería, defensa,
  compañeros, «Charlar con NPC», comercio).
  2026-10-12, tercera tanda (P83-P122, de las dos cuentas): P88 arreglado con la opción 2 de la
  usuaria en la zona de inicio; P32 arreglado otra vez (la recompensa de una misión cerrada en
  combate no llegaba a la pantalla). Partida nueva con Gorhorn Cazador: Gistera, el Orco Enfurecido
  y el viaje al Paso de los Pilares Rotos, donde Gorhorn muere atrapado por los Cruzavientos (🧭 P116,
  va con P88 y P89: decide la usuaria; también P109 y P121). Falta: los pendientes de P83-P121 y lo
  propio del `0.3` sin jugar.


Retro del 2026-10-09 (ronda de pruebas `QA-27`; propuestas aprobadas por la usuaria):

- ~~**QA-28 · CI sin Docker Hub**~~ ✅ 2026-10-10 (`ci.yml`: Postgres 16 del runner `ubuntu-24.04` con
  pgvector por apt): la imagen `pgvector/pgvector:pg16` de Docker Hub, sin cuenta, topaba con el límite
  de descargas y dejó el job en rojo sin ejecutar un test (PR #36). Comprobado: CI del PR #37 en verde.
- ~~**QA-29 · Base aparte para jugar**~~ ✅ 2026-10-10 (`tools/playwright-e2e/arrancar-juego.sh`, base
  `tarkor_juego`): los tests dejan partidas, Capitales y lugares en la base `tarkor`, y jugando se
  colaban (P43). Comprobado el 2026-10-10: arranca desde cero y reinicia (dos veces seguidas, un solo backend).
- ~~**QA-30 · Herramientas de pruebas compartidas**~~ ✅ 2026-10-10: los scripts de Playwright de la
  usuaria versionados (`tools/playwright-e2e/`, los de sesiones pasadas en `historico/`), `lib.mjs`
  común (`SAVE_ID` por entorno, Chromium de `/opt/pw-browsers` en la nube; `smoke.mjs` comprobado en
  la nube), `.mcp.json` con `playwright-mcp.sh` y el runbook
  [`rondas-de-pruebas.md`](../runbooks/rondas-de-pruebas.md) (jugar como una jugadora, apuntar todo,
  arreglar solo lo que bloquee). Queda: comprobar el MCP de Playwright en la próxima sesión.
- ~~**QA-31 · Lo de una partida lleva su `saveId`**~~ ✅ 2026-10-10: regla en `REVIEW.md` y test
  `locationConDuena.test.ts` (cada `location.create` del juego pasa `saveId`).
- ~~**QA-32 · Imágenes de zona con el slug de su lugar**~~ ✅ 2026-10-10 (`imagenesZona.test.ts`: falla
  con el archivo que no corresponde a ningún lugar y sugiere el parecido). Motivo: 11 de 21 imágenes
  subidas con otro nombre.
- ~~**QA-33 · Regiones sin artículo en la población**~~ ✅ 2026-10-10 (`repartoFacciones.ts` y
  `regionesSinArticulo.test.ts`). Motivo: P52. Las filas ya copiadas a partidas siguen con artículo;
  `moverPoblacion` las lee igual.

Retro del 2026-10-10 (aplicación de la anterior; propuestas aprobadas por la usuaria):

- ~~**QA-34 · Parar el backend por su PID**~~ ✅ 2026-10-10 (`arrancar-juego.sh`: `logs/backend.pid` y el
  puerto 3001, sin `pkill -f`, que casaba con la orden de quien lo lanzaba y la mataba).
- ~~**QA-35 · Nombres de imágenes en el push**~~ ✅ 2026-10-10 (`.githooks/pre-push`: si el push trae
  `backend/uploads/images/`, pasa `imagenesZona.test.ts`). Motivo: el test de `QA-32` solo corría en la CI.
- ~~**QA-36 · Decir adónde se ha subido**~~ ✅ 2026-10-10 (paso 5 de
  [`skills-y-modelos.md`](../runbooks/skills-y-modelos.md)): «en la rama de trabajo, no en `main`» o
  «en `main` (PR #N)».
- ~~**QA-37 · Reiniciar borra todo lo de la partida**~~ ✅ 2026-10-10 (bug real: Gistera cortaba el
  paso como hostil en una partida recién reiniciada, por el rencor de la anterior). El reinicio ya
  borra recuerdos, consecuencias, etiquetas, hilos, linajes, vasallajes, viajeros, caravanas,
  órdenes de comercio, expediciones, campamentos, grupos de combate, misiones ofrecidas, objetos
  tirados, capturas de maestro y límites de almacén. Test `reinicioCompleto.test.ts`: toda tabla con
  `saveId` se borra o tiene su motivo para quedarse. Pendiente: los `Npc` y `Location` propios de la
  partida (siguen tras reiniciar; hay que borrarlos sin romper referencias).

Retro del 2026-10-12 (hallazgos de `QA-27` en la rama `claude/wonderful-volta-662qt8`; las 6 aprobadas
por la usuaria):

- ~~**QA-38 · La base de los tests, al día sola**~~ ✅ 2026-10-12 (`backend/vitest.bdReal.globalSetup.ts`):
  antes de los tests con Postgres aplica las migraciones pendientes y, si cambiaron las fuentes del
  catálogo (`src/scripts/`, huella en `node_modules/.cache/`), vuelve a sembrarlo. En la CI no (ya lo
  hace el workflow). Motivo: al traer `main`, la base `tarkor` se quedaba sin una columna nueva y con
  el catálogo viejo, y los tests fallaban sin decir por qué.
- ~~**QA-39 · Todos los tests del frontend se ejecutan**~~ ✅ 2026-10-12 (`frontend/vitest.config.ts`:
  `src/**/*.test.{ts,tsx}`). Motivo: un test en `src/data/` no se ejecutaba y pasaba «en verde».
- ~~**QA-40 · Un dato, un sitio**~~ ✅ 2026-10-12: regla en `REVIEW.md` (mismo filtro en los dos
  caminos, sin copias entre backend y frontend, el filtro mira la consulta y no la página) y
  `/code-review` cada 5-6 hallazgos en el runbook de rondas. Motivo: 3 de los 10 fallos de la revisión.
- ~~**QA-41 · Jugar sin el MCP de Playwright**~~ ✅ 2026-10-12 (`tools/playwright-e2e/driver.mjs` y
  `orden.sh`, en su README): navegador abierto que recibe órdenes de JS, solo en `127.0.0.1`, y se para
  por su PID.
- ~~**QA-42 · Marcar hallazgos**~~ ✅ 2026-10-12 (`tools/qa/marca-hallazgo.py`, citado en el runbook):
  cambia el estado de una fila del registro y falla si no hay exactamente una.
- ~~**QA-43 · Índice de `turnResolution.ts`**~~ ✅ 2026-10-12: al principio del archivo, cada bloque de
  `narrateAndPersistTurn` con la clave para buscarlo.

Retro del 2026-10-12, segunda tanda de `QA-27` (jugando con Gorhorn; las 6 aprobadas por la usuaria):

- ~~**QA-44 · Qué se prueba, en qué orden**~~ ✅ 2026-10-12 ([runbook de rondas](../runbooks/rondas-de-pruebas.md)):
  primero lo arreglado que solo tiene tests, luego lo del hito en curso; lo que el roadmap no tiene, no.
  Motivo: la tanda empezó por «Crear desde cero» y por cazar escribiendo, y la usuaria tuvo que reconducirla.
- ~~**QA-45 · La ronda no escribe código**~~ ✅ 2026-10-12 (mismo runbook, paso 4): solo un fallo
  bloqueante; lo demás al registro, las mejoras al roadmap con hito, las retros fuera de la ronda.
- ~~**QA-46 · Ayudas para el MCP de Playwright**~~ ✅ 2026-10-12 (`tools/playwright-e2e/mcp/`: `estado.js`,
  `turno.js`, `mover.js`, `captura.js`): caben en los 60 s del MCP y devuelven el estado en texto; los
  parámetros van en `window.tk` (el MCP no guarda nada entre órdenes).
- ~~**QA-47 · Añadir hallazgos**~~ ✅ 2026-10-12 (`marca-hallazgo.py --nuevo "<hallazgo>" "<estado>"`):
  añade la fila con el siguiente número.
- ~~**QA-48 · Revisar tras una llamada interrumpida**~~ ✅ 2026-10-12 (`CLAUDE.md`): `git status` y
  `git diff` antes de repetirla. Motivo: `NAR-12` entró dos veces.
- ~~**QA-49 · Avisar si el juego no está levantado**~~ ✅ 2026-10-12 (`.claude/hooks/session-start.sh`):
  si existe `tarkor_juego` y el frontend no responde, el inicio de sesión lo dice y da la orden.

Retro del 2026-10-12, último tramo (P82, PR #44; las 4 aprobadas por la usuaria):

- ~~**QA-50 · Sin revisión no hay PR a `main`**~~ ✅ 2026-10-12: gancho de Claude Code
  (`.claude/hooks/revision-antes-de-main.sh`, en `.claude/settings.json`) que bloquea crear o fusionar
  un PR a `main` si la marca de `tools/qa/revisado.sh` no es del mismo commit, y la regla en `CLAUDE.md`.
  Motivo: el PR #43 entró sin `/code-review` y el #44 casi.
  Corregido 2026-10-12 tras el `/code-review` (con permiso de la usuaria): el gancho no estaba versionado
  (`.claude/` va en `.gitignore`; ahora con `git add -f`) y, al fusionar, mira la base y la cabeza del propio
  PR (`gh api`), no el HEAD local; si no puede consultarlo, bloquea.
- ~~**QA-51 · Lo hostil y la jugadora**~~ ✅ 2026-10-12 (`REVIEW.md`): colocar o mover algo hostil dice
  qué pasa junto a la jugadora y donde reaparece, con su test. Motivo: P50 causó P82.
- **QA-52 · Diagnosticar el intermitente de `avanceDiario`** (pendiente): «la economía avanza las copias
  de la partida con su reloj y deja quietas las del catálogo» falló una vez en la suite completa del
  backend (2026-10-12) y pasa suelto. Con `diagnosing-bugs`, como `QA-8` y `QA-12`. Mismo tipo, visto
  el 2026-10-12 (también sobre `main`): en `turn.integration.test.ts`, un hook de «OrdenProduccion» o de
  «Territory.control» supera a veces sus 10 s; cambia de test en cada pasada y pasan sueltos.
- ~~**QA-53 · El juego listo de verdad**~~ ✅ 2026-10-12 (`arrancar-juego.sh`): espera a que `/health` dé la
  base conectada y el frontend sirva, y si no, falla con dónde mirar. Motivo: tras reiniciar el
  contenedor, la partida salió «No se encuentra».

Retro del 2026-10-12, tercera tanda (P100-P122, rama `claude/frontend-improvements-roadmap-0mpckt`;
las 8 aprobadas por la usuaria):

- ~~**QA-54 · La recompensa de misión, por un solo camino**~~ ✅ 2026-10-12: `recompensasComoObjetosNuevos`
  (`questResolution.ts`); el turno y `aceptarQuest` (aceptar la misión y el guion de Gistera) mandan la
  recompensa en `newInventoryItems`, y el frontend la aplica sin recargar. Tests en
  `turn.integration.test.ts` (combate y misión que nace completada). Motivo: P32 volvió.
- ~~**QA-55 · Números de hallazgo sin choques**~~ ✅ 2026-10-12: `marca-hallazgo.py --nuevo` numera por
  encima de la copia local, `origin/main` y las ramas de las dos cuentas (`RAMAS`; `git fetch` antes).
- ~~**QA-56 · Con qué se juega**~~ ✅ 2026-10-12: «Con qué se juega» en `rondas-de-pruebas.md` (Gorhorn,
  Cazador, sin crear desde cero) y «Al jugar» en `CLAUDE.md`, que manda releer el runbook.
- ~~**QA-57 · El driver, con las ayudas del MCP**~~ ✅ 2026-10-12: `orden.sh --ayuda <archivo> '<tk>'`,
  navegador a 1280×720 (`lib.mjs`) y `mcp/interactuar.js`, `opcion.js` y `combate.js`, probadas en vivo.
  `mover.js` corregido: con el mapa ya abierto pulsaba la brújula tapada, y tomaba avisos viejos del diario.
- ~~**QA-58 · El test nuevo, en rojo sin el arreglo**~~ ✅ 2026-10-12: `tools/qa/rojo-sin-arreglo.sh`
  (aparta el arreglo, corre el test por su nombre exacto, exige rojo y luego verde).
- ~~**QA-59 · Textos que vuelven**~~ ✅ 2026-10-12: `comillasEnPantalla.test.tsx` (componentes y páginas)
  y «Textos que se leen» en `REVIEW.md`. De paso, P111 (etiquetas del combate con « ») y P102/P103 (el
  aviso del mapa enseña la frase del backend).
- ~~**QA-60 · Lo que escribe el Ollama simulado**~~ ✅ 2026-10-12: `estado.js` lo marca «[simulado]».
- ~~**QA-61 · «Actualiza con main»**~~ ✅ 2026-10-12: paso 5 de `skills-y-modelos.md`.

Retro del 2026-10-12, último tramo (implementación de `QA-54`…`QA-61` y PR #47; aprobadas por la
usuaria `QA-62`…`QA-65`; la quinta propuesta, regresiones en la ronda, no entra):

- ~~**QA-62 · Sin CI en verde no se fusiona**~~ ✅ 2026-10-12: el gancho de `QA-50` lee las comprobaciones
  del commit de cabeza del PR (`gh api …/check-runs`) y bloquea si alguna no ha terminado en verde;
  paso 6 de `skills-y-modelos.md` (suscribirse y fusionar con el verde) y regla en `CLAUDE.md`. Probado
  sobre el #47 con el backend aún corriendo. Motivo: el #47 se fusionó con el CI corriendo.
- ~~**QA-63 · Los tiempos límite de `turn.integration`**~~ ✅ 2026-10-14: los `afterEach` de los dos bloques llevan su propio límite de 60 s con el motivo (el salto de 7 días es lo que se prueba; acortarlo dejaría el test sin sentido). Comprobado con el bloque entero 3 veces seguidas: 13/13 cada vez. Diagnóstico de entonces: los hooks
  de «OrdenProduccion» y «Territory.control» pasan de 10 s (también en `main`). Diagnóstico del
  2026-10-12 con `diagnosing-bugs`: el `afterEach` hace `prisma.save.delete`, que
  `vitest.bdReal.setup.ts` envuelve para esperar a `esperarTodoElFondo()`; esos tests saltan 7 días,
  así que el borrado espera al avance diario en segundo plano (`avanzarSiCruzaDia`, lanzado tras
  responder el turno), que tarda 6-21 s. Medido: `prisma.save.delete` 6-21 s; el mismo borrado en SQL,
  10-30 ms (sin esperar al fondo, y con interbloqueo 40P01 si se borra mientras avanza). Borrar una
  partida vacía tarda 15 ms: no hay problema de índices. Falta decidir el arreglo: subir el tiempo
  límite de esos hooks (o de `bd-real`) con el motivo, o acortar el avance de 7 días en esos tests;
  luego, comprobar con el bloque entero en bucle (`-t "OrdenProduccion|Territory.control"`, 3 pasadas).
- ~~**QA-64 · Un fallo que vuelve: todos los caminos**~~ ✅ 2026-10-12: «Un fallo que vuelve» en
  `REVIEW.md`. Motivo: P32 volvió dos veces y la revisión del arreglo encontró cuatro caminos más.
- ~~**QA-65 · Parar el juego antes de la suite**~~ ✅ 2026-10-12: `arrancar-juego.sh --parar` (backend,
  frontend y driver) y paso 5 de `rondas-de-pruebas.md`.

Retro de la tercera tanda de `QA-27` (2026-10-12, PR #49;
[propuestas](../records/retro-2026-10-12-qa27-tercera.md), aprobadas todas por la usuaria el 2026-10-13):

- ~~**QA-66 · El push dice qué sube**~~ ✅ 2026-10-13: `.githooks/pre-push` lista los commits que sube y
  que no están en ninguna rama remota conocida, y avisa si no sube ninguno. Motivo: una cadena `&&` cortada por `grep -c` (sale con 1 al contar
  0) dejó P115 sin commit, y el push vacío dijo «todo en verde».
- ~~**QA-67 · Sin `@default` en un campo obligatorio**~~ ✅ 2026-10-13: regla en «Un fallo que vuelve» de
  `REVIEW.md`; fuera `logEntryConHora.test.ts`, que ya cubre el compilador, y
  `esquemaCamposObligatorios.test.ts` falla si `LogEntry.fictionalMinutes` vuelve a tener `@default`. Motivo: P87, el test que leía
  el código no vio 7 creaciones que `tsc` sacó al quitar el `@default(0)`.
- ~~**QA-68 · Renombres en todos los campos**~~ ✅ 2026-10-13: `renombrarHabilidadesDePartida`
  (`habilidadesRenombradas.ts`, la llama `detail.ts`), con una función por campo de
  `CAMPOS_CON_NOMBRE_DE_HABILIDAD`: acciones guardadas, cinturón de combate, barras y usos por combate
  de `NpcState`. Los campos llevan en el esquema «Guarda nombres de habilidad (QA-68)» y el test exige
  que marcas y lista coincidan. Regla en «Cada partida, lo suyo» de `REVIEW.md`. Motivo: P100 no
  renombraba las barras de habilidades.
- ~~**QA-69 · Una fila «Tarea en curso» por rama**~~ ✅ 2026-10-13: la bitácora tiene una fila «Tarea en
  curso · `<rama>`» por cuenta; `tools/qa/bitacora.py` (en `pre-push`, sobre la bitácora del commit que
  se sube) exige la rama en el nombre, una sola fila por rama y 600 caracteres como mucho; `CLAUDE.md` lo dice. Motivo: las dos cuentas escribían en la misma celda y se
  contradecían.
- ~~**QA-70 · Test del orden del diario en un turno**~~ ✅ 2026-10-13: el orden de las líneas tras la
  narración del turno lo decide `lineasTrasElGolpe` (`intercambiosContraJugadora.ts`) y lo prueba su test:
  brújula, subida de nivel, desbloqueos de clase y de oficio, ataques recibidos con tirada y golpes gratis.
  `turnResolution` crea primero las habilidades nuevas y luego escribe las líneas en ese orden. Los
  ataques con tirada también pasan tras la subida de nivel y la brújula va al final. El frontend las
  pinta al momento en ese orden (`intercambiosExtra` de la respuesta, también la subida de nivel), así
  que se ve igual que tras recargar. Motivo: P117 se arregló dos veces y no tenía test.

Retro del PR #51 (documentos reutilizables, 2026-10-13), aprobada por la usuaria:

- ~~**QA-71 · Documentos con comandos comprobados**~~ ✅ 2026-10-13: criterios en el `README.md` de
  `docs/arquitectura/reutilizables/`: cada comando, comprobado o marcado «(sin verificar)»; cada
  afirmación sobre el proyecto, con su archivo y comprobada con `grep`; cómo comprobar archivos de
  modelos y etiquetas de Ollama. Motivo: 10 de los 15 hallazgos del `/code-review` del PR #51 eran
  comandos sin probar o datos de Tarkor sin mirar.
- ~~**QA-72 · Traer `main` al empezar y al fusionar**~~ ✅ 2026-10-13: paso 5 de «Al empezar cualquier
  sesión» en `CLAUDE.md` y nota en el paso 5 del runbook. Al empezar cada tarea y al fusionar cada PR, `git fetch` y
  `git merge origin/main` (merge, no rebase: las ramas están subidas). Si el conflicto toca la misma lógica
  por los dos lados o dos migraciones, se consulta a la usuaria. Motivo: el PR #50 de la otra cuenta
  no se vio hasta preparar el PR #51. Sustituye a las propuestas de avisar en el pre-push y en el
  inicio de sesión.
---

Retro del PR #50 (2026-10-13; [propuestas](../records/retro-2026-10-13-pr50.md), aprobadas todas por la
usuaria el 2026-10-13):

- **QA-73 · Diario que el frontend escribe por su cuenta** (🚧 2026-10-13: hecho y con tests; jugado en
  una acción bloqueada, huir antes del combate (P131), Explorar fallido (P138) y, el 2026-10-14, huir
  durante un combate (contra Cruzavientos: tirada de Destreza con su dado y la entrada guardada). Falta
  la caza sigilosa fallida, que solo sale contra una presa 2 niveles por debajo: con Gorhorn a nivel 2 y
  la fauna más floja a nivel 1, no se puede provocar hasta nivel 3):
  - huir antes y durante el combate y la respuesta a una acción bloqueada devuelven la entrada guardada
    (`logEntry`) y el frontend la pinta tal cual; la huida de durante el combate se guarda ya como combate;
  - Explorar: la línea del dado lleva el id de la entrada guardada y, al caer el dado, se sustituye por
    ella con su tirada completa (igual que tras recargar);
  - fuera los respaldos muertos de Explorar fallido y caza sigilosa, porque el backend ya devuelve
    siempre su entrada (los tipos lo exigen);
  - `lineasLocalesDelDiario.test.ts` lista los prefijos de `id` que puede inventar el frontend
    (`<prefijo>-${Date.now()}` y `nextId(...)`: errores y la acción de la jugadora) y falla con uno nuevo;
  - regla en «Sin copias entre backend y frontend» de `REVIEW.md`.
  Motivo: P117 se veía mal en vivo por la línea «sube a nivel» del frontend.
- ~~**QA-74 · Tests de las herramientas de `tools/qa/` y del gancho**~~ ✅ 2026-10-13: `tools/qa/tests/`
  (`unittest`, 13 tests, sin dependencias) para `bitacora.py`, `marca-hallazgo.py` y
  `prepush-ramas.sh`, la parte del gancho que mira cada rama (sacada de `.githooks/pre-push` para poder
  probarla con repos de git de prueba; comprueba la bitácora de cada commit nuevo, no solo del último).
  Los corre el job `roadmap` de la CI. Motivo: 4 de los 11
  hallazgos del `/code-review` del #50 eran de esas herramientas.
- ~~**QA-75 · `/code-review` al cerrar cada tanda de 3 o más tareas**~~ ✅ 2026-10-13: paso 5 de
  `skills-y-modelos.md`. Motivo: las dos últimas tandas salieron con 11 y 12 fallos que solo vio la
  revisión final.
- ~~**QA-76 · `estado.js` con el nombre en los avisos**~~ ✅ 2026-10-13: los avisos se buscan elemento a
  elemento (párrafos, encabezados, listas) uniendo sus trozos con un espacio, así los chips de nombre
  quedan en su frase y «¡Victoria!» (en un `h3`) también sale. Motivo: «  te golpea…» sin quién,
  parecía un fallo del juego.

Retro del PR #53 y de los 12 arreglos de su `/code-review` (2026-10-13), aprobada por la usuaria (1-4 de 5):

- ~~**QA-77 · `/code-review` antes de crear el PR**~~ ✅ 2026-10-13: `CLAUDE.md` y los dos runbooks dicen
  «`/code-review` antes de crear el PR a `main`; `/retro` después de fusionarlo». Motivo: «al final, con
  el PR» se leyó como después de fusionar y los 12 fallos del #53 llegaron a `main`.
- ~~**QA-78 · Una regla nueva, en todos sus caminos**~~ ✅ 2026-10-13: regla en «Un dato, un sitio» de
  `REVIEW.md`. Motivo: 7 de los 12 fallos del #53 eran una regla aplicada solo en el camino que se jugó.
- ~~**QA-79 · Comprobaciones en las rutas de partida**~~ ✅ 2026-10-13: `comprobacionesDeRutas.test.ts`
  recorre las rutas `POST /saves/:id/...` y falla si alguna no rechaza la partida terminada y la muerte
  pendiente, salvo 8 excepciones con motivo. Arregla las 12 que no lo hacían (misiones, bandos,
  propuestas, grupos de combate, comercio, dejar a un compañero, menú del NPC, viajeros, huir) con
  `rechazarSiNoAdmiteAcciones` (`shared.ts`) o la comprobación que faltaba. Motivo: `/npc-interaction/abrir`.
- ~~**QA-80 · El test de `factionRelations` con la base local**~~ ✅ 2026-10-13: buscaba Serhu y Helsig
  con `findFirst` sin `saveId: null` y, con partidas en la base, cogía la copia de una partida: fijaba 65
  en esa copia y la ruta leía la del catálogo (70). Ahora pide las del catálogo. El código de
  producción ya busca por `id` o por `saveId`.

Retro del PR #54 (2026-10-13), aprobada por la usuaria (1 de 2):

- ~~**QA-81 · «Un dato, un sitio» antes del commit**~~ ✅ 2026-10-13: el paso 3 del runbook
  (`skills-y-modelos.md`) pide repasarla antes del commit de un arreglo. Motivo: 4 de los 12 hallazgos
  del `/code-review` del #54 eran reglas de `REVIEW.md` que solo se leen al revisar (una regla aplicada a
  medias en P137, P90 y P132, y una copia en el frontend de lo que decide el backend).

Retro del PR de la ronda `QA-27` del 2026-10-14 (P147-P187) y de los 8 arreglos de su `/code-review`,
aprobada por la usuaria (las 6):

- ~~**QA-82 · El catálogo de la base de juego, al día**~~ ✅ 2026-10-14: `arrancar-juego.sh` guarda una
  huella de `seed-catalog.ts` y todo lo que importa (`huella-catalogo.py`, en `logs/`) y vuelve a sembrar
  el catálogo cuando cambia (unos 7 s). Motivo: P174, la ronda probó P136 con el catálogo de antes del arreglo.
- ~~**QA-83 · El efecto secundario de un arreglo de la rama se arregla antes del PR**~~ ✅ 2026-10-14:
  paso 4 de `rondas-de-pruebas.md`. Motivo: P151 (de P123) se vio jugando y quedó «pendiente» hasta que
  lo cogió el `/code-review`.
- ~~**QA-84 · El resumen del registro de hallazgos sale de la tabla**~~ ✅ 2026-10-14:
  `marca-hallazgo.py` rehace el resumen de la cabecera al escribir; `--resumen` lo rehace y
  `--resumen --comprobar` lo mira en la CI. Motivo: las listas a mano se quedaron desfasadas (`/code-review`).
- ~~**QA-85 · Tarea tachada, tarea en la bitácora**~~ ✅ 2026-10-14: `bitacora.py --cerradas` (desde el
  pre-push, desde lo que ya tiene la rama remota) falla si una tarea pasa a tachada en un roadmap y no
  sale tachada en «Hecho recientemente»; no cuentan las movidas de hito («→»), lo nombrado dentro de un
  título ni lo ya cerrado en `main`.
  Motivo: `QA-63` cerrada en los roadmaps y «diagnosticado» en la bitácora.
- ~~**QA-86 · Capturas y datos de la partida en el runbook**~~ ✅ 2026-10-14: `shot('nombre')` y `psql`
  contra `tarkor_juego` en «Con qué se juega». Motivo: un envoltorio propio de capturas, una carpeta
  `shots/` suelta y seis scripts temporales de Prisma para consultar la partida.
- ~~**QA-87 · Moverse por el mapa de zona**~~ ✅ 2026-10-14: línea en el runbook; el viaje directo es de
  las monturas. Motivo: P164.

Retro antes del PR de los hallazgos de `QA-27` (tandas 1 y 2, 2026-10-15,
[registro](../records/retro-2026-10-15-hallazgos-qa27.md)), aprobada por la usuaria (las 2):

- ~~**QA-88 · Los tests de lo que cambia, en el push**~~ ✅ 2026-10-15: `tools/qa/tests-relacionados.sh`
  desde `.githooks/pre-push` pasa `vitest related` sobre los archivos cambiados (backend, solo el proyecto
  `unit`; frontend, todo). Para la rama entera, cerca de un minuto. Motivo: P160 rompió 13 tests de
  `recolectar.test.ts` y se vio al pasar la suite completa; con el arreglo quitado, el script sale en rojo
  con esos 13.
- ~~**QA-89 · Lo que sale de una columna JSON se comprueba**~~ ✅ 2026-10-15: regla en `REVIEW.md` («Un
  dato, un sitio»). Motivo: `motivoNoEntregable` tumbaba `GET /saves` con `h.objeto!` (lo cogió el
  `/code-review`).
- ~~**QA-90 · Las plantillas que copian las partidas no se mueven sin pensarlo**~~ ✅ 2026-10-17 (retro del PR #60):
  `posicionesPlantillas.test.ts` (instantánea de la posición de cada RECURSO y EDIFICIO del catálogo) y regla en
  `REVIEW.md` («Un fallo que vuelve»). Motivo: mover el recinto de múrgoles lo duplicaba en las partidas viejas.
- ~~**QA-91 · Sin retro no hay marca de revisión**~~ ✅ 2026-10-17: `tools/qa/revisado.sh` exige una
  `docs/records/retro-*.md` añadida en la rama con su `**Estado` decidido por la usuaria. Motivo: el PR #60 se
  creó con una retro corta y sin presentar.
- ~~**QA-92 · El resumen del registro de hallazgos lee el último estado**~~ ✅ 2026-10-17: en
  `marca-hallazgo.py`, «reabierto» solo cuenta sin un ✅ detrás, «en parte» vale con o sin paréntesis y
  `--comprobar` avisa de un estado contradictorio (tests en `tools/qa/tests/`). Motivo: P141, P164, P186 y P187
  salían en el grupo equivocado.
- ~~**QA-93 · Cómo sacar los muros de una zona**~~ ✅ 2026-10-17: `tools/zona/rejilla.sh` (cuadrícula con las
  etiquetas de casilla y los muros en rojo) y el apartado «Muros de una zona» de
  `docs/runbooks/nuevo-elemento-catalogo.md`, con puntero desde `murosZona.ts`.
- ~~**QA-94 · Un aviso de React hace fallar el test**~~ ✅ 2026-10-17 (retro de la ronda tras el PR #60):
  `frontend/src/test/avisosDeReact.ts` (`setupFiles`) falla el test con claves repetidas, props desconocidas o
  `act`; la suite no tenía ninguno. Con el arreglo de P197 y su test (opciones del menú sin repetir). Motivo: P197
  llegó a `main` con cinco avisos de React por render y la suite en verde.
- ~~**QA-95 · «Directamente a main» no quita la retro**~~ ✅ 2026-10-17: línea en `CLAUDE.md` («Ramas y `main`»).
  Motivo: el PR #61 se creó con una retro escrita para pasar la marca, sin presentarla.
- ~~**QA-96 · Ayudas de Playwright para cruzar zonas**~~ ✅ 2026-10-17: `mcp/viajar.js` (anda a una salida, pasa
  los encuentros tranquilos, confirma Viajar/Entrar/Salir y espera a llegar), `mcp/puntos.js` (puntos del mapa con
  sus coordenadas de pantalla) y `mover.js` con `textContent`. Comprobadas jugando (Pozo → Hondonada).
- ~~**QA-97 · Las consultas SQL de una ronda**~~ ✅ 2026-10-17: en `rondas-de-pruebas.md` («Capturas y datos de
  la partida»), comprobadas contra `tarkor_juego`.
- ~~**QA-98 · Tests de integración de lo que cambia, en el pre-push**~~ ✅ 2026-10-19 (retro de P189-P205):
  `tests-relacionados.sh` corre también, del proyecto `bd-real`, el `foo.integration.test.ts` de cada `foo.ts`
  cambiado y los tests de integración cambiados. Motivo: P196 rompió `ofertaNombre.integration.test.ts` y subió.
- ~~**QA-99 · La oferta del encuentro, en sus dos sitios**~~ ✅ 2026-10-19: comentario junto a cada construcción
  (`zona.ts` y `turnResolution.ts`) y regla en `REVIEW.md` («Un dato, un sitio»). Motivo: P190 y P193 quedaron
  en uno solo hasta el `/code-review`.
- ~~**QA-100 · El catálogo siembra el origen de los puntos de zona**~~ ✅ 2026-10-19: `datosDePlantillaZonePoint`
  (`scripts/plantillaZonePoint.ts`) con su test, y el test de partida comprueba que el clon copia los campos.
  Motivo: P189 (sin origen, ningún animal tenía territorio).

Proceso de pruebas (usuaria, 2026-10-19: menos tokens y cobertura de todo lo implementado):

- ~~**QA-101 · Matriz de cobertura de las pruebas**~~ ✅ 2026-10-19: `tools/qa/matriz-pruebas.py` y
  `docs/records/matriz-pruebas.md`, una fila por tarea cerrada del `0.0` al `0.3` con bloque y estado (jugado,
  solo tests, sin jugar, no se juega); da «SIN JUGAR: N de M» por bloque y el pre-push exige la fila de cada tarea
  cerrada. Estado inicial clasificado a mano: 123 de 169 sin jugar (el núcleo del `0.1` no tiene ID y no cuenta).
- ~~**QA-102 · Escenarios preparados y avanzar días**~~ ✅ 2026-10-19: `tools/qa/escenario.sh` guarda la base de
  juego entera como instantánea (`tools/qa/escenarios/<nombre>.dump`, menos de 1 MB, con su línea en el README),
  la carga con las migraciones y el catálogo de ahora y avanza N días (`scripts/avanzarDias.ts`, el avance diario
  de siempre: 3 días en 3 s). Se llega jugando una vez y se guarda; las instantáneas las añade cada ronda.
- ~~**QA-103 · Recorridos que pasan o fallan**~~ ✅ 2026-10-19: `tools/playwright-e2e/recorrer.mjs` y
  `tools/qa/recorrer.sh` pasan los recorridos de `recorridos/` (cada uno con sus hallazgos y su escenario, que se
  carga una vez por grupo) y dan una línea por recorrido. El primero, P194 (en verde). Los demás los deja cada ronda.
- ~~**QA-104 · Estado en texto**~~ ✅ 2026-10-19: `mcp/estado.js` da en unas 10 líneas HUD, modales, la tarjeta
  del encuentro con sus botones, avisos, final del diario y combate; captura solo si algo no cuadra.
- ~~**QA-105 · Rondas por bloques**~~ ✅ 2026-10-19: «Una ronda, un bloque» en `rondas-de-pruebas.md`: qué falta
  (matriz), escenario, jugar en texto con recorridos, apuntar en el registro y en la matriz, y cerrar el bloque.
- ~~**QA-106 · Skill `opt-tokens`**~~ ✅ 2026-10-19 (usuaria): retro de gasto basada en `/retro` y en la guía oficial
  de costes de Claude Code. `.claude/skills/gw-opt-tokens/medir.py` mide el uso real de la API de la sesión, el contexto
  medio por llamada y lo que cada herramienta y resultado arrastra; `SKILL.md` lista las palancas y el proceso
  (medir, buscar, proponer, aplicar lo aprobado); `proyecto.md` es lo propio de Tarkor (en otro proyecto se reescribe).
- ~~**QA-107 · Más comprobaciones en la CI**~~ ✅ 2026-10-19 (usuaria): esquema sin migración pendiente (`prisma migrate
  diff`), build del frontend (Vite), escenarios de pruebas que se restauran y aceptan las migraciones
  (`tools/qa/comprobar-escenarios.sh`), matriz de cobertura, bitácora (y tareas tachadas en un PR), enlaces de los
  `.md` (`tools/qa/enlaces-md.py`, 3 arreglados) y sintaxis de las herramientas. El nombrado de las imágenes ya estaba
  (`imagenesZona.test.ts`, en los tests del backend).
- ~~**QA-108 · Mapa del agente**~~ ✅ 2026-10-19 (usuaria): [`docs/mapa-agente.md`](../mapa-agente.md), por sistema
  (turno, zona y encuentros, combate, reino, súbditos, Cronista, caza, catálogo) las funciones de entrada como
  `` `ruta#función` ``, sus tests, tablas, cómo llegar en la interfaz y trampas conocidas, más «qué no leer» y los
  comandos. `tools/qa/mapa-agente.py` comprueba en la CI y el pre-push que cada referencia existe. Puntero en
  `CLAUDE.md` y en `docs/README.md`. Se mantiene al día en el mismo commit que cambia lo que nombra.
- ~~**QA-109 · Compactar antes**~~ ✅ 2026-10-19 (usuaria, `/opt-tokens` previo al PR): `CLAUDE_CODE_AUTO_COMPACT_WINDOW=300000`
  en el `env` de `.claude/settings.json`. La sesión crecía de ~76k a ~742k tokens entre compactaciones (media 428k por
  llamada); con el tope en 300k la media baja a ~190k, ~55 % menos de entrada por llamada.
- ~~**QA-110 · Sesión nueva tras cada PR fusionado**~~ ✅ 2026-10-19 (usuaria): al fusionar, Claude le recuerda a la
  usuaria `/clear` u otra sesión (runbook `skills-y-modelos.md`, paso 6); Claude no puede compactar por su cuenta.
- ~~**QA-111 · Curva de contexto en `medir.py`**~~ ✅ 2026-10-19 (usuaria): suelo y techo medios entre compactaciones y
  llamadas por tramo, para ver sin cálculos aparte si compensa compactar antes.

**Retro del PR del proceso de pruebas** (2026-10-19, [retro](../records/retro-2026-10-19-proceso-pruebas.md);
aprobadas las cuatro por la usuaria):

- ~~**QA-112 · `.claude/` versionado sin `-f`**~~ ✅ 2026-10-19: `.gitignore` con `.claude/*` y excepciones para
  `settings.json`, `hooks/` y `skills/`; fuera el `.pyc` que subió el `-f`.
- ~~**QA-113 · Cada herramienta con su test**~~ ✅ 2026-10-19: tests de `mapa-agente.py`, `enlaces-md.py`,
  `matriz-pruebas.py` y `medir.py`, y `test_herramientas_con_test.py`, que falla si una herramienta nueva de
  `tools/qa` o de una skill llega sin el suyo (las que piden el juego o Postgres, en una lista con el porqué).
- ~~**QA-114 · `opt-tokens` mira primero la curva**~~ ✅ 2026-10-19: el paso 1 lee contexto medio y tramos antes de
  proponer y arregla `medir.py` si las cifras no cuadran; `proyecto.md` con las cifras buenas.
- ~~**QA-115 · Fecha de la bitácora al día**~~ ✅ 2026-10-19: `bitacora.py --fecha`; el pre-push falla si un commit
  que cambia la bitácora deja «Actualizado» con un día anterior.
- ~~**QA-116 · Compactar sin perder contexto**~~ ✅ 2026-10-19 (usuaria): `tools/qa/recuperar.py "<regex>"` busca en el
  registro de la sesión lo de antes de compactar (fragmentos recortados, sin resúmenes, subagentes ni búsquedas
  previas); `recuperar.py --estado` lo pone el gancho de `SessionStart` tras cada compactación (fila de la
  bitácora, `git status`, commits, compactaciones llevadas); presupuesto de 1 a 5 compactaciones por tarea en el
  `gw-selector`, con los cortes al acabar cada sub-bloque.
- ~~**QA-117 · Planificar con el grande, escribir con el medio**~~ ✅ 2026-10-19 (usuaria): `medir.py` reparte la
  entrada por modelo (sesión principal y subagentes de `<sesión>/subagents/`); `gw-opt-tokens` lo mira; el runbook
  `skills-y-modelos.md` manda la implementación con plan cerrado a un subagente `sonnet` y la revisión a la sesión
  principal. La sesión del 2026-10-19 llevó el 92 % de la entrada en Opus.
- ~~**QA-118 · Escalera de modelos y topes para subagentes**~~ ✅ 2026-10-19 (usuaria; ideas del workflow
  `implement-afk`): se empieza en el peldaño más barato y se sube uno por fallo, tope de dos fallos, un fallo al
  arrancar no cuenta, una tanda sin supervisión que no cierra nada para, y cada tarea nueva lleva su `modelo:` en
  el roadmap (`gw-selector` y runbook `skills-y-modelos.md`).
- ~~**QA-119 · Registros de sesión de prueba con la forma real**~~ ✅ 2026-10-19 (retro, segunda vuelta, 5): un
  único constructor de líneas en `tools/qa/tests/comun.py` (`respuesta`, `orden`, `resultado`, `aviso`,
  `compactacion`, `ruido`, `registro`), copiado del formato real, para `test_medir.py`, `test_recuperar.py` y
  cualquier herramienta nueva que lea registros.
- ~~**QA-120 · Test de los ganchos de `.claude/settings.json`**~~ ✅ 2026-10-19 (retro, segunda vuelta, 6):
  `test_settings.py` exige `matcher` en cada `SessionStart`, solo `recuperar.py --estado` al compactar y que cada
  orden apunte a un archivo que existe.
- ~~**QA-121 · Sesión directora: skill `orchestrate-dealer`**~~ ✅ 2026-10-19 (usuaria: no depender de `/clear`):
  la principal parte la tarea y reparte cada trozo a un subagente de contexto limpio que devuelve 15 líneas; tope de
  compactación a 200k; el `gw-selector` y el runbook (pasos 1 y 6) la piden en toda tarea de más de un paso. Sustituye
  la sesión nueva tras cada PR de `QA-110`. De `implement-spec` (Matt Pocock): encargos con punteros y
  frontera de arreglos en paralelo, cada uno en su worktree. Pendiente: medirla en el piloto (ronda del Reino) con `/gw-opt-tokens`.
- ~~**QA-122 · Puntos de `/clear`**~~ ✅ 2026-10-19 (usuaria, tras la ronda del Reino con 30 compactaciones): Claude
  recomienda `/clear` en puntos estables (tarea o tanda cerrada, ronda o bloque de pruebas cerrado, PR fusionado,
  contexto por encima de ~200k o presupuesto de compactaciones gastado), con la sesión lista antes (commit, push y
  bitácora con el siguiente paso); nunca entre el `/code-review` y la `/retro`. Tope de compactación de vuelta a 300k
  y gancho de `SessionStart` para `clear` con `recuperar.py --estado`. Runbook `skills-y-modelos.md`, paso 1.

Del `/gw-opt-tokens` y la `/retro` previos al PR de la ronda `QA-105` (usuaria, 2026-10-19: todo aprobado):

- ~~**QA-123 · Tope de compactación de vuelta a 200k**~~ ✅ 2026-10-19: con 300k el techo pasó de ~145k a ~220k y el
  medio por llamada, de ~115k a ~150k. `.claude/settings.json`, runbook `skills-y-modelos.md` paso 1,
  `gw-orchestrate-dealer` y `gw-selector`.
- ~~**QA-124 · Rondas en un subagente `sonnet`**~~ ✅ 2026-10-19: la ronda `QA-105` la jugó la principal con Opus
  (1.150 órdenes de Bash). `rondas-de-pruebas.md` («Quién juega») y la regla de rondas de `gw-orchestrate-dealer`.
- ~~**QA-125 · Ayudas del driver que fallaban**~~ ✅ 2026-10-19: `interactuar` también pulsa el `menuitem` del menú
  del NPC del mapa; `opcion` elige por número la n-ésima `[data-opcion]` (el número va en un `span aria-hidden`
  y no entraba en el nombre del botón); `pelear` nuevo (acercarse, interactuar, «Combatir» y rondas). README de
  `mcp/`. Pendiente: estrenarlas en la próxima ronda.
- ~~**QA-126 · `/code-review` de cada arreglo de subagente antes de fusionarlo**~~ ✅ 2026-10-19: los arreglos de
  P215-P220a llegaron con 9 fallos que solo cazó la revisión del PR. `gw-orchestrate-dealer` (Reglas) y, en el
  encargo, buscar a todos los que usan lo que se cambia.
- ~~**QA-127 · `medir.py` por tramo**~~ ✅ 2026-10-19: medio y techo de los últimos 8 tramos y medio sin el primer
  tramo a medias; el medio de 24 h mezclaba topes distintos. Test en `test_medir.py`.
- ~~**QA-128 · `orden.sh` guarda la respuesta**~~ ✅ 2026-10-19: entera en `tools/playwright-e2e/shots/ultima-respuesta.txt`
  (ignorado por git), 40 líneas en pantalla (`ORDEN_LINEAS`).
- ~~**QA-129 · Calidad primero en `opt-tokens`**~~ ✅ 2026-10-19 (usuaria): cada propuesta dice su riesgo para la
  calidad y su contrapeso; al medir un cambio aplicado se mira también lo que costó en calidad. `proyecto.md` al día.
- ~~**QA-130 · La `/retro` revisa las skills propias y el `/code-review`**~~ ✅ 2026-10-19 (usuaria): dónde fallaron
  o se quedaron cortas en lo revisado, y la mejora.
- ~~**QA-131 · Revisión de cada rama de subagente en el paso 3 de `orchestrate-dealer`**~~ ✅ 2026-10-20 (usuaria): en la
  tanda P223-P237 se fusionaron 8 ramas sin la revisión de `QA-126` (estaba solo en «Reglas») y el `/code-review` final
  encontró 17 hallazgos. La hace un subagente revisor antes de fusionar.
- ~~**QA-132 · Los subagentes en paralelo no tocan los registros compartidos**~~ ✅ 2026-10-20 (usuaria): los hallazgos
  vuelven en `HALLADO` y los apunta la principal, como la bitácora; `pruebas-0.3-hallazgos.md` chocaba al fusionar.
- ~~**QA-133 · Campo `HERRAMIENTAS:` en la vuelta del subagente**~~ ✅ 2026-10-20 (usuaria): los fallos del driver van a
  `rondas-de-pruebas.md`; apuntados ya `turno.js` con cajón abierto y el driver que muere al reiniciar `escenario.sh`.
- ~~**QA-134 · `medir.py --desde <fecha|commit>`**~~ ✅ 2026-10-20 (usuaria): medir una tarea y no la ventana de 24 h, que
  mezclaba la ronda anterior.
- ~~**QA-135 · `tools/qa/fusionar.sh`**~~ ✅ 2026-10-20 (usuaria): fusiona la rama del subagente, resuelve el registro de
  hallazgos, pasa los tests del paquete tocado y avisa si falta la revisión; la principal hacía 44 órdenes de git.
- ~~**QA-136 · Cada sesión, su propia rama**~~ ✅ 2026-10-20 (usuaria): regla en `CLAUDE.md` («Ramas y `main`»). La
  sesión local y la de la nube subían a la misma rama y se reescribían la fila de la bitácora.
- ~~**QA-137 · La revisión corta mira el contrato**~~ ✅ 2026-10-20 (usuaria, retro del PR de `opt-ai`): el revisor de
  cada rama compara con el doc del contrato y los llamadores reales (`gw-orchestrate-dealer`, paso 3); test
  `tools/qa/tests/test_opt_ai_tareas.py` (tareas de `gw-opt-ai/proyecto.md` frente al backend) y los tests de `gw-opt-ai` en la CI.
- ~~**QA-138 · El mapa, tras fusionar la rama**~~ ✅ 2026-10-20 (usuaria): lo que nombra archivos de un worktree se escribe
  después de fusionarlo (`gw-orchestrate-dealer`, «Reglas»); antes, el pre-push rechazaba las rutas.
- ~~**QA-139 · Commit WIP del subagente en worktree**~~ ✅ 2026-10-20 (usuaria): commit en cada punto estable; un reinicio
  perdió dos subagentes sin commit.
- **QA-140 · Lanzar Claude desde el repo** 🚧 en curso (lote 1, retro de pruebas-local §1 y `/gw-opt-tokens`):
  `Desarrollos/CLAUDE.md` de una línea («lanza `claude` desde `World-Maker-Fantasy/`») y la misma nota en el runbook de
  rondas. Hecho 2026-10-20: la nota (paso 0 de «Cómo se juega»). **Falta** `Desarrollos/CLAUDE.md`, fuera del repo: lo
  crea la sesión local en la Deck.
- ~~**QA-141 · `arrancar-juego.sh` comprueba el entorno de la IA**~~ ✅ 2026-10-20 (§2 y `/opt-tokens`, GPU): con
  `IA_PERFIL`, `IA_REGISTRO` a ruta absoluta; en `deck`, error si el registro de Ollama (solo lo escrito tras arrancar)
  o `/api/ps` dicen CPU; `rag-eval` para el arranque (rc 1 → `reindex-lore`). Funciones en
  `tools/playwright-e2e/ia-comprobaciones.sh`, test `test_ia_comprobaciones.py`; paso 1 del runbook con la ruta absoluta.
- ~~**QA-142 · `/opt-ai` en el flujo del PR**~~ ✅ 2026-10-20 (§3): `skills-y-modelos.md` paso 6 (fuente única), `CLAUDE.md` y el punto 7
  del runbook apuntan ahí; fila en la tabla de reparto de `gw-orchestrate-dealer`.
- ~~**QA-143 · Permiso de `escenario.sh` y escenario del Reino con recursos**~~ ✅ 2026-10-20 (§4): regla `allow` en
  `.claude/settings.json` (también por `host.sh`, confirmada por la usuaria); el runbook ya no pide permiso; escenario
  `reino-dia39-recursos` (Granero, comida 180, bolsa 300 y tesoro 251 Goirnos, materiales en inventario y Almacén) y
  `escenario.sh dar-reino` (`darReino.ts`: comida, bebida, Goirnos, tesoro, Almacén y `edificio:<receta>`). El Pozo
  sigue DANADO y soldados y trabajadores en 0: se asignan jugando.
- ~~**QA-144 · Gancho contra los borradores en commits**~~ ✅ 2026-10-20 (§5): `.githooks/pre-commit` con `CLAUDECODE=1`
  rechaza altas, cambios, borrados y renombrados de `docs/borradores-opencode/`; no actúa al cerrar merge, cherry-pick
  o rebase. Test `test_pre_commit.py`.
- ~~**QA-145 · `bitacora.py` contra filas ajenas**~~ ✅ 2026-10-20 (§6): `bitacora.py --ajenas <commit> <rama>`; el
  pre-push lo pasa a cada commit (no merge) que toca la bitácora. Libres: «Actualizado» y «Tests»; el resto de filas
  compartidas, con `BITACORA_COMPARTIDA=1 git push` (p. ej. añadir una rama a «Ramas de trabajo»).
- ~~**QA-146 · `medir.py` por subagente**~~ ✅ 2026-10-20 (§7 y `/opt-tokens`): sección «POR SUBAGENTE» (llamadas,
  contexto medio, entrada y salida) y totales con subagentes; la salida se contaba de menos por tomar el valor provisional
  del streaming (ahora el máximo por respuesta). Casos en `tools/qa/tests/test_medir.py`.
- ~~**QA-147 · Tandas de juego en llamadas**~~ ✅ 2026-10-20 (§7 y `/opt-tokens`): `orchestrate-dealer` paso 1, tanda de ~60 llamadas con
  traspaso por escenario guardado.
- ~~**QA-148 · `opt-ai`: lo que ya hay y tanda válida**~~ ✅ 2026-10-20 (§7): `proyecto.md` apunta «prefijo fijo primero» y el paso 0
  descarta la tanda que no corrió con la configuración del perfil.
- ~~**QA-149 · Capturas más pequeñas**~~ ✅ 2026-10-20 (`/opt-tokens`): `shot()` del driver y `mcp/captura.js` salen en
  JPEG calidad 50 (4,4 veces menos bytes), con `gw-selector`, `clip`, `calidad` y `completo:true` (PNG de página entera).
- ~~**QA-150 · `tools/qa/host.sh` y `sql.sh`**~~ ✅ 2026-10-20 (`/opt-tokens`, tests `test_host.py` y `test_sql.py`): envoltorios para el sandbox Flatpak de la Deck
- ~~**QA-151 · Reglas del juego en los scripts que escriben la partida**~~ ✅ 2026-10-20 (retro del lote 1): `orchestrate-dealer` pide en el encargo y en la revisión de cada rama que lo que escribe estado de la partida pase por las funciones del juego que aplican esas reglas (`darReino.ts` las rehacía a mano).
- ~~**QA-152 · `fusionar.sh` borra la rama y el worktree del subagente**~~ ✅ 2026-10-20 (retro del lote 1, `test_fusionar.py`): tras fusionar y con los tests en verde, `git worktree remove` sin forzar y `git branch -d`; nunca la rama actual, `main` ni `claude/*`.
- ~~**QA-153 · `escenario.sh probar <nombre> <orden…>`**~~ ✅ 2026-10-20 (retro del lote 1, `test_escenario.py`): restaura la instantánea en una base temporal, corre la orden contra ella y la borra al salir; probado con `dar-reino` sobre `reino-dia39-recursos`.
- ~~**QA-154 · `medir.py` da el arranque de cada subagente**~~ ✅ 2026-10-20 (retro del lote 1, `test_medir.py`): columna «arranque» (contexto de la primera llamada) y «Arranque medio»; el paso 1 de `opt-tokens` lo usa para ver qué encargos no compensan un subagente.
  (`flatpak-spawn --host --directory=<repo>`, SQL por stdin) que fuera de la Deck corren la orden tal cual.

Propuestas de `/gw-opt-ai` (primera medida en la Deck, 2026-10-20, aprobadas por la usuaria; [informe](../ia/opt-ai-registro.md)).
Cada una se mide con `benchmark-turno` antes y después (perfil `deck`, `IA_REGISTRO` en las dos) y la medida va al
informe; si empeora la calidad o no mejora, se revierte y se apunta. Objetivo por turno: primera palabra p50 ≤ 30 s,
turno p50 ≤ 45 s y p95 ≤ 75 s. Rama `claude/opt-ai-mejoras`.
- ~~**QA-160 · Captura remota apagada en las tandas** (propuesta 9): `arrancar-juego.sh` la apaga y el servidor avisa al
  arrancar si está encendida.~~ ✅ 2026-10-20: hecho; sin A/B (mandaría turnos fuera), comprobado en `backend.log`.
- ~~**QA-161 · `keep_alive` 1h en `resumen`** (propuesta 3): el resumen usa el narrador y le bajaba la residencia a 5 min.~~
  ✅ 2026-10-20: `resumen` y el calentamiento con 1h; medido en `02`, sin recarga tras el `resumen`.
- ~~**QA-162 · Registro y `medir.py` por turno** (propuesta 6): `app.intento`, `app.rechazo`, id de turno y `num_ctx`
  efectivo; p50/p95 por turno, sin fallidos en p50 y tok/s; los casos de la ronda (P251, P263, P272) en `rag-casos.jsonl`.~~
  ✅ 2026-10-20: hecho (`app.turno`, `app.intento`, `app.evento`/`app.rechazo`, `num_ctx` de `/api/ps`, tabla TURNOS);
  `rag-eval` con los casos nuevos: recall@4 0,750.
- ~~**QA-163 · Menos intentos 2 de `narrar`** (propuesta 1): `num_predict` del intento 1 y los rechazos más frecuentes.~~
  ✅ 2026-10-20: `combateIniciado` solo con agresores en el `format` y `num_predict` 300 en el intento 1; respaldo 14 % → 0 %,
  intento 2 sigue en 29 % (2.ª persona, equipo) y la latencia no cambia.
- ~~**QA-164 · Recortar la parte variable del prompt** (propuesta 2), empezando por los repetidos de la memoria (P247).~~
  ✅ 2026-10-20: estado de la partida y narración anterior tras los hechos estables; turno p50 61 → 38 s, primera palabra
  45 → 23 s. Fuera: los repetidos de la memoria (P247), poco coste al ir al final del prefijo.
- ~~**QA-165 · `lengthGuidance` tras el bloque fijo** (propuesta 7): no perder la caché al entrar en combate.~~
  ✅ 2026-10-20: va junto a la acción; entrar en combate pasa de 50,4 s a 1,4 s de prefill (reproducción), turno p50 33 s.
- ~~**QA-166 · Contexto del respaldo** (propuesta 4): los respaldos se recortaban a 4096.~~
  ✅ 2026-10-20: prompt recortado del intento 2 y `num_ctx` 8192; ya narra la acción (15,5 s en la reproducción).
- ~~**QA-167 · Escalera del RAG** (propuesta 5) con los casos de la ronda.~~
  ✅ 2026-10-20: peldaño 1, trozos de ~400 caracteres por título; recall@4 0,750 → 0,875. Queda fuera la pregunta doble
  de P272 (peldaño 2, híbrida).
- ~~**QA-168 · `keep_alive` de `clasificar`, experimento** (propuesta 8).~~
  ✅ 2026-10-20: `'5m'`; caben los tres modelos (≥1,8 GB libres), `clasificar` p50 6,9 → 2,8 s, turno p50 28,7 s.

Retro del PR de `claude/opt-ai-mejoras` ([retro](../records/retro-2026-10-20-opt-ai-mejoras.md), aprobadas por la
usuaria el 2026-10-20), con las tres de `/gw-opt-tokens`.
- ~~**QA-169 · `/code-review low` de cada propuesta de `opt-ai` antes de su commit**: el bench mide tiempo, no fallos.~~ ✅ 2026-10-20: (`opt-ai` paso 4): al aplicar cada tarea, `/code-review low` de su diff antes del commit y del bench de después. La usuaria propuso mover el `/code-review` del PR tras `/opt-tokens` y `/opt-ai`; se quedó esta, porque los cuatro fallos venían de las propias tareas de `opt-ai`, que ya iban antes de esa revisión.
- ~~**QA-170 · `keep_alive` y `num_ctx` alineados en todas las llamadas a un modelo** (`opt-ai`, `motores.md`).~~ ✅ 2026-10-20: nota en `motores.md` (Ollama) y en el paso 3: buscar todas las llamadas al modelo y alinearlas con una constante como `CTX_CRONISTA`.
- ~~**QA-171 · `tools/roadmap/cerrar.py`**: cerrar una tarea en su roadmap, en el mapa y en la bitácora en una orden.~~ ✅ 2026-10-20: `cerrar.py QA-n "nota" … --bitacora` (`test_cerrar.py`): tacha en el roadmap (también en varias líneas) y en el mapa (los rangos, cuando quedan cerrados enteros) y abre «Hecho recientemente» con las 10 últimas; con él se cerraron estas.
- ~~**QA-172 · «Prompt del narrador» en `mapa-agente.md`**: bloques, intentos y modelo/`num_ctx`/`keep_alive` por tarea.~~ ✅ 2026-10-20: sección en `docs/mapa-agente.md` con el orden de bloques de `buildNarrationPrompt`, los intentos 1/2/3 y la tabla de modelo, `num_ctx` y `keep_alive` por tarea; `mapa-agente.py` en verde.
- ~~**QA-173 · `tools/qa/bench-ia.sh` versionado**: restaurar, reindexar, jugar, muestrear RAM y `medir.py` en una orden.~~ ✅ 2026-10-20: `bench-ia.sh <etiqueta> [--anterior <etiqueta>] [--turnos N]` y el escenario `ia-gorhorn-dia42` (la partida de las pasadas `01`…`10`); probado con la pasada `10-bench-ia` (turno p50 34,9 s, en objetivo). Se lanza solo por `host.sh` en la Deck.
- ~~**QA-174 · `.prettierrc.json` del backend con comillas simples**: que un archivo reescrito no cambie de estilo.~~ ✅ 2026-10-20: `singleQuote`, `trailingComma: all`, `printWidth` 120; sin reformatear lo que ya hay.
- ~~**QA-175 · `POR ARCHIVO` en `medir.py` de `opt-tokens`**: lecturas y arrastre por archivo.~~ ✅ 2026-10-20: sección `POR ARCHIVO` (Read y Bash con orden de lectura; rutas relativas a otra carpeta, resueltas por `git ls-files`), con su test en `test_medir.py`. En esta sesión, `narrador.ts`: 61 lecturas, 1,6M arrastrados.

Skill `gw-scout-updates` (usuaria, 2026-10-20: el narrador sale lento y malo en la ronda local; [diseño](../ia/skill-scout-updates.md)).
- **QA-176 · Skill `gw-scout-updates`**: inventario del proyecto en `arquitectura.md`, propuestas acumuladas en `propuestas.md`, búsqueda citada y banco de calidad por pares; genérica, bajo demanda. Pedida por la usuaria durante la congelación del roadmap: cuenta como mejora del entorno, como las de las retros (confirmado el 2026-10-20).
  🚧 2026-10-20: retro aplicada (manifiestos difíciles con salida esperada, `contrastar.py --seccion`, búsqueda en `sonnet`, salida de subagentes en `medir.py`); diseño, evaluaciones (`evals/`, con un proyecto de ejemplo no Tarkor), `inventario.py`, `contrastar.py` y `banco.py`, `SKILL.md`, referencias y captura de prompts (`IA_CASOS`) hechos; `docs/scout/` escrito (arquitectura con las restricciones confirmadas: memoria no mayor que el narrador actual, solo local, español, licencias, gratuito primero; propuestas sembradas con las comparativas de la decisión 14; rúbrica del narrador). Primera pasada completa hecha ([informe](../scout/informes/2026-10-20.md), propuestas P-005 a P-021). Validada el mismo día: tabla de cobertura (`contrastar.py --informe`), correcciones a P-014, P-015, P-017, P-018 y P-019, y sección `Planificados` (imágenes, voces, agente local, instalador) en la arquitectura; sin buscar aún Supabase, pgvector, SteamOS ni los planificados. Después: el generador de lore de OpenCode (`opencode.json`, `modelfiles/`) entra en la arquitectura e `inventario.py` lee `*.Modelfile` y `opencode.json`; borrados los Modelfiles descartados (`Modelfile`, `.fast`, `.nemo`, `.celeste`, `.qwen3cronista` y los `modelfiles/` sin uso; la captura DPO lee `Modelfile.llama31`, mismo SYSTEM). Decisiones de la usuaria (2026-10-20): la Deck es el mínimo (versión «plus» con modelos grandes, más adelante); planificados, en la Deck sin swap con Tarkor parado; P-005 a P-021 aceptadas (sus tareas, al volver al roadmap); el banco del narrador con P-005, P-006 y P-007 se hace en una sesión local en la Deck; fine-tune descartado (`Modelfile.finetuned` borrado). Banco del narrador hecho en la Deck el 2026-10-21 ([informe](../scout/informes/2026-10-21.md)): gana el actual llama31 (0,727) a gemma4:e2b, qwen3.5:4b y gemma3:4b; la usuaria rechaza P-005 a P-007, y P-007 se reabre si gemma4 queda dentro del ruido tras arreglar el prompt. Falta: búsqueda de los planificados, si la usuaria da el coste.

Retro del PR de `claude/banco-narrador` ([retro](../records/retro-2026-10-21-banco-narrador.md), aprobadas todas por la usuaria el 2026-10-21):
- ~~**QA-177 · `banco.py resumen --detalle`**: cara a cara, puntos por caso y motivos de las derrotas con el conteo de la tasa.~~ ✅ 2026-10-21: `--detalle` en `banco.py` (las claves `cara_a_cara`, `por_caso` y `derrotas` van siempre en `--json`), con su test en `test_banco.py`; `banco-calidad.md` dice que todas las cifras del informe salen de ahí.
- ~~**QA-178 · Regla de decisión del banco**: adoptar, dentro del ruido o rechazar, y cuándo se reabre.~~ ✅ 2026-10-21: sección «Decisión» en `banco-calidad.md`: gana por más de ~0,15, adoptar; dentro del ruido, deciden memoria y latencia; pierde por más, rechazar, y se reabre si queda dentro del ruido tras el cambio que lo motive.
- ~~**QA-179 · `medir.py` de `opt-tokens` sin contar ejecuciones como lecturas**: `bash tools/qa/host.sh …` contaba como leer `host.sh` (23 veces en la sesión del banco).~~ ✅ 2026-10-21: ✅ 2026-10-21: `medir.py` no cuenta como lectura una ruta que va justo detrás de `bash`, `sh`, `python3`, `node` o con `./` (en esta sesión, `host.sh` baja de 23 a 5 lecturas, las de verdad); su caso en `test_medir.py`.
- ~~**QA-180 · Pre-push y `host.sh` en el sandbox**: el pre-push se relanza por `host.sh` en el sandbox (el `git push` fallaba sin avisar) y `host.sh` filtra los avisos de `bash -i` en español y el ruido de `nvm`/`npmrc`.~~ ✅ 2026-10-21: ✅ 2026-10-21: el pre-push se relanza entero por `host.sh` en el sandbox Flatpak (con la entrada de git y `BITACORA_COMPARTIDA`/`BITACORA_PY`); `host.sh` filtra los avisos de `bash -i` en español y las tres líneas de `nvm`/`npmrc`, línea exacta (un error de npm parecido pasa), con su test en `test_host.py`. Dos tests de `test_host.py` (fuera del sandbox) fallan si se corren dentro del sandbox; en el host, todos en verde.
- **QA-181 · Herramientas del driver que obligan a rodeos**: `estado.js` (panel «Tu personaje» del combate y narración entera), `viajar.js` (esperar la llegada), `turno.js` en combate y aviso cuando la caja de texto está desactivada (mapa de zona, escena). La usuaria aprueba dejarla para la próxima sesión de arreglos.
- ~~**QA-182 · Aviso de tarea 🚧 sin tocar en el roadmap**: `bitacora.py` (pre-push) avisa, sin bloquear, si los commits de la rama nombran una tarea en curso y su línea del roadmap no cambia contra `main`.~~ ✅ 2026-10-21: ✅ 2026-10-21: `bitacora.py --en-curso <base> <sha>` avisa, sin fallar, de cada tarea 🚧 que nombran los commits (sin merges) y cuya entrada del roadmap (con sus líneas de continuación) no cambia; lo corre `prepush-ramas.sh` en cada push. Tests en `test_bitacora.py`.
- ~~**QA-183 · El PR a `main` en tres fases**: código (`/code-review` y arreglos), entorno (`/opt-ai`, `/opt-tokens`, `/retro` y lo aprobado) y cierre (`/code-review` solo de lo que añadió la retro, `revisado.sh`, `pr`).~~ ✅ 2026-10-21 (usuaria): en `CLAUDE.md` y en el paso 6 de `skills-y-modelos.md`, fuente única del orden.
- ~~**QA-184 · El PR de una sesión local lo crea Claude en la nube**: en la Deck no hay `gh` ni herramienta de GitHub y el modo auto no deja usar la credencial de git.~~ ✅ 2026-10-21 (usuaria): la local sube la descripción a `docs/records/pr/<rama>.md` y deja «PR listo» en su fila de la bitácora; la nube comprueba el último commit, pasa `revisado.sh` y crea el PR (`CLAUDE.md`, paso 6 de `skills-y-modelos.md`).
- ~~**QA-185 · Aviso de un hallazgo contado como pendiente sin decirlo**: `marca-hallazgo.py --resumen --comprobar` (CI) falla si una fila cae en «Pendientes» y su estado no empieza (tras negritas o emoji) por «pendiente(s)» o «abierto», ni la reabrió un «reabierto».~~ ✅ 2026-10-21 (retro del PR de la línea): `raro()` y tests en `test_marca_hallazgo.py`; el mismo PR ya cuenta «arreglado» sin ✅ y «Jugado ✓» (P215 y P218 salían como decisiones).
- ~~**QA-186 · La fila de la rama al fusionar su PR**: las filas de los PR #68, #69 y #70 seguían diciendo «fusionar».~~ ✅ 2026-10-21 (retro del PR de la línea): el último commit antes del PR deja la fila como «al fusionarse, rama terminada» (paso 6 de `skills-y-modelos.md`).
- ~~**QA-187 · `/clear` tras fusionar sin `orchestrate-dealer`**: una sesión en la nube encadenó 3 PR con 25 compactaciones.~~ ✅ 2026-10-21 (retro del PR de la línea): si la sesión ya compactó, se propone `/clear` al fusionar; paso 6 de `skills-y-modelos.md` y `opt-tokens/proyecto.md`.

Retro previa al PR de `claude/puerta-pruebas` (aprobadas por la usuaria el 2026-10-21; 188-190, 192 y 194 se aplican ya; 191 y 193 son arreglos de la puerta de pruebas, paso 3.4 de la línea):
- ~~**QA-188 · Herramientas de la Deck a git**: los atajos de `logs/shim/` (ignorado) no los tenía la otra cuenta.~~ ✅ 2026-10-21: `tools/qa/deck/` (envoltorios `psql`/`pg_dump`/`pg_restore`, `esc.sh`, `j.sh`, `o.sh`, `lanza.sh`, `relanza.sh`, `ronda.sh`, `r.sh`, `panel.sh`, `txt.sh`, `est.sh` con la partida como argumento, README); `escenario.sh` los antepone al PATH si no hay `psql`; `rondas-de-pruebas.md` apunta a las rutas nuevas. No se suben `lanza.out`, `sub.sh`, `sub2.sh` ni `t.sh` (un solo uso).
- ~~**QA-189 · Tandas de juego más cortas y sin capturas de más**: las tandas 6 y 7 hicieron 87 y 99 llamadas (tope 60) y 15-19 capturas jpg, ~95 % de su contexto.~~ ✅ 2026-10-21: `orchestrate-dealer` pide 6-8 hallazgos por tanda y «captura solo si el hallazgo es visual» en la plantilla; apuntado en `opt-tokens/proyecto.md`.
- ~~**QA-190 · Revisión corta también sin worktree**: el `/code-review` previo al PR halló 11 fallos, casi todos del subagente de escenarios, que trabajó sin worktree.~~ ✅ 2026-10-21: paso 3 de `orchestrate-dealer`.
- **QA-191 · Rehacer `reino-combate-capitan` con un solo capitán** (hoy salen 3 rivales «Muy difícil» y Gorhorn muere en 3 rondas) y la regla, en `tools/qa/escenarios/README.md` y `construir.sh`, de que un escenario nuevo se cierra solo tras jugar una vez lo que promete.
- ~~**QA-192 · El lanzador de la Deck pone `IA_PERFIL` e `IA_REGISTRO`**: `/opt-ai` no tuvo registro de las tandas con Ollama real.~~ ✅ 2026-10-21: `tools/qa/deck/juego.sh` arranca `arrancar-juego.sh` con `IA_PERFIL=deck` e `IA_REGISTRO=<raíz>/logs/ia/<fecha>.jsonl` absoluto salvo que ya vengan puestas.
- **QA-193 · Vía de QA para forzar el azar en `prepararReino`**: activa solo con una variable de entorno de QA; fuerza el próximo suceso (ganar o empatar la iniciativa, emboscada de fauna, interrupción de viaje) para comprobar P29, P69, P90, P46 y P47.
- ~~**QA-194 · La bitácora por su fila en la principal**: 12 lecturas de `traspaso.md`, ~419k tokens arrastrados.~~ ✅ 2026-10-21: `opt-tokens/proyecto.md` manda `python3 tools/qa/recuperar.py --estado` (da la fila, commits y compactaciones) y apunta lo de las capturas.

Retro previa al PR de `claude/pruebas-3.3` (aprobadas por la usuaria el 2026-10-22, [retro](../records/retro-2026-10-22-pruebas-3-3.md); 195, 197, 198 y 200 se aplican ya; 196 y 199 son del paso 3.4 de la línea):
- ~~**QA-195 · Aviso de «reabierto» o «falta ver» que cuenta como hecho**: los subagentes escriben lo nuevo delante del estado viejo (P116 y P189 del 3.3).~~ ✅ 2026-10-22: `marca-hallazgo.py --resumen --comprobar` (CI) falla si un estado con «reabierto», o con «falta ver/comprobar» y contado como comprobado, cae en arreglado o comprobado; test en `test_marca_hallazgo.py`.
- **QA-196 · Chuleta del driver en lugar de notas por tanda**: «Fallos de las herramientas» del runbook crece ~12 líneas por PR y cada tanda la lee entera (35k); rehacerla como chuleta por herramienta y borrar lo resuelto. Paso 3.4, junto a `QA-193`. 🚧 en parte 2026-10-22 (`QA-208`): el historial pasó a `docs/records/fallos-herramientas.md` y el runbook tiene «Trucos de las herramientas» con los vigentes; falta ordenarlos por herramienta y depurar duplicados del registro.
- ~~**QA-197 · `escenario.sh` en una orden sola**: el modo auto denegó `dar` en la tanda 13b-1 por ir encadenado con `o.sh pulsar`.~~ ✅ 2026-10-22: regla en `rondas-de-pruebas.md` (en una orden Bash sola; la usuaria lo autoriza para preparar la partida) y nota de la 13b-1 corregida. La regla `allow` ya existía.
- ~~**QA-198 · Test de los atajos de la Deck**: `juego.sh` llegó sin `_path.sh` al PR.~~ ✅ 2026-10-22: `tools/qa/tests/test_atajos_deck.py` exige que todo `tools/qa/deck/*.sh` que lleve a `psql`, `pg_dump`, `pg_restore` o `arrancar-juego.sh` (directo o por otro atajo) cargue `_path.sh`; en rojo sin esa línea en `juego.sh`.
- **QA-199 · Partidas intermedias de una tanda fuera de git**: el PR subió 5 `.dump` de ~900 KB; que `escenario.sh guardar` deje las intermedias en `logs/` (ignorado) y solo suba a `tools/qa/escenarios/` lo guardado con `--subir`. Paso 3.4.
- ~~**QA-200 · Una tanda con Ollama real juega al menos 8 turnos**: con 3 turnos `/opt-ai` no tiene medida comparable.~~ ✅ 2026-10-22: regla 8 de `rondas-de-pruebas.md`; si no llega, `bash tools/qa/bench-ia.sh` al cerrar.

`/gw-opt-tokens` y retro previos al PR de `claude/frontend-improvements-roadmap-0mpckt` (aprobadas por la usuaria el 2026-10-22; 201-204 se aplican ya; 205-207 son del paso 3.4 de la línea):
- ~~**QA-201 · Arreglos de una revisión con `sonnet`**: los tres agentes de arreglos del code-review fueron con `opus`, 7,4 M de entrada cada uno.~~ ✅ 2026-10-22: paso 2 de `orchestrate-dealer`; el revisor sigue en `opus`.
- ~~**QA-202 · La principal hace el arreglo de un archivo**: un subagente arranca con ~52k y hace 70-80 llamadas; la principal cerró dos arreglos en ~10.~~ ✅ 2026-10-22: paso 1 de `orchestrate-dealer`.
- ~~**QA-203 · Antes del PR, solo lo grave**: cada arreglo del code-review previo al PR traía más hallazgos y se acumularon los cambios.~~ ✅ 2026-10-22: regla de `orchestrate-dealer`; lo leve, a la fila compartida de la bitácora.
- ~~**QA-204 · El encargo comprueba la rama de partida**: varios worktrees de agentes salieron de `main`.~~ ✅ 2026-10-22: primera línea del encargo de `orchestrate-dealer`.
- **QA-205 · Aislar el test intermitente de cronista** (`decisionesFaccion`/`deudaDeVida`): pasa solo y falla a veces en la suite completa, seguramente por la base compartida; puede poner el CI en rojo sin motivo. Paso 3.4.
- **QA-206 · `fusionar.sh` desde la raíz**: si se lanza dentro del worktree que borra acaba con error de `getcwd` (aunque fusiona), y con el agente vivo no borra el worktree sin decir por qué; que trabaje desde la raíz y avise del bloqueo. Paso 3.4.
- **QA-207 · `medir.py`, contexto de toda la sesión**: con `--horas 0` da 382k de contexto medio frente a ~110k de los 8 tramos que enseña; que lo cuadre o diga «últimos 8». Paso 3.4.

`/gw-opt-tokens` y retro previos al PR de `claude/pruebas-reino` (aprobadas por la usuaria el 2026-10-22 y aplicadas en la rama):
- ~~**QA-208 · Fallos de las herramientas fuera del runbook**: la sección ocupaba 22,8 KB de 34 KB y la leía entera cada subagente de tanda (~330k tokens por tanda).~~ ✅ 2026-10-22: historial en `docs/records/fallos-herramientas.md`; en el runbook, «Trucos de las herramientas» con los 17 vigentes (34 → 14 KB).
- ~~**QA-209 · El runbook de rondas lo lee quien juega**: la principal lo leyó entero sin jugar (~520k arrastrados).~~ ✅ 2026-10-22: `CLAUDE.md`, «Al jugar».
- ~~**QA-210 · Gancho `commit-msg` con `Siguiente:`**: dos commits de subagentes salieron sin él.~~ ✅ 2026-10-22: `.githooks/commit-msg` (solo con `CLAUDECODE=1`; merges y revert pasan), con test.
- ~~**QA-211 · `escenario.sh guardar` valida la descripción**: `t16-reino` y `t20-mundo` llevaban el id de la partida en el índice.~~ ✅ 2026-10-22: rechaza una palabra sola o un id, con test.
- ~~**QA-212 · Reabrir solo si el arreglo no funciona**: P293 se reabrió con otro fallo y la revisión lo partió en P319.~~ ✅ 2026-10-22: línea en «Cómo se juega» del runbook de rondas.
- ~~**QA-213 · La matriz no cuenta como jugada una prueba «parcial»**: CR-9 y otras seis pasaron a «jugado» con el texto «parcial … falta».~~ ✅ 2026-10-22: `matriz-pruebas.py --comprobar` las señala (pre-push), con test; las 7 filas reescritas.
- ~~**QA-214 · `*.kate-swp` en `.gitignore`**: el temporal de Kate se coló en un `git add docs/`.~~ ✅ 2026-10-22.

Cuota de GitHub Actions agotada (usuaria, 2026-10-22):
- ~~**QA-215 · A `main` sin PR con el CI en local**: sin minutos de Actions no hay CI de PR y no se podía fusionar.~~ ✅ 2026-10-22: `tools/qa/ci-local.sh` repite los tres jobs de `ci.yml` (base `tarkor_ci` nueva); con él en verde, merge a `main` y `git push origin HEAD:main` sin PR (`CLAUDE.md`, «Ramas y main»). Estrenado con `claude/pruebas-reino`; encontró un enlace roto en su descripción.

`/gw-opt-tokens` y retro previos al PR de `claude/pruebas-mundo-vivo` ([retro](../records/retro-2026-10-23-pruebas-mundo-vivo.md); aprobadas por la usuaria el 2026-10-23 y aplicadas en la rama):
- ~~**QA-216 · Preparar antes de jugar**~~ ✅ 2026-10-23 (regla en `AGENTS.md`, línea de `orchestrate-dealer`, y en «Qué se prueba» de `rondas-de-pruebas.md`): cuatro pasadas de juego cerraron casi nada porque el escenario no daba el estado que pedía cada hallazgo (~15 M de subagentes). Antes de repartir una tanda, la principal comprueba la precondición de cada id; si falta, primero se prepara.
- ~~**QA-217 · El plan de comprobación nombra escenarios que existen**~~ ✅ 2026-10-23: `matriz-pruebas.py --comprobar` (ya en el check) falla con «ESCENARIO SIN .dump» si la columna «Escenario» de un `plan-comprobacion-*.md` nombra entre comillas invertidas un escenario sin `.dump` en `tools/qa/escenarios/` (ignora órdenes, «—», texto suelto y las demás columnas; vale con o sin `.dump`, con ruta o enlace); 10 tests en `test_matriz_pruebas.py`. Halló `t13a2-ketg` (plan 3.3, tanda 13a-3), un dump borrado a propósito en `367caf18`: el plan lo dice ahora sin comillas y apunta a `t13a3-ketg`.
- ~~**QA-218 · `o.sh` sin lo que cada tanda redescubría**~~ ✅ 2026-10-23: `o.sh combate leer` (o `rondas:0`) solo mira; `o.sh viajar-a <lugar>` (`viajar-a.js`: abre Mapa › Viajar, elige por texto y si no está lista los que hay); `puntos.js` e `interactuar.js` dan `ERROR:` con el motivo (escena, combate, encuentro, modal encima) en vez de esperar 15 s; `captura.js` con `o.sh` guarda en `tools/playwright-e2e/shots/`. Tests de texto en `test_ayudas_mcp.py`. Probado en vivo: leer sin combate, `viajar-a` (lista vacía y «no está»), `puntos` abriendo el mapa, `interactuar` tapado, `captura`. **Pendiente:** la rama «con combate» de `leer` y el viaje real de `viajar-a` (la partida no tiene lugares visitados) sin probar en vivo; los tests de comportamiento son `QA-219`.
- ~~**QA-219 · Tests de comportamiento de `pulsar.js` y `mover.js`**~~ ✅ 2026-10-23: `tools/qa/tests/ayudas_mcp_navegador.mjs` (11 tests) lanza Chromium de Playwright sobre `tools/qa/tests/fixtures/ayudas-mcp.html` (modal con «1 Comer», leyenda pequeña, mapa svg grande en página y modal) y comprueba el orden de pasadas de `pulsar` (capa exacta, capa sin dígito, documento exacto, documento sin dígito) y que `mover` elige el svg grande del modal, descarta los de <100×100 y cae al de la página; lo lanza `test_comportamiento_en_navegador` (host.sh; se salta sin Playwright/Chromium). Comprobado rojo con 5 mutaciones. Quitados los tests de texto cubiertos. Pendiente: el job de `tools/qa` del CI no instala Playwright, allí se salta (ver FOUND).
- ~~**QA-220 · `preparar convaleciente:<npc>`**~~: `mv-pozo-guchapo-conv` lleva un `NpcState` insertado a mano (contra `QA-151`); rehacerlo con las funciones del juego. ✅ 2026-10-23: paso `convaleciente:<npc>` en `prepararReino.ts` (parser y test en `prepararReinoLib`); no hay función del juego exportada que deje a un NPC convaleciente (la escritura vive dentro de `turnLootKill.ts`), así que el paso repetía esa escritura (`scopeFor`, condición y reloj). Arreglado después (fase 3): `datosNpcStateDeIntercambio` y `dejarNpcConvaleciente` salen de `turnLootKill.ts`, el combate y el paso las usan (ausencia de zona de 6 h y grupo incluidos; test `turnLootKill.datos.test.ts`), y `mv-pozo-guchapo-conv` se rehízo con la escritura real (ausente 360 min, comprobado por SQL). Uso del script con `ganado:` y `convaleciente:`. Escenario rehecho desde `mv-pozo-sed50` con `preparar convaleciente:guchapo` y comprobado por SQL; el encuentro sigue sin jugarse.
- **QA-221 · Leves del `/code-review` del PR de `claude/pruebas-mundo-vivo`**: `mover.js` conserva una rama del menú viejo y detecta posición y hora por texto; la montura de pruebas solo la guarda `NODE_ENV=production`; `ganado:` depende del orden de las llamadas a `random()`; `mover.js` y `pulsar.js` repiten la descripción del elemento; `escenario.sh probar` con un `escenario.sh preparar` dentro escribe en la base viva (avisar o redirigir). Del `/code-review` de la fase 3: `viajar-a` da el viaje por hecho a los 9 s sin «Ocupado» y achaca a un panel la falta de «Viajar» sin destinos adyacentes; `interactuar` llama «tapado» a cualquier fallo de clic en 5 s; `puntos` adivina «escena abierta» por un «Vuelta N» del diario; `captura.js` no mira `SHOTS`; `matriz-pruebas.py` parte celdas por `|` sin respetar comillas invertidas; `ayudas_mcp_navegador.mjs` no cierra la página si la ayuda lanza.
- ~~**QA-222 · Imágenes en el mapa del agente**~~ ✅ 2026-10-24 (retro de `claude/imagenes-local`): la sesión releyó el documento de imágenes 21 veces y el generador 28; `docs/mapa-agente.md` tiene ahora la sección «Imágenes» (código, tests, tabla, interfaz, scripts y qué apartado del documento leer).
- ~~**QA-223 · El análisis de `CFG-42` en un subagente**~~ ✅ 2026-10-24: apuntado en la entrada de `CFG-42`; la principal mira solo las imágenes que deciden.
- ~~**QA-224 · `tools/qa/backend-dev.sh`**~~ ✅ 2026-10-24: `tsx watch` no ve los cambios del sandbox y se reinició a mano cuatro veces; el script para el de :3001, arranca `npm run dev` (base `tarkor`) y espera a `/health` (`--parar` solo lo para). Probado en la Deck: listo en 4 s.
- ~~**QA-225 · `sql.sh` contra la base de desarrollo**~~ ✅ 2026-10-24: la orden con `TARKOR_DB_URL` de la base `tarkor` está en la sección «Imágenes» del mapa (la sesión escribió `psql` con comillas a mano).
- ~~**QA-226 · `generar.sh` dice que el tercer argumento es una ruta**~~ ✅ 2026-10-24: con el texto del prompt abortaba repitiéndolo entero.
- ~~**QA-227 · `host.sh` rehace el worktree del pre-push en `logs/`, no en `.git/`**~~ ✅ 2026-10-24: Vite 8 niega `**/.git/**` y los tests de frontend del pre-push fallaban todos («Cannot find module '/src/test/avisosDeReact.ts'»). Test: `test_host`.

`/gw-opt-tokens` y retro previos al PR de `claude/interfaz-imagenes` ([retro](../records/retro-2026-10-25-interfaz-imagenes.md); aprobadas por la usuaria el 2026-10-25 y aplicadas en la rama):
- ~~**QA-228 · La lista de imágenes cubre todos los tipos que ilustra el juego**~~ ✅ 2026-10-25: la lista de `CFG-43` se dio por completa tres veces sin serlo. `test_la_lista_cubre_todos_los_tipos_que_ilustra_el_juego` lee la unión `ImagePromptEntityType` de `imagePromptGenerator.ts` y falla si `catalogo()` no da alguno (rojo sin los mapas de `zona`).
- ~~**QA-229 · La interfaz del generador en el mapa del agente**~~ ✅ 2026-10-25: `servidor.py` se leyó 43 veces. La sección «Imágenes» de `docs/mapa-agente.md` dice `generated/<tipo>/<slug>/` y da las entradas de `servidor.py`, `index.html`, `abrir.sh`, `resumen.py` y el test.
- ~~**QA-230 · `image-generator/interfaz/resumen.py`**~~ ✅ 2026-10-25: elementos por tipo, aviso y estado del trabajo en unas líneas (`--tipo` lista uno), en vez de capturas de la página (29 imágenes en la sesión). Test: `Resumen` en `test_interfaz_imagenes.py`.
- ~~**QA-231 · La fila de la bitácora dice la fase antes de `main`**~~ ✅ 2026-10-25: hecho en la fila de `claude/interfaz-imagenes`; propuesto a Galivelop-workflow en la retro.
- ~~**QA-232 · `bitacora.py check` en `commit-msg`**~~ ✅ 2026-10-25: un push rechazado por la fecha de «Actualizado» obligó a rehacer dos commits. `.githooks/commit-msg` comprueba la bitácora preparada cuando el commit la cambia. Test: `test_una_bitacora_con_actualizado_viejo_falla_al_hacer_el_commit`. Propuesto también a Galivelop-workflow.
- ~~**QA-233 · `selector` al lanzar cada subagente**~~ ✅ 2026-10-25: tres de cuatro subagentes fueron con Opus para trabajo mecánico; apuntado en `.claude/gw/opt-tokens.md` (costes conocidos).
- **QA-234 · Leves del `/code-review` del PR de `claude/interfaz-imagenes`**: `commit-msg` compara «Actualizado» con la fecha de hoy y el pre-push con la del autor (difieren con `--amend` o `--date`); con `--amend` sin tocar la bitácora no la mira; el test corre también el `pre-commit` real, que mira el índice del proyecto; `resumen.py` repite los nombres de campo de `/api/estado` y `/api/elementos` sin un contrato común con `servidor.py`.

Difusión (usuaria, 2026-10-24):
- ~~**QA-235 · Carpeta de difusión y skill `gw-media-content`**~~ ✅ 2026-10-25: `docs/media/` (guía de canales, plantilla por actualización y el ejemplo `2026-10-23-mundo-vivo`, con tarjeta, diagrama y captura en `medios/`) y la skill `gw-media-content`, que crea o completa una carpeta solo con lo no publicado, para los canales pedidos. `render.mjs` pasa las fuentes de `medios/fuente/` a WebP; `comprobar.py` (en el check y en el CI) da por buena la carpeta. Test: `test_comprobar.py`. Queda: la usuaria valida el estilo del ejemplo.

Retro de la difusión (usuaria, 2026-10-25; [`retro-2026-10-25-difusion.md`](../records/retro-2026-10-25-difusion.md)):
- ~~**QA-236 · Los tests de las skills, en el check**~~ ✅ 2026-10-25: `test_herramientas_con_test` (que ya pedía el test de cada script de skill) entra en el check, y `tools/qa/skills-con-tests.py` (check, CI y `ci-local.sh`) falla si el CI no corre los tests de una skill. Test: `test_skills_con_tests.py`. Queda (leve, del code-review): busca el texto, así que un paso comentado cuenta, y solo ve `test_*.py` directos en `scripts/`.
- ~~**QA-237 · La bitácora, en el check**~~ ✅ 2026-10-25: `tools/qa/bitacora-check.sh` en el check: `bitacora.py check`, `own-row` (ninguna fila ajena tocada desde el último commit) y, frente a la rama remota como el pre-push, `closed`, sobre una foto de la copia de trabajo que incluye lo no añadido. Test: `test_bitacora_check.py`. Queda (leve): la base es `origin/<rama actual>`, no el ref al que se sube.
- ~~**QA-238 · «Lleva a `main`» con la usuaria fuera**~~ ✅ 2026-10-25: regla en `AGENTS.md` («Ramas y `main`»): todo a un paso y su decisión sobre la retro lo lleva a `main`.
- ~~**QA-239 · `ci-local.sh` en un worktree, sin rojos falsos**~~ ✅ 2026-10-25: `test_commit_msg` usa un `hooksPath` solo con `commit-msg` (el pre-commit miraba el índice del repo real), `test_host` acepta el worktree de `logs/` y `ci-local.sh` quita los enlaces de `node_modules` y `.env` antes de `npm ci` (vaciaba el `node_modules` de la copia principal y metía su `.env`). Queda (leve): `test_host` en un worktree de subagente con cambios sin commit sigue dando rojo (host.sh se niega, a propósito).

Retro de las voces (usuaria, 2026-10-25; [`retro-2026-10-25-voces.md`](../records/retro-2026-10-25-voces.md)):
- **QA-240 · Simulacro de `voice-generator/` con binarios falsos**: la revisión previa a `main` encontró en scripts nunca ejecutados que `lanzar` dejaba a `qwen-tts` sin el texto, que `fijar.sh` cambiaba la voz aunque fallara el codec y que `banco.sh` copiaba una toma a medias. Un test en `tools/qa/tests/` con `qwen-tts`, `qwen-codec` y `sox` falsos en el `PATH` que corra `fijar.sh`, `producir.sh` y `banco.sh` de punta a punta. Se escribe dentro de `VOZ-6`, sobre los scripts que lleguen del repo aparte. **S**
- ~~**QA-241 · Las voces en el mapa del agente**~~ ✅ 2026-10-25: el doc 02 se leyó 8 veces y el `README.md` de imágenes 4 (~176k arrastrados). Sección «Voces y sonidos» en `docs/mapa-agente.md` (scripts, fichas, `voces.py`, apartados del doc 02), y `tools/qa/mapa-agente.py` mira también `image-generator/` y `voice-generator/` (con `def` de Python y funciones de bash; una ruta con `<…>` no se mira).
- ~~**QA-242 · `cobertura.py --fila <ID>`**~~ ✅ 2026-10-25: `21-roadmap.md` se leyó 12 veces (74k arrastrados). La orden da la línea donde se define la tarea, su hito con la fila de «Qué entra en cada hito» y cada mención en `21-roadmap.md`, recortada; test en `tools/qa/tests/test_cobertura.py`.

Lore de la enciclopedia (usuaria, 2026-10-25, rama `claude/lore-enciclopedia`):
- ~~**QA-243 · Asentar el lore de la enciclopedia**~~ ✅ 2026-10-26 (en los primeros commits de la rama, `QA-240`): auditar cada sección (fauna y flora, NPC, razas y personajes, lugares, facciones e historia, objetos y recetas, clases, combate y reputación) contra el canon de `docs/rpgtarkor/`; cada arreglo, propuesto y aplicado solo con el sí de la usuaria, y apuntado en [`lore-hallazgos.md`](../records/lore-hallazgos.md). Hecho (2026-10-25): NPC, fichas y clases, objetos y recetas, lugares, facciones, fauna y flora (con región y población de 18 animales), y cuatro traducciones en `lenguas-helek.md`. Leves: despiece del Ferike, hecho; edificios Goshg al `0.5` y tablones de Keseg Sael y Goirntes al `0.6`. Fases 1 y 2 antes de `main` hechas (retro → `QA-245`…`QA-248`). 2026-10-26: `./actualizar-mundo.sh` en la BD local de la Deck, en verde (92 bloques reindexados). Las imágenes de las ocho habilidades renombradas no quedan a medias: ninguna habilidad tiene imagen todavía (`backend/uploads/images/ability/` vacía); van con las demás en `IMG-9` ([roadmap de imágenes](roadmap-imagenes.md)). **M**
- ~~**QA-244 · La historia de la enciclopedia, completa**~~ ✅ 2026-10-26: decidido con la usuaria que una entrada sin documento se descubre por **saber común** (abierta desde el principio) o **por lugar** (al visitarlo, como las bóvedas de datos de X4). Código: `HistoriaEntry.documentoItemSlug` opcional y `lugarSlug` (migración `20261026120000_historia_sin_documento`), `buildHistoriaSection` y tests en `world.test.ts`. Diez entradas nuevas en `worldCatalog.ts`, con el sí de la usuaria a los diez textos: siete de saber común (el Estallido, el nacimiento de los orcos, el Golpe de Ketg, la Mesa del Lazo, la Purga Silenciosa, la Guerra de la Isla Cambiante y El Detonante) y tres por lugar (El Borde en El Cruce de las Ausencias, la Senda del Sílice en el Desfiladero Esmeralda y el Pacto del Umbral en El Refugio sin Nombre). Probado con una partida en la base local: 17 entradas, las de lugar se abren al visitarlo. Sale del bloque 4 de `QA-243` (en los primeros commits, `QA-241`). **M**
- ~~**QA-274 · Segunda pasada por la enciclopedia**~~ ✅ 2026-10-26 (usuaria, 2026-10-26: «vamos luego con la segunda pasada»): contrastar cada sección de la enciclopedia ya asentada con el canon, en tandas pequeñas (`QA-247`), y traer los hallazgos a la usuaria; cada arreglo, con su sí, y apuntado en [`lore-hallazgos.md`](../records/lore-hallazgos.md). **Hecho:** los tres choques del canon de `QA-244` (origen de los orcos, carga de la Senda, marcas «no implementado»); diez tandas de auditoría (sin graves; unos 80 medios y 70 leves), con cuatro bloques aprobados por la usuaria; en el canon, oficios y edificios al día con el juego (ganadero y minero de las Llanuras, lo construible), los 7 documentos y lo reservado de Tarkor (el porqué, no el hecho del regreso). Bloque 2: el seed retira los lugares, facciones y NPC que salen del catálogo si ninguna partida los referencia (`retirarHuerfanos.ts`); fuera los 11 viejos, entre ellos `kegi` (en el Margen), `hashma` y `ulkha`, con lo que Kegi queda solo en las Llanuras (Yegr Kegi) y no hacen falta las fusiones. Bloque 1: unos 160 textos sin notas de diseño, jerga, inglés ni erratas («tier» → «nivel» también en tres mensajes de obras); «Madera/Resina de Junba» también en el canon (era errata). Bloque 3: orcos hasta 50-54 años (hembras 62-64), piel de los Nabieus que «atrapa la luz», Kael Dorn Arquero, cuerda de tendón de Múrgol, caña de Junba Verde, múrgoles tras la empalizada de Karot Veku, el Canizor en pasado, la Sombra de Kroj «devuelve» sonidos, Fin Susurrado «tomado del nombre de su clan» (también en el canon) y el Vientre del Engaño solo como rumor. Mundo resembrado y todo apuntado en `lore-hallazgos.md`. Pendiente (leve, sin aprobar): comparaciones con animales reales, atributos de 22-24 en NPC de nivel menor de 20, Gogorath de nivel 18, descripciones cortas, nombres de receta con artículo y `lugarOrigen` vacías.

Retro del lore de la enciclopedia (usuaria, 2026-10-25; [`retro-2026-10-25-lore-enciclopedia.md`](../records/retro-2026-10-25-lore-enciclopedia.md)):
- ~~**QA-245 · `tools/qa/ficha.sh <slug>`**~~ ✅ 2026-10-25: `worldCatalog.ts` se leyó 140 veces (1,5M arrastrados) para reunir lo de un slug. Una orden que dé, en una salida, la ficha del catálogo y sus alias, el despiece, la región, el nombre y la descripción de la enciclopedia, la población, las recetas que lo usan o lo fabrican, los chunks de lore y dónde lo nombra el canon. **Hecho:** `tools/qa/ficha.sh <slug> [--canon]` sobre `backend/src/scripts/ficha.ts` (barre además toda exportación de `worldCatalog.ts`; con un slug que no existe, cinco parecidos); tests en `ficha.test.ts` y `test_ficha.py`.
- ~~**QA-246 · Aviso de identificador que ya usa `main`**~~ ✅ 2026-10-25: `QA-240` y `QA-241` chocaron con los de las voces y hubo que renumerar. `cobertura.py --libre <PREFIJO>` da el siguiente libre mirando también `origin/main`, y `cobertura.py` (en el check) avisa de una tarea definida en la rama y en `origin/main` con otro texto. **Hecho:** `--libre` (solo cuenta menciones con su prefijo) y dos líneas que fallan el check: «ABIERTAS TAMBIÉN EN MAIN» (definida en la rama y en `main` desde la base común, con otro título; sin `origin/main`, no falla) y «DEFINIDAS DOS VECES» (en el árbol, también tras traer `main`). Tests en `test_cobertura.py` (`MainRemoto`).
- ~~**QA-247 · Auditorías de lore en tandas pequeñas**~~ ✅ 2026-10-25: las tandas de auditoría fueron el 40 % de la entrada, con 110k de contexto medio. Una tanda, una región o un catálogo, con el resumen de `docs/canon-opencode/` y `ficha.sh`, unas 30 llamadas como tope, y devuelve una tabla de hallazgos. **Hecho:** § 0.5 de [`ampliar-lore.md`](../runbooks/ampliar-lore.md) y línea en `.claude/gw/opt-tokens.md`.
- ~~**QA-248 · La enciclopedia en el mapa del agente**~~ ✅ 2026-10-25: `routes/world.ts` se leyó 13 veces. Sección «Enciclopedia y lore» en `docs/mapa-agente.md` (de dónde saca cada pestaña sus datos, diccionarios, población, chunks, tests de integridad y canon). **Hecho:** sección «Enciclopedia y lore» en `docs/mapa-agente.md` (la comprueba `mapa-agente.py`).

Retro de la segunda pasada por la enciclopedia (usuaria, 2026-10-26; [`retro-2026-10-26-lore-enciclopedia.md`](../records/retro-2026-10-26-lore-enciclopedia.md)):
- ~~**QA-275 · Copias de partida en el mapa del agente**~~ ✅ 2026-10-26: al retiro de huérfanos de `QA-274` se le escaparon los edificios de las facciones copia (sin `saveId`) y las referencias por slug sin FK; las cazó la revisión. Entrada «Copias de partida» en «Datos que se confunden» de `docs/mapa-agente.md`.
- ~~**QA-276 · Regla de revisión para `where` anidados de Prisma**~~ ✅ 2026-10-26: tsc aceptó `almacen` por `almacenItems` en un `deleteMany`; solo lo vio el test contra Postgres. Regla en `REVIEW.md` («Cada partida, lo suyo»): test de integración, y si borra catálogo, con referencia sin FK y copia de partida.
- ~~**QA-277 · Tope de llamadas en las tandas de edición**~~ ✅ 2026-10-26: el bloque 1 de `QA-274` fue una tanda de 66 llamadas con 103k de contexto medio (6,8M, el 13 % de la sesión). Tope de 30-40 en `ampliar-lore.md` § 0.5 y en `.claude/gw/opt-tokens.md`.
- ~~**QA-272 · Leer por partes: registros por secciones y `ficha.sh` con `archivo:línea`**~~ ✅ 2026-10-26: `worldCatalog.ts` se leyó 44 veces (542k arrastrados) y `lore-hallazgos.md` 17 (300k). `ficha.sh` acaba con la sección «Fuente (archivo:línea)» (`ficha.ts`, con test); la lectura por secciones, en `.claude/gw/opt-tokens.md`.
- ~~**QA-273 · Guardia de nombres de habilidad renombrados**~~ ✅ 2026-10-26 (usuaria, 2026-10-26, tras el CI local): los textos de `QA-274` renombraron cinco habilidades de fauna sin pasarlas por `HABILIDADES_RENOMBRADAS` (`QA-68`); la revisión no lo vio y lo cazó un test de fauna de forma casual. `backend/src/services/habilidadesConocidas.json` guarda todos los nombres que una partida puede guardar, y `habilidadesRenombradas.test.ts` falla si uno desaparece del catálogo sin renombre o si falta uno nuevo en la lista.
  **Leves de la revisión** (pendientes):
  - los nombres viejos de los renombres por clase («Golpe Certero»…) siguen vivos en otra clase, y la guardia no los vigila;
  - `Save.pendingNpcAttack.abilityName` no lleva la marca `QA-68`: una partida guardada con un ataque pendiente conserva el nombre viejo;
  - el mundo sin resembrar conserva los nombres viejos en `Npc.habilidadesRaciales`;
  - «Fuga en Bandada» promete una huida que el motor no hace (no está en `HABILIDADES_DE_HUIDA`; ya pasaba con «Vuelo en Bandada»);
  - las 13 categorías de fauna, repetidas a mano en el test.

Opt-tokens de `claude/plan-imagenes` (usuaria, 2026-10-25; 296 llamadas con 116k de contexto medio):
- ~~**QA-249 · Hoja de contactos del banco de imágenes**~~ ✅ 2026-10-25: se leyeron 66 imágenes del banco una a una (3,99M arrastrados). `bash docs/producto/plan-imagenes/hoja.sh <prefijo> [columnas]` junta una ronda en hojas de 6 casillas (ffmpeg; la leyenda, en texto); la hoja sirve para descartar y la finalista se abre entera. Test: `tools/qa/tests/test_hoja_banco.py`.
- ~~**QA-250 · `recuperar.py --estado` con los worktrees**~~ ✅ 2026-10-25: el gancho corre donde se abrió la sesión y daba la fila de otra rama; la sesión del worktree releyó `traspaso.md` 22 veces (376k). Ahora da también cada worktree con la fila de su rama. Test en `tools/qa/tests/test_recuperar.py`.
- ~~**QA-251 · Modelo explícito en cada subagente y salidas de fondo con `tail`**~~ ✅ 2026-10-25: un subagente mecánico fue con Opus (2,9M de entrada; la segunda vez, tras `QA-233`) y una salida de fondo se leyó entera (11,7k, 363k arrastrados). Regla en `docs/runbooks/skills-y-modelos.md` y en `.claude/gw/opt-tokens.md`.

Retro de `claude/plan-imagenes` (usuaria, 2026-10-25; [`retro-2026-10-25-plan-imagenes.md`](../records/retro-2026-10-25-plan-imagenes.md)):
- ~~**QA-252 · Los ganchos de `.githooks/` en un worktree**~~ ✅ 2026-10-25: en un worktree git exporta `GIT_DIR` y `pre-commit`/`pre-push` tomaban `.githooks` por raíz; la sesión subió con envoltorios hechos a mano. La raíz sale con `env -u GIT_DIR -u GIT_WORK_TREE`. Test en `tools/qa/tests/test_pre_commit.py`; el push de este arreglo ya fue sin envoltorios. Pendiente (leve, revisión de la fase 3): el de `pre-push` no tiene test, y `config.py` (`git_toplevel`, que usa `commit-msg`) y los `.sh` de `.claude/gw/scripts/` tienen la misma causa (en un worktree leen el `gw.json` de la copia principal); va a Galivelop-workflow.
- ~~**QA-253 · `host.sh` con cambios sin commit**~~ ✅ 2026-10-25: rechazaba un worktree con cambios y no se pudo pasar `node` antes del commit. La copia visible sale de `git stash create` (lo seguido, tal como está; lo sin seguimiento, con `git add` antes). Tests en `tools/qa/tests/test_host.py`. 3 tests de `test_host.py` fallan solo en el sandbox de la Deck (PATH reducido), también sin el cambio; en el host (`ci-local.sh`, 2026-10-25) pasan. Avisa por stderr cuando corre sobre la instantánea (un verde así no prueba ningún commit). Pendiente (leve): un proceso que se queda en segundo plano (`backend-dev.sh`) desde un worktree invisible sigue en la copia ya borrada; pasaba ya sin cambios.
- ~~**QA-254 · `set -euo pipefail` en los scripts de imágenes**~~ ✅ 2026-10-25: `banco.sh` sin `pipefail` nunca decía FALLO. `tools/qa/tests/test_pipefail.py` lo exige en todo `.sh` de `image-generator/` y `docs/producto/plan-imagenes/`, o una línea `# sin pipefail: <motivo>`; `abrir.sh`, `calidad.sh`, `pilotos.sh` y `banco/recorte.sh` lo llevan; `generar.sh`, `probar.sh`, los de `spike/` y `obsoleto/`, con su motivo (`obsoleto/` retirado en `QA-271`).
- ~~**QA-255 · `banco.sh` avisa mientras espera memoria**~~ ✅ 2026-10-25: la ronda 7 se quedó parada sin decir nada. Cada 5 min, una línea con los MB libres y los que pide.

Retro y opt-tokens de los arreglos de la puerta (usuaria, 2026-10-26; [`retro-2026-10-26-arreglos-puerta.md`](../records/retro-2026-10-26-arreglos-puerta.md)):
- ~~**QA-256 · Test centinela del nombre oculto**~~ ✅ 2026-10-26: cuatro fugas del PRINCIPAL sin descubrir (P327) pasaron la revisión de cada tanda. `backend/src/services/nombreOculto.centinela.integration.test.ts` monta a «Zarghul Ojonegro» sin descubrir y falla si su nombre o «Zarghul» sale en las respuestas de las rutas o en los prompts al LLM (Ollama espiado en la frontera, los constructores de prompt son los reales). Cubre saludo, réplica del NPC, regalo, ataque y combate 1v1, combate de grupo, emboscada (jugadora y NPC inicia), diario, `GET /saves/:id` y, al contrario, el nombre real una vez descubierto. Sin su arreglo falla (réplica del NPC revertida en `narrador.ts`). Encontró y arregló 3 fugas más: la `razon` de la clasificación por tabla (`routes/turn.ts`), «PERSONAJES AQUÍ AHORA MISMO» del prompt del narrador (`zonePointsSummaryFor`) y «Comienza el combate contra un grupo…»/iniciativa/orden del capitán (`abrirCombateDePersonas`). Fuera: el `npcsInScene` de `/turn/classify` lleva el nombre real a propósito (caché del cliente que la interfaz no muestra) y el `actionText` de `/modo-dinamico/responder` también (el turno casa por nombre); el test los excluye.
- ~~**QA-257 · Tandas de arreglos más cortas**~~ ✅ 2026-10-26: 8-11 hallazgos y 165-183 llamadas por tanda. `AGENTS.md` § `orchestrate-dealer`: como mucho 5 hallazgos y ~90 llamadas; la revisión con Opus junta dos tandas.
- ~~**QA-258 · `marca-hallazgo.py` más claro al fallar**~~ ✅ 2026-10-26: un espacio al borde del texto viejo daba «0 filas». Lo quita y, con 0 filas, enseña el estado actual (`test_marca_hallazgo.py`).

Retro y opt-tokens de `INS-31` (usuaria, 2026-10-26; [`retro-2026-10-26-ins-31.md`](../records/retro-2026-10-26-ins-31.md)):
- ~~**QA-259 · Regla para las tareas del instalador**~~ ✅ 2026-10-26: la revisión marcó `INS-31` «sin hito ni bitácora» y como ruptura de la pausa de pruebas. `AGENTS.md` § «Ramas y `main`» y `REVIEW.md` § «Roadmap y documentos»: las `INS-*` viven en el plan del instalador y aquí solo llevan su fila de la bitácora.
- ~~**QA-260 · «Último commit en `main`» solo con la última fusión**~~ ✅ 2026-10-26: la celda arrastraba 9 fusiones (~1,5k tokens en cada lectura). Las anteriores, en `git log --first-parent origin/main`.
- ~~**QA-261 · La bitácora con `recuperar.py --estado`**~~ ✅ 2026-10-26: `traspaso.md` se leyó 4 veces con `sed` y `grep` (37k arrastrados). `AGENTS.md` paso 1 y `.claude/gw/opt-tokens.md`.

Pasos de preparación de la ronda de la puerta (usuaria, 2026-10-26; [`plan-comprobacion-puerta.md`](../records/plan-comprobacion-puerta.md)): los ids que siguen sin ver piden un estado al que no llega ningún escenario. Cada paso va en `escenario.sh preparar` (`prepararReino.ts`), solo con funciones del juego (`QA-151`), con su test, y deja un escenario guardado:
- ~~**QA-268 · Preparar sucesos del mundo**~~ ✅ 2026-10-26: tres pasos de `escenario.sh preparar` (`prepararSucesos.ts`, con tests en `prepararSucesos.integration.test.ts` y en `prepararReinoLib.test.ts`), solo con funciones del juego (`morirDeViejo`, extraída de `envejecerDia`, `aplicarEfecto`, `recordFactionEvent`, `asegurarVasallajes`). `lider-muere:<facción>` (`CR-43`): el líder muere de viejo con dos candidatos y la cohesión en la franja de la escisión (escenario `reino-lider-goirnte-muerto`, Concordia de Hierro). `alianza:<A>:<B>` (`P247`): alianza, ruptura y alianza nueva (`reino-alianza-tras-ruptura`, Serhu y Concordia). `vasallo-paga:<vasallo>` (`P314`): fondos para la cuota entera y deuda vieja sin saldar (`reino-vasallo-paga-con-deuda`; al avanzar 6 días sale `pagada-con-deuda` el día 43). Los tres parten de `reino-guerra-vasallaje`. Pendiente: jugar sus ids.
- ~~**QA-269 · Preparar ganado y captura**~~ ✅ 2026-10-26: un animal domable a la vista para «Al corral» (`CR-55`), una especie guardiana en el corral con un Domador de nivel 10 (`CR-56`) y una Jaula grande para capturar con cuerdas (`CR-63`). Dos pasos nuevos de `escenario.sh preparar` y un arreglo de `dar-reino`, solo con funciones del juego (`QA-151`): `domable:<especie>` (`prepararDoma.ts#dejarDomableEnJaula`: nace un ejemplar de la especie, queda vencido y se ata en la jaula con `atarEnJaula`, extraída de `descargarCaptura`; falta ganar su confianza con el tameo), `domador:<nivel>` (`progresionPersonaje.ts#hacerDomador`, que comparte con la ruta `/especializacion` `fijarEspecializacion` y sube de nivel con `applyXp`, con los puntos de atributo por repartir; de 10 a 19) y `dar-reino` da `edificio:<receta>` de más tier como lo levantaría la Casa de obras (`quienLevanta`; la Jaula grande pide antes `edificio:ayuntamiento-mediano`). Tests: `prepararDoma.integration.test.ts`, `progresionPersonaje.integration.test.ts`, `prepararReinoLib.test.ts`, `darReinoLib.test.ts`. Escenarios `mv-ganado-al-corral` (CR-55), `mv-ganado-guardian-domador10` (CR-56: Rondador de Brasas macho y hembra en el corral; con `ganado:` y un segundo corral) y `mv-colmillo-jaula-grande` (CR-63: Jaula grande, Desolladero, 3 cazadores orcos, 10 cuerdas). Pendiente: jugar sus ids. Leves de la revisión: al test de `hacerDomador` le falta «ya es X» con otra especialización y probar que no deja nada a medias; falta un test de `dar-reino` de tier > 3; el scope de `prepararDoma.ts` solo es único por milisegundo; `hacerDomador` y `subirDeNivel` no pasan por `rejectIfEnded`, `rejectIfPendingDeath` ni `lockRowForUpdate` (son de escenario, no de juego).
- ~~**QA-270 · Convaleciente a la vista**~~ ✅ 2026-10-26: un convaleciente con su tarjeta y «Clemente» a la vista (`P95`, `P320`). Diagnóstico: que la ausencia de la zona y la convalecencia duren lo mismo (6 h) es diseño, no fallo (`dejarNpcConvaleciente`, `MINUTOS_AUSENCIA_TRAS_DERROTA`: el animal vencido no está en el mapa); lo que faltaba al escenario era el combate sin resolver (`Save.pendingCombatNpcSlugs`), y la tarjeta «está convaleciente» con Matar, Capturar y Clemente es la del diario (`LogPanel.tsx`), que `GET /saves/:id` reconstruye como `combateIniciado`. Paso nuevo de `escenario.sh preparar`: `convaleciente:<npc>:combate` (`prepararConvaleciente.ts#dejarConvalecienteEnCombate`: `dejarNpcConvaleciente` más `guardarSlugsDeCombate`, solo funciones del juego, `QA-151`; se niega con partida terminada, sin lugar, NPC inexistente, combate en curso o NPC de un grupo con más miembros en pie). Tests: `prepararConvaleciente.integration.test.ts` (rojo sin el arreglo, comprobado con `rojo-sin-arreglo.sh`) y `prepararReinoLib.test.ts`. Escenario `mv-pozo-guchapo-conv-visible` (comprobado: Guchapo CONVALECIENTE, rival sin resolver y `combateIniciado` con `capturable`). Pendiente: jugar P95 y P320. Leve de la revisión: el paso no mira el estado previo y deja CONVALECIENTE a un NPC ya muerto, saqueado o capturado (sin tarjeta, porque `detail.ts` filtra los saqueados); debería negarse.
- ~~**QA-266 · Preparar NPC frescos, punto retirado y hambre**~~ ✅ 2026-10-26: NPC ya vencidos de vuelta a sanos para morir otra vez en combate (`P128`), un punto de fauna retirado con presas (`P313`) y un Reino que empieza a pasar hambre mientras se avanza (`P316`). Hecho: `P313` con el paso `punto-retirado:<especie>[:<n>]` (`b/services/cronista/prepararPuntoRetirado.ts`: `crearPuntoZona` + `retirarPuntoZona`) y el escenario `t16-reino-punto-retirado` (un punto retirado de una especie nativa del lugar se borra al abrir la zona; el escenario usa una que el lugar no tiene); `P316` sin código, escenario `reino-hambre-inminente` (Pozo + 35 días avanzados; `avanzar 4` cruza los 3 días de hambre y nace la HAMBRUNA); `P128` no se prepara con rivales «frescos» (no hay camino del juego que cure a un NPC vencido sin fabricar el estado) sino quitando aliados: paso `sin-aliados` (`b/services/cronista/prepararSinAliados.ts` + `moverCompaneroDeGrupo`, extraído de `PATCH /saves/:id/companeros/:id/grupo`, misma regla del tope) y escenario `reino-combate-sin-aliados` (combate contra Ulkha Ketg, Hulki y Herrero Serhu, la jugadora sola). Cada paso con test de integración que falla sin el arreglo. El punto retirado con presas de `P313` es un estado sintético (el juego no lo produce hoy: el Cronista solo retira puntos de NPC y la caza deja `cantidad` 0) para comprobar la defensa de `opcionesDePartida`; se comprueba al cargar, sin avanzar (con ~4 h en el lugar el recálculo lo cambia). **Pendiente:** jugar `P128`, `P313` y `P316`; en `P313`, comprobar en la interfaz que Reino › Partidas no lista el punto retirado. Leves de la revisión: el test de `punto-retirado` no pasa por `opcionesDePartida` y usa `kirelon-arenoso`, que puede ser nativo del lugar; `dejarSinAliados` no es transaccional.
- **QA-267 · Fin de partida a un combate**: un escenario con 3 muertes ya hechas y un combate fresco sin aliados, para ver la 4.ª muerte y `FinDePartidaModal` (`P128`; usuaria, 2026-10-26, tras la tanda 39). Las muertes pasan por las funciones del juego que las aplican (`QA-151`), con su paso de `escenario.sh preparar`, su test y el escenario guardado. Depende de `P344`, que se analiza en una sesión de arreglos: el combate que abre `preparar combate:` no avanza. Si el escenario nuevo usa ese paso, va después del arreglo.

Retro y opt-tokens de `INS-33` (usuaria, 2026-10-26; [`retro-2026-10-26-ins-33.md`](../records/retro-2026-10-26-ins-33.md)):
- ~~**QA-262 · «PR listo», nunca «PR abierto» sin URL**~~ ✅ 2026-10-26: la bitácora dio por abierto un PR que no existía. `AGENTS.md`, viñeta de `QA-184`.
- ~~**QA-263 · Regla `import/first` en el frontend**~~ ✅ 2026-10-26: un `import` tras un comentario llegó a la fase 1. `frontend/.oxlintrc.json`: `error` en `src/lib/`; `warn` en el resto (83 avisos viejos, casi todos tests con `vi.mock`).
- ~~**QA-264 · Entrada «Modo empaquetado» en el mapa del agente**~~ ✅ 2026-10-26: `docs/mapa-agente.md` (`empaquetado.ts`, usos y tests) para `INS-34…36` y `INS-41`.
- ~~**QA-265 · Aviso de «PR abierto» sin URL en `bitacora.py`**~~ ✅ 2026-10-26 (solo apuntada): propuesta para Galivelop-workflow, en la retro («For Galivelop-workflow»); `.claude/gw/scripts/` no se toca.

Narrador en la Deck (usuaria, 2026-11-03: «hacer pruebas con el juego para mejorar el narrador y sus tiempos», con el generador de imágenes en pausa):
- **QA-289 · Tiempos y calidad del narrador, en bucle con Ollama real** 🚧 en curso: bucle medir → arreglar → medir con `bench-ia.sh` (tiempos, `opt-ai`) y tandas de juego que solo apuntan, con arreglos entre tandas (calidad). Cada mejora medida se presenta a la usuaria. Base: `11-base` contra `banco-actual` (2026-10-21).
  Usuaria (2026-11-03): entra todo lo que mejore calidad y velocidad, con la calidad primero. Hecho: hechos estables
  primero en el prompt (`ordenarHechosPorEstabilidad`; medido en `12-orden-hechos`, no gana: entre turnos la caché no
  se reaprovecha), `app.rechazo_texto` en el registro, `hasRepeatedDialogueLine` (la misma réplica citada del turno
  anterior). Guards sin falsos positivos: el de equipo cazaba «atacar», «atardecer» o «cinturón» (`ata\w*`, `ci[ñn]\w*`), y el de
  segunda persona no quitaba las réplicas entre «…» ni “…”. Investigación de repos de rol
  (`docs/ia/investigacion-narrador-repos.md`); orden de la usuaria: filas 3-8, luego 2 y 1. Hechas 3-8: caché cortada
  en el primer hecho (6, con `IA_CASOS`) → ventana de hechos estable y búsqueda por escena (4, P252); reglas fijas al
  prefijo y recordatorio corto al final (5); `min_p` (7; `repeat_penalty` quitado: penalizaba las palabras de la
  acción); `newFacts` ≤3 (8); lore por entidad (3, P251/P272: rag-eval recall 0,938, MRR 0,906, NPC en puesto 1).
  Bench `16-lore-entidad` contra `11-base`: turno p50 30,0 s (−4,7), p95 54,8 s (−7,3), sin intento 2 ni respaldo
  (antes 14 %); la acción se narra en 5 de 7 turnos (en `15` se perdía con `repeat_penalty`). Fila 2 (P266): cada
  hecho guarda sus testigos y la réplica del NPC ve solo lo suyo, sin el nombre del jugador hasta que se presenta. El
  bench `17-npc-sabe` (con dos turnos de diálogo) sacó P422: contestaba otro NPC (el primero detectado) y había dos
  voces → `elegirInterlocutor` y fila 1: con réplica aparte el narrador solo narra gestos y `quitarCitas` quita lo que
  cite. Bench `18-una-voz` contra `11-base` (10 turnos): turno p50 27,5 s (−7,2), p95 51,9 s (−10,2), sin intento 2
  ni respaldo; contesta Ulkha, una sola voz, y no dice «Gorhorn» hasta que él se presenta. Falta: jugar el diálogo
  en una ronda; el narrador aún se centra en el NPC en vez de la acción en 2-3 de 8 turnos («Reviso mi hacha»,
  «Observo el cielo») y copió el turno anterior en uno; P422 en parte (un hecho de huellas mete al NPC en escena).
  Tras la ronda (2026-11-03): P263 (hechos con «(tú)», guard y reintento), P410 (`corregirNombresCasi`) y P412 (línea
  FOCO + `[lint] foco`). Bench `19-foco` contra `18-una-voz` (10 turnos): turno p50 32,0 s (+4,4), p95 73,0 s (+21,1)
  por un turno de diálogo en respaldo: en el 8 («Bebo agua») el narrador hizo hablar a Ulkha entre comillas simples y
  en el 9 copió esa frase en los 3 intentos, sin hacer caso del FOCO (P414). En el 10 abre con Gorhorn; Ulkha se
  presenta bien, sin «Ulka» ni hablar de sí como de otra. Arreglado: `quitarCitas` quita también las comillas simples
  y el respaldo de diálogo va en tercera persona. P414: tras rechazar un intento por repetir el turno anterior, el
  reintento va sin la narración anterior en el prompt. P411: se quita la frase que repite 6 palabras seguidas del turno
  anterior, y la réplica lleva hablante si la narración acaba con otro. Bench `20-reintento` contra `19-foco`: turno p50
  28,6 s (−3,3), p95 58,6 s (−14,4), sin respaldo (P414 resuelto); la réplica llegaba sin comillas (ahora va entre «…»)
  y sin diálogo la narración abría con Ulkha en 5 de 7 turnos (FOCO en todos los turnos fuera de combate). Bench
  `21-foco-todo` contra `20`: los 7 turnos sin diálogo abren con Gorhorn o el paisaje y nadie habla sin que le
  pregunten; p50 28,2 s (−0,4), p95 70,3 s (+11,7, un reintento por repetir), sin respaldo. Los 2 de diálogo aún abren
  con Ulkha. `quitarCitas` dejaba colgando la coletilla de una cita al abrir frase («pregunta finalmente…»): arreglado.
  Ronda 2 con Ollama real (2026-11-03, 13 turnos, `logs/ia/ronda-qa289-2.jsonl`; turnos de 31-70 s): comprobados
  jugando P410 y P263; P414 en parte (sin diálogo nadie habla). Siguen P411 (Ulkha copia una frase del turno anterior),
  P412 (abre con el NPC en 6 de 11) y P311 (réplicas sin hablante); salen P415-P421 (verbo de habla suelto, texto fijo
  de movimiento para «miro el camino», NPC fuera de escena que contesta, nombre inventado). Tras la ronda (2026-11-03):
  arreglados sin comprobar P411 (todas las frases repetidas = reintento; réplica que empieza igual = otra), P412 (las
  frases del NPC del principio pasan detrás, antes de la réplica), P415/P416 (restos de habla sin cita fuera; réplica
  sin eco), P417 en parte, P418 (`TRAVEL_INTENT_REGEX` sin «el camino»), P420 (nombre inventado en la réplica = otra,
  contra `nombresDelMundo`) y P421 (`lanza.sh` abre Reino solo con `LANZA_REINO=1`). P419 (usuaria: «exigir que
  esté»): un `PRINCIPAL` nombrado solo está en escena si vive en esta zona, tiene su punto activo aquí o es compañero
  (combate, misión y modo dinámico, como antes). Bench 22 (`logs/bench-22-ronda2.json`, Ollama real, contra el 21):
  turno p50 24,7 s (−3,6), p95 42,3 s (−28,0), primera palabra p50 14,3 s (−1,5); 0 % reintentos (−11) y 0 % respaldo;
  «Camino despacio hacia el borde del claro» sigue bloqueado como en el 21 (viaje sin destino conocido). Ronda 3 con
  Ollama real (2026-11-03, 9 turnos de 25-47 s): comprobados jugando P411, P418, P419, P421 y P422; salen P423-P425.
  Tras la ronda (2026-11-04), arreglados sin comprobar: P424 (preguntar a un NPC por una ausente no corta el turno),
  P423 (el NPC no acepta en la narración lo que su réplica rechaza), P425 y P412 con Ulkha («Ella…» abre con la NPC;
  sin frase del jugador abre el paisaje; fuera el guion suelto). Ronda 4 con Ollama real (2026-11-04, 9 turnos de
  23-89 s, `logs/ia/ronda-qa289-4.jsonl`, viaje a `campamento-serhu` jugando): comprobados P415, P416, P420, P424 y
  P425; P412 reabierto (abre con el NPC en 4 de 9, también sin diálogo: «Observo el cielo» abre con Ulkha); P423
  sin provocar (el orco no dio réplica aparte). P412 arreglado (2026-11-04, sin comprobar jugando): el campo
  `loQueHace<Jugador>` del esquema abre la narración; bench `23-accion-delante`, 7 de 7 con Gorhorn. Falta: jugar P412
  con diálogo (escenario `ronda-qa289-4`), provocar P423, `/opt-ai` del registro de la ronda 4 y P417 en parte.
- ~~**QA-288 · `ci-local.sh` deja vivo el Ollama simulado**~~ ✅ 2026-11-03: un `mock-ollama.mjs` de una pasada de hacía 27 h seguía en el 11434 (su carpeta ya borrada) y tapaba al Ollama real; ahora se guarda su pid y el `trap` de salida lo para. Test `test_ci_local_mock.py` (rojo sin el arreglo).

Limpieza del repo (usuaria, 2026-10-27):
- ~~**QA-271 · Fuera el código muerto**~~ ✅ 2026-11-02: nada lo usa; las menciones vivas, corregidas (la última, en `image-generator/README.md`, la cazó `/code-review`). Retirados `backend/src/scripts/test-retrieval.ts`, `test-worldtick.ts` y `migrate-arcano-a-magia-2026-09-01.sql` (de un solo uso contra la base local, según su cabecera; una base anterior al 2026-09-01 ya no tiene con qué migrar: puerta de un solo sentido, en la descripción), `debug/` (cargas y resultados de pruebas a mano de septiembre) e `image-generator/scripts/obsoleto/` (`demo.sh` y `lote.sh`; las tres menciones, como texto). Check y CI local en verde; retro decidida ([retro](../records/retro-2026-10-27-limpieza.md)).
- **QA-278 · `ci-local.sh` mira Postgres antes del backend** (retro de `QA-271`, usuaria 2026-11-02): si `tarkor-postgres`
  no está en marcha, lo arranca o para con «Postgres parado», en vez de siete pasos en rojo sin motivo. Test en `tools/qa/tests/`.
- **QA-279 · Las rutas borradas no se citan** (retro de `QA-271`, usuaria 2026-11-02): comprobación del check que lista, por
  cada archivo borrado en la rama contra `origin/main`, sus menciones en `.md` y scripts vivos (sin registros ni retros).

Retro de `claude/plan-imagenes` (usuaria, 2026-11-03, [retro](../records/retro-2026-11-03-plan-imagenes.md)):
- ~~**QA-280 · `/code-review` al cerrar cada tarea `IMG-*`**~~ ✅ 2026-11-03: paso 5 de `skills-y-modelos.md`.
- ~~**QA-281 · El generador de imágenes, a `main` por bloque**~~ ✅ 2026-11-03: cabecera de `roadmap-imagenes.md`.
- ~~**QA-282 · Cadena fotorreal en el mapa del agente**~~ ✅ 2026-11-03: `docs/mapa-agente.md`, sección «Imágenes».
- ~~**QA-283 · `hoja.sh --archivos`**~~ ✅ 2026-11-03: hojas de contactos de banners sueltos; test en `test_hoja_banco.py`.
- ~~**QA-284 · Ir a la línea y `/clear` antes de `main`**~~ ✅ 2026-11-03: nota en `.claude/gw/opt-tokens.md`.

PR desde la Deck (usuaria, 2026-11-03):
- ~~**QA-285 · La sesión local crea sus PR con `gh`**~~ ✅ 2026-11-03: `gh` en `~/.local/bin` con la sesión de la usuaria y enlazado en el sandbox Flatpak de VS Code; sustituye a `QA-184` (`CLAUDE.md`, `AGENTS.md`, `ramas-y-main.md`, `skills-y-modelos.md`). Estrenada con los PR #80 y #81.

Retro de `claude/gh-en-la-deck` (usuaria, 2026-11-03, [retro](../records/retro-2026-11-03-gh-en-la-deck.md)):
- ~~**QA-286 · Varios PR listos, de uno en uno**~~ ✅ 2026-11-03: al fusionar el #81, el #80 chocó en la bitácora (otra fusión, marca y CI). `ramas-y-main.md`.
- ~~**QA-287 · Ramas remotas en `recuperar.py` y `--footer` en el aviso de `revisado.sh`**~~ ✅ 2026-11-03 (solo apuntada): propuestas para Galivelop-workflow, en la retro («For Galivelop-workflow»); `.claude/gw/scripts/` no se toca.

Retro de la ronda de la puerta, `claude/wonderful-volta-662qt8` (usuaria, 2026-11-03, [retro](../records/retro-2026-11-03-ronda-puerta.md)):
- ~~**QA-290 · Siguiente número libre de una serie de tareas**~~ ✅ 2026-11-03: `tools/roadmap/siguiente-id.py QA` mira la copia y todas las ramas remotas (esta rama renumeró dos veces, QA-259→263→268); test `test_siguiente_id.py`. Puntero en `AGENTS.md`.
- ~~**QA-291 · Prueba de humo del driver real**~~ ✅ 2026-11-03: `tools/qa/humo-driver.sh` carga `hondonada-inicio` con el driver y el juego reales, comprueba en el HUD de `estado.js` que `preparar nivel:3` y un segundo `cargar` recargan la página (P400/P407; P409 ya lo cubre `ayudas_mcp_navegador.mjs`: la partida recién cargada no tiene chips); paso «Humo del driver» en la CI; test `test_humo_driver.py`. Rojo comprobado anulando `recargar_pagina()`; en local pide `HUMO_FORZAR=1` (borra la base de juego).
- ~~**QA-292 · Revisión por bloques en una rama larga**~~ ✅ 2026-11-03: `/code-review` del diff desde la última revisión al cerrar cada bloque de ~10 tandas (152 commits en una sola revisión dejaron partes sin mirar). `AGENTS.md`.

`/gw-opt-tokens` de `claude/gw-update-0.5.0` (usuaria, 2026-11-04):
- ~~**QA-294 · Fase 1 de una `/gw-update` sin las copias del flujo**~~ ✅ 2026-11-04: el `/code-review` deja fuera las copias idénticas (`.claude/gw/scripts/`, `.claude/skills/`, `.githooks/`); entran lo de WMF y los desvíos locales; las copias, con `doctor.py` y los tests de `tools/qa`. Paso 6 de `skills-y-modelos.md` y `gw-opt-tokens.md`. Pendiente: proponerlo a Galivelop-workflow en la retro.
- ~~**QA-296 · Las reglas de `/gw-update` en `skills-wmf.md`**~~ ✅ 2026-11-04 (retro de la v0.5.0, R1): la reconciliación por subagente y la fase 1 sin copias, donde se lee al lanzar `/gw-update`; R2 y R3, a Galivelop-workflow (P19, P18).
- ~~**QA-295 · Salidas acotadas en barridos y CI**~~ ✅ 2026-11-04: `grep -l`/`| head` y `actions_list` con `minimal_output` y `perPage` 3-5, en `gw-opt-tokens.md`.

P373 de la ronda de la puerta (usuaria, 2026-11-04):
- ~~**QA-293 · Preparar un combate 1v1 en `escenario.sh`**~~ ✅ 2026-11-04: `preparar <partida> combate1v1:<npc>` abre el combate 1v1 clásico contra ese NPC, viva donde viva, con el efecto `forzarCombate` del Cronista (`prepararCombate1v1.ts`); el panel sale al cargar y aguanta la recarga; se niega con un combate en curso, sin el NPC o con él muerto o convaleciente. Tests de parser e integración, rojos sin el arreglo; probado con el Brozán (t52).
- ~~**QA-298 · Preparar una partida de caza que vuelve con piezas en `escenario.sh`**~~ ✅ 2026-11-09: `preparar <partida> partida-caza:<presa>:<n>[:permanente]` deja la partida de caza del Reino (la que hay en marcha tras esa presa o una lanzada con `lanzarPartida`) en casa y a punto de volver con n piezas (`prepararPartidaCaza.ts`); al avanzar el día vuelve por el camino normal (`descargarCaza`: aviso y piezas en el Almacén; con orden permanente, `antesDeRepetir`: el corte de P338 con `danar:desolladero`). Sin dado ni cambio de reglas. Se niega sin cazadores libres, con presa inexistente o no vista, o n < 1. Tests de parser e integración, rojos sin el arreglo; probado con `probar mv-colmillo-jaula-grande` (Kirelon Arenoso). Para la tanda 103 (P338, P339).
- ~~**QA-299 · Heridos en una partida de caza y mochila con hueco en `escenario.sh preparar`**~~ ✅ 2026-11-09: `partida-caza:<presa>:heridos=<h>[:permanente]` deja la partida en casa sin piezas y con h heridos (compañeros `HERIDO`) y escribe en Reino › Avisos el texto del juego (`resumenDeCaza`, extraído de `cazarEnDestino` sin cambiar el texto) para ver P439; `mochila-descartar[:<n>]` tira lo suelto de la mochila hasta dejar n huecos (10 por defecto) para P336: `dar` no daba nada porque la mochila estaba a 106/37 y el Almacén a 60/60 (`mochila-libre` no deposita), no por fallo. Sin cambio de reglas. Tests de parser e integración, rojos sin el arreglo; probado con `probar mv-colmillo-jaula-grande` y `probar mv-ganado-al-corral` (3 Pastos Solares dentro, corrales en pie). Limitación: el aviso de heridos sale al preparar, no al avanzar el día. Para la tanda 104 (P336, P439; P337 se juega sin código).
- ~~**QA-300 · `escenario.sh dar-reino` que reste**~~ ✅ 2026-11-09: `comida=-N`, `bebida=-N`, `goirnos=-N` y `tesoro=-N` restan con suelo en 0 y avisan si se pide más de lo que hay (`0` se rechaza); por el mismo camino que sumar, sin reglas nuevas. Deja el Granero con hueco para P336 (`comida=-2`: 180/180 a 178/180). Test en `darReinoLib.test.ts`.

Retro y `/gw-opt-tokens` del paso 3.4 de la puerta (usuaria, 2026-11-10, [retro](../records/retro-2026-11-10-puerta-3.4.md)):
- ~~**QA-301 · `tools/qa/inventario-suelto.py` en el check**~~ ✅ 2026-11-10: falla si una consulta de `InventoryItem` (o la relación `inventoryItems`) con `slot: null` en el `where` no lleva `companionId` y `subjectId`, salvo con `// inventario: todos`; test en `tools/qa/tests/test_inventario_suelto.py`. Cazó cuatro casos más, arreglados: vender a un viajero y la comida que se le ofrece (`viajerosCruce.ts`), los entregables (`entrega.ts`) y la pila de recursos al recolectar (`recolectar.ts`).
- **QA-302 · Una sola función de oferta para los encuentros ambientales**: `pickAmbientEncounterCandidate` se arma en `turnResolution.ts` y `travelInterruption.ts`, y el filtro de P254 (`sinPuntoEnOtraZona`) tuvo que añadirse en los dos (`QA-99` roto por segunda vez). Mover los filtros dentro de una sola función de oferta que usen los dos caminos, con su test. Pendiente, tras las pruebas de juego.
- ~~**QA-303 · `marca-hallazgo.py --ver` y el plan de la puerta archivado**~~ ✅ 2026-11-10: `--ver P<n>…` da la fila del registro y las citas del plan (`archivo:línea`, recortadas), sin abrirlos enteros; las tandas 28-88, cerradas, en `plan-comprobacion-puerta-archivo.md` (el plan, de 86 a 22 kB). Tests en `test_marca_hallazgo.py`; la línea, en `rondas-de-pruebas.md`.
- ~~**QA-304 · Tope de 50 llamadas en el encargo de cada tanda**~~ ✅ 2026-11-10: dos subagentes pasaron de su tope (87 y 79 llamadas, 17,9M); el encargo lleva «a las 50 llamadas, para, guarda el escenario y devuelve lo hecho y lo que falta». `skills-wmf.md`.
- ~~**QA-305 · `/clear` al cerrar cada lote en una rama larga**~~ ✅ 2026-11-10: tres lotes seguidos con 9 compactaciones; el contexto base bajaría de ~97k a ~70k. `AGENTS.md`.
- ~~**QA-306 · `/gw-opt-ai` por umbral, no por PR**~~ ✅ 2026-11-11 (usuario): cada tanda con un modelo local apunta una línea en `docs/records/pendiente-opt-ai.md`; al pasar ~30 turnos o 4 tandas del mismo modelo (o antes de un PR con algo sin analizar) Claude recomienda `/gw-opt-ai`, que lanza el usuario. `AGENTS.md`, `rondas-de-pruebas.md`, `skills-y-modelos.md`.
- ~~**QA-307 · Prefijo del narrador estable entre rondas de combate**~~ ✅ 2026-11-11 en código (intercambio, moral y habilidad pasan al final de los hechos en `turnResolution.ts`; test de dos rondas en `turn.integration.test.ts`, primera diferencia del carácter 5.692 al 9.275 de 11.907). **Medido en la Deck (2026-11-11, ronda local 2, `logs/ia/2026-11-11-r2-combate.jsonl`): no llega.** El intento 1 tardó 63, 63 y 27 s en un combate y 53, 33 y 23 s en otro (prefill 46/46/13 y 34/15/12 s); solo baja desde el tercer turno, con un `tok_in` casi igual entre turnos (~6.000). La primera palabra baja 9,5 s de mediana frente al 2026-11-10. **Pendiente:** ver por qué los dos primeros turnos no reutilizan el prefijo, y P473; vigilar P435; aún cortan la caché la banda de salud y la memoria. (`/gw-opt-ai`, 2026-11-11, aprobada por el usuario): en la tanda de combate del 2026-11-10 el primer intento de los 8 turnos rehízo el prompt entero (~180 tok/s; los reintentos y la exploración, 450-630). Test de dos rondas seguidas en rojo que señale el primer carácter distinto, arreglo y banco de combate antes/después (`medir-ia.py --anterior`). Vigilar P435 y el rechazo «golpe que no conectó».
- ~~**QA-308 · `keep_alive` del modelo Cronista a 30 min**~~ ✅ 2026-11-11 (`env.ollamaKeepAliveCronista`, 30m, en `clasificar`, `narrar_respaldo` y `prompts_imagen`; queda medirlo en la siguiente ronda local) (`/gw-opt-ai`, 2026-11-11, aprobada): `clasificar` y `narrar_respaldo` iban con 5 min y recargaban `qwen2.5:1.5b` (6-7 s, 22 % en frío); una constante para todas las llamadas a ese modelo (`QA-170`). Se comprueba en la siguiente ronda local: 0 % en frío.
- ~~**QA-309 · Juego de casos fijo del clasificador**~~ ✅ 2026-11-11 (`npm run clasificar-eval`, 5 casos, 2/5: rojos P447 —«cazar» tira sin modelo—, la amenaza de P306 y «muere» que anula el saludo; P448 en verde, su fallo está en la narración) (`/gw-opt-ai`, 2026-11-11, aprobada): `backend/ia/clasificar-casos.jsonl` y su script de evaluación, como `rag-eval`; primeros casos, las frases de P306, P447 y P448 (en rojo antes de arreglar nada).
- ~~**QA-310 · `escenario.sh cargar`/`avanzar` mantienen `IA_REGISTRO` e `IA_PERFIL`**~~ ✅ 2026-11-11 (`logs/juego-ia.env` de `arrancar-juego.sh`) (`/gw-opt-ai`, 2026-11-11, aprobada): la tanda local de P306 se quedó sin registro al relanzar el juego.
- **QA-326 · El hecho del golpe, al final del prompt del narrador** (`/gw-opt-ai`, 2026-11-12, aprobada por el usuario): en la ronda local 2 (`logs/ia/2026-11-11-r2-combate.jsonl`, 6 turnos) 4 de 8 rechazos de la guarda son P473 («golpe del jugador cuando lo dio el NPC»); 2 de cada 3 turnos van al intento 2 y al respaldo, y el turno de combate sale en p50 73 s / p95 152 s (aceptable: p50 ≤ 45 s). Clase `ignored` (el resultado está en el prompt y el modelo lo contradice): no es el RAG. Hacer: el resultado mecánico como última línea antes de generar, con sujeto y objeto explícitos («El NPC golpea al jugador; el jugador no acierta»), sin tocar el prefijo fijo (`QA-307`), y en el intento 2 el motivo del rechazo. Medir con `bash tools/qa/bench-ia.sh qa326 --anterior <base>` en `mv-hondonada-hostiles` (% intento 2, % respaldo, rechazos P473), junto a `QA-307` o justo después. Riesgo: narración más seca o que repita la frase; se lee en los 8 turnos del banco. **S**
- ~~**QA-311 · `tools/qa/seccion.sh`: una sección de un runbook**~~ ✅ 2026-11-11 (`/gw-opt-tokens` previo al PR de `claude/pedido-mapa`, aprobada): la principal leyó `rondas-de-pruebas.md` 7 veces (430k arrastrados) pese a `QA-209`; `AGENTS.md` da la orden exacta para «Qué se prueba». Test en `test_seccion.py`.
- ~~**QA-313 · `tools/qa/deck/ia-ronda.sh`: Ollama de la ronda que se para con ella**~~ ✅ 2026-11-11 (retro de `claude/pedido-mapa`, aprobada por el usuario): Ollama quedó 1 h 47 min con el modelo cargado y bajo `systemd-inhibit` tras la ronda. `arrancar` (iGPU, sin suspensión, PID en `logs/ia-ronda.pid`), `parar` (juego y Ollama) y `estado`. Test en `test_ia_ronda.py`; `rondas-de-pruebas.md` y `skills-wmf.md`.
- ~~**QA-314 · Lo que imita al juego llama a su función**~~ ✅ 2026-11-11 (misma retro): `clasificar-eval` copió la decisión de `turn.ts` con 4 diferencias. Regla en `REVIEW.md` y en el encargo de código (`skills-wmf.md`).
- ~~**QA-315 · El encargo de código devuelve el rojo sin el arreglo**~~ ✅ 2026-11-11 (misma retro): tests tautológicos y un bucle sin tope llegaron a la fase 1; dos subagentes buscaron a ciegas cómo correr vitest. `skills-wmf.md`.
- ~~**QA-316 · Estado comprobado con SQL antes de jugar**~~ ✅ 2026-11-11 (misma retro): la tanda de P306 perdió dos escenarios sin Torgash. `rondas-de-pruebas.md` paso 2 y `skills-wmf.md`.
- ~~**QA-312 · `escenario.sh lista <patrón>`**~~ ✅ 2026-11-11 (misma pasada): el índice entero arrastró 197k para buscar una instantánea; con patrón, la cabecera y las filas que casan. Test en `test_escenario.py`; `rondas-de-pruebas.md` paso 2.

Retro y `/gw-opt-tokens` de los lotes F-I de la puerta (usuaria, 2026-11-11, [retro](../records/retro-2026-11-11-lotes-f-i-a-main.md)):
- ~~**QA-317 · El comentario de P299 en `dailyTick.ts` sigue a P444**~~ ✅ 2026-11-11: decía que con el Ayuntamiento en pie los de su región no caían «ni por su rebelión»; desde P444 el Ayuntamiento sigue en pie con su territorio perdido y los de su región caen. La revisión lo marcó (H1) y un subagente lo «arregló» rompiendo un test. Solo el comentario.
- ~~**QA-318 · La revisión contrasta los P citados**~~ ✅ 2026-11-11: si el código cita un `P<n>`, el hallazgo que lo contradiga pasa antes por `marca-hallazgo.py --ver`. `REVIEW.md`, «Cómo se informa».
- ~~**QA-319 · El subagente de arreglos no commitea sin la bitácora**~~ ✅ 2026-11-11: el encargo dice «deja el cambio sin commitear» o «actualiza tu fila con `handoff.py` y commitéala junto». `skills-wmf.md`; propuesto también a Galivelop-workflow (en la retro).
- ~~**QA-320 · `tools/qa/plan.py`: el estado del plan de la puerta en una orden**~~ ✅ 2026-11-11: tanda siguiente, tandas sin hacer, lotes con sus P y lo último apuntado; `--tanda N` (también del archivo) y `--lote X`. Test en `tools/qa/tests/test_plan.py`; la línea, en `rondas-de-pruebas.md` y `gw-opt-tokens.md`.
- ~~**QA-321 · Notas de `/gw-opt-tokens` de los lotes F-I**~~ ✅ 2026-11-11: «Qué se prueba» con un `sed` de la sección (`QA-209`) y el diagnóstico de código en un subagente con el P y el `archivo:línea`. `gw-opt-tokens.md`.
- ~~**QA-322 · `marca-hallazgo.py --lista <grupo>`**~~ ✅ 2026-11-11 (`/gw-opt-tokens` de `claude/wonderful-volta-662qt8`): una línea por hallazgo del grupo con el final de su estado, en vez de `grep`/Python sobre la tabla (480k arrastrados en las tandas 117-118). Tests en `test_marca_hallazgo.py`.
- ~~**QA-323 · «Qué se prueba» una vez por sesión**~~ ✅ 2026-11-11 (mismo `/gw-opt-tokens`): la sesión que reparte lo lee una vez y, tras compactar, solo si necesita una regla (4 lecturas enteras, 344k arrastrados). `AGENTS.md`.
- ~~**QA-324 · Sin el aviso fijo de P442**~~ ✅ 2026-11-11 (retro de las tandas 117-118): el estado de P442 ya no lleva ✅ junto a «no aplica», y `marca-hallazgo.py --resumen --comprobar` deja de avisar en cada push.
- ~~**QA-325 · El fin del combate en el mapa del agente**~~ ✅ 2026-11-11 (retro de las tandas 117-118): «Combate» de `docs/mapa-agente.md` nombra `avanzarYComprobarFin` y `escribirCierreDelCombate`.
- ~~**QA-332 · Subagentes `gw-worker` y `sonnet` para arreglos**~~ ✅ 2026-11-14 (`/gw-opt-tokens` de la v0.6.0): regla en `skills-wmf.md` (`gw-orchestrate-dealer`); el subagente `general-purpose` de la fase 1 arrancó con 71k y gastó 2,0 M.
- ~~**QA-333 · Bitácora archivada**~~ ✅ 2026-11-14 (mismo `/gw-opt-tokens`): «Hecho recientemente» hasta el 2026-11-08, en `docs/records/traspaso-archivo.md` (de 44k a 39k). Pendiente: bajar de 20k al cerrar las ramas con fila.
- ~~**QA-334 · Roadmap por id en las revisiones**~~ ✅ 2026-11-14 (mismo `/gw-opt-tokens`): `roadmap.py show <id>` en vez del diff de `roadmap-front.md` (anotado en `.claude/gw/gw-opt-tokens.md`).
- ~~**QA-335 · MCP de Playwright solo en las rondas**~~ ✅ 2026-11-14 (retro de la v0.6.0, R2): `disabledMcpjsonServers` en `.claude/settings.json`; la ronda que lo quiera lo activa con `/mcp` (runbook de rondas). Las herramientas del MCP ya no entran en el arranque de cada sesión. Pendiente de la usuaria: desactivar el conector Claude Docs en claude.ai.
- ~~**QA-339 · Calentar el narrador con el prompt de la partida al abrirla**~~ ✅ 2026-11-15: cada narración guarda su prefijo estable en `PrefijoNarrador`; `GET /saves/:id` lo manda a Ollama si no es el último que vio el narrador, con tests. Medido en la Deck con `bench-ia.sh --reabrir [--abrir]` (turno de cebado, reinicio del juego y 3 turnos; `logs/qa339-medida.log`): el calentamiento de la partida tarda 8 s; primer turno, resolver 30,4 → 24,3 s y total 74,5 → 39,4 s (la pasada sin calentar tuvo un intento 2); primera palabra del narrador p50 25,2 → 12,4 s; `reaprov_pct` 24 → 31 %. Una sola pasada de 3 turnos: la mejora es clara, pero la cifra exacta es ruidosa. Pendiente: nada. Original (`/gw-opt-ai`, 2026-11-14, aprobada): el primer turno tras arrancar el juego tarda 38-67 s hasta el primer token frente a ~12 s después; el calentamiento de `server.ts` solo carga el prefijo fijo, no los ~6.600 tokens de la partida. Al abrir la partida, una llamada `calentar` con su prompt real (`num_predict` 1, `keep_alive` 1h). Riesgo: una llamada más en la Deck si se abre y no se juega. Se mide con `bench-ia.sh` antes y después (primer turno, tiempo hasta el primer token).
- ~~**QA-340 · Resultado del golpe como campo obligatorio en combate**~~ ✅ 2026-11-15: en un intercambio resuelto, el esquema de `narrateAction` pide primero `resultadoDelGolpe`, obligatorio y con un único valor (`enum`) sacado de la mecánica (nadie / el jugador / el rival / los dos aciertan), con el rival como se le narra (`nombreNarrado`: «el orco desconocido»), y se quita al posprocesar (`narrador.ts#resultadoDelGolpe`, `jugadorConectaEsteTurno` y `combatRivalNarrado` desde `turnResolution.ts`); test rojo sin el arreglo. Jugado en la Deck (hondonada-inicio, 1v1 contra el Orco enfurecido, Ollama real): 1.ª pasada, 6 intercambios con 0 rechazos del guardia (en la ronda local 2, 6 de 12) y 1 reintento por JSON cortado a 300 tokens; quién acierta, bien en 5 de 6 (un `ataque_falla` contado al revés, pero sin golpe inventado). 2.ª pasada, con el nombre narrado: «el orco desconocido» bien, pero solo el 1.er turno fue intercambio (P471). **Queda:** (1) con `npcAttackTarget` vacío y el rival acertando no hay campo (falta el rival): ahí cayó el único rechazo de la 2.ª pasada; (2) `parada_en_seco` narrada «rozando la piel» no la pilla el guardia; (3) medir más intercambios cuando P471 esté arreglado. Origen: en la ronda local 2 la mitad de los rechazos del guardia son un fallo narrado como golpe (×4) o un golpe invertido (×2); igual que `P412`.
- ~~**QA-341 · Tokens de prompt reaprovechados en el registro de la IA**~~ ✅ 2026-11-15: Ollama no da ese dato (`prompt_eval_count` cuenta el prompt entero en frío y en caliente: 6.570 tokens con 38,6 s y con 11,3 s de prefill, ronda 5d), así que el registro no cambia y `medir-ia.py` lo estima en la columna `reaprov_pct` (ritmo en frío por modelo = la llamada más lenta por token). Ronda 5d: `narrar` 65 % de media (el primer turno 0 %). Original (`/gw-opt-ai`, 2026-11-14, aprobada): hoy no se sabe cuánto prefijo reaprovecha Ollama en cada turno. Apuntar en `logs/ia/*.jsonl` los tokens evaluados (`prompt_eval_count`) frente a los de entrada y sacarlos en `medir-ia.py`. Sin riesgo para el texto; se comprueba con una tanda corta y la columna nueva.
- ~~**QA-347 · Tope de 400 tokens en el 1.er intento del narrador en combate**~~ ✅ 2026-11-15 (`/gw-opt-ai` 2026-11-15, aprobada por el usuario): desde `QA-340` la salida p50 de `narrar` sube de 147 a 196 tokens y 1 de 12 llamadas llegó al tope de 300 (JSON cortado, reintento de ~37 s y caché perdida en el turno siguiente). Subir `maxTokens` del intento 1 (`narrador.ts`) a 400 en combate. Comprobar: `bench-ia.sh` antes/después, % con intento 2 y p95. Medido en la Deck (tanda 131, `logs/ia/2026-11-15.jsonl`, 3 turnos de combate del panel 1v1 con Ollama real, 5 llamadas `narrar`): ninguna llega al tope ni sale recortada (salida máx. 222, p50 192 tokens; en todo el día, 27 llamadas con salida: p50 196 y una sola de 300, la de antes del cambio); 0 reintentos por JSON cortado. Hubo intento 2 en 2 de 3 turnos (67 %) y respaldo en 2, pero por rechazos del guardia (esquiva limpia con golpe conectado; jugador acertando cuando acertó el NPC), no por truncado; turno p50 87,8 s y p95 105,8 s (5 llamadas, 2 turnos con respaldo; en todo el día 18 turnos: p50 38,7 s, p95 91,4 s). Antes: 1 de 12 al tope de 300, p50 196. Pendiente: los rechazos del guardia (otra tarea), y una muestra mayor con `bench-ia.sh`.
- ~~**QA-348 · Calentar con el prompt de combate al reabrir en combate**~~ ✅ 2026-11-15 (`/gw-opt-ai` 2026-11-15, aprobada por el usuario): el calentamiento de `QA-339` usa el prompt de exploración (~2.900 tokens); el 1.er turno de combate tras abrir la partida tarda 24-25 s de prefill (luego 6-10 s). Con un combate pendiente, calentar con el prefijo del de combate. Comprobar: prefill del 1.er turno con y sin el cambio. Hecho el código: en combate, `prefijoEstable` (`buildNarrationPrompt`) lleva todos los hechos de la escena, no solo los estables (test en `calentarNarrador.test.ts`). Medido en la Deck (tanda 132, `logs/ia/2026-11-15.jsonl`, hondonada-inicio + combate1v1, Ollama real): tras reiniciar el juego y reabrir en combate, el calentamiento manda 4.496 tokens (antes 2.932) y el 1.er `narrar` procesa el prompt en 9,4 s (turno 25,3 s), frente a 24-25 s (turno 43-51 s) en la tanda 131; igual que un turno seguido (9,4 s). 4 turnos narrados (el orco cae convaleciente); bench de 8 turnos de exploración (`logs/bench-26-qa348.json` frente a `23-accion-delante`): turno p50 29,4 s (-0,8), p95 45,3 s (-9,9), 0 % intento 2; sin regresión fuera de combate.
- ~~**QA-353 · Que un OOM no tumbe la ronda**~~ ✅ 2026-11-16 (`/gw-opt-ai` del grupo 3, 2026-11-15, aprobada por el usuario; prioridad, antes de la siguiente ronda en la Deck): el OOM del kernel de las 17:22 mató `llama-server` y, por ir todo en `flatpak-session-helper`, también el juego y Postgres (tanda D perdió ~20 min). Hacer: Ollama en su propio scope (`systemd-run --user --scope` en `ia-ronda.sh`) y un vigilante de memoria en la ronda que avise y pare la tanda con «disponible» < ~1.500 MiB sostenido > 30 s (los picos de `escenario.sh cargar` bajan a ~1.000 MiB unos segundos). Se comprueba con una tanda sin `oom-kill` en `journalctl`. Hecho: `ia-ronda.sh arrancar` lanza Ollama bajo `systemd-run --user --scope` (con `systemd-inhibit` y el PID de siempre; sin `systemd-run`, como antes; `SCOPE=0` lo quita) y arranca `tools/qa/deck/vigilante-memoria.sh` (umbral/ventana/intervalo por variables, `logs/vigilante-memoria.log`), que `parar` detiene; tests en `test_ia_ronda.py`. **Pendiente:** la comprobación real (una tanda sin `oom-kill` en `journalctl`) se hace en la próxima tanda en la Deck.
- ~~**QA-354 · P475 como caso fijo de `clasificar-eval`** (mismo `/gw-opt-ai`): «Le pregunto al orco si puede levantarse» se clasifica como levantar un objeto. Caso en `backend/ia/clasificar-casos.jsonl`, en rojo primero; luego el arreglo.~~ ✅ 2026-11-16: La causa no era el clasificador: detectsUnknownConstructionClaim tomaba «levantarse» por construir. Arreglado con regex reflexivo y test rojo-sin-arreglo; 2 casos P475 en clasificar-casos.jsonl (solo evaluables con Ollama real). Queda comprobar jugando.
- ~~**QA-355 · Falso positivo del guard «jugador acertando»** (mismo `/gw-opt-ai`; P473): 3 de 11 rechazos de la ronda, con el golpe bien atribuido al NPC; cada uno cuesta un 2.º intento o el respaldo (12 % de turnos). Contrapeso: los 3 textos rechazados del registro como casos que pasan y uno mal atribuido de verdad que se sigue rechazando. Antes/después con `bench-ia.sh`.~~ ✅ 2026-11-16: hasFalseCombatAttacker (narrador.ts) ya no cuenta el vocabulario de impacto anterior al nombre del jugador (víctima) ni el sustantivo «el impacto»; tests con los 7 textos rechazados del registro (logs/ia 2026-11-15) y 1 mal atribuido. Pendiente: antes/después con bench-ia.sh (Ollama real en la Deck).
- ~~**QA-356 · El narrador no recibe la apertura entera como turno anterior** (mismo `/gw-opt-ai`; P464): rechazo más frecuente (×4 «repetir casi verbatim») y la 1.ª pregunta a Gistera repite la apertura. Riesgo: perder quién es Gistera y la misión; se comprueba rejugando P464 en `local-gistera-raciones` y con el banco.~~ ✅ 2026-11-16: acotarEscenasFijasGistera (dynamicMode.ts) sustituye apertura y presentación por un resumen en el bloque «turno anterior»; lastNarrationText intacto. Falta rejugar P464 en local-gistera-raciones con Ollama y el banco.
- **QA-357 · Turnos de exploración y de combate por separado en `medir-ia.py`** (mismo `/gw-opt-ai`): los topes aprobados son distintos (35 s y 45 s de p50) y la tabla TURNOS los mezcla (p50 43 s del grupo 3 sin poder juzgarlo).
- **QA-501 · El intento 2 del narrador conserva el prefijo** (`/gw-opt-ai` del grupo 5, 2026-11-16, aprobada por el usuario): el reintento (`narrador.ts`, `retryPrompt`) cambia `hechosBlock`, justo tras la cabecera, por los hechos recortados y quita el lore, así que Ollama vuelve a procesar ~3.000 tokens: prefill del intento 2 de 24-36 s, frente a 6-8 s cuando conservó el prefijo; hubo intento 2 en el 29 % de los turnos. Hacer: el recorte, solo tras timeout o JSON cortado; tras un rechazo de la guarda, el mismo prompt con el motivo y el hecho del golpe al final (lo de P414, quitar la narración anterior tras una repetición, se queda). Riesgo: que el modelo repita el error con todos los hechos (sube el % de respaldo o se repite el motivo del rechazo). Comprobar: `bench-ia.sh` antes y después, % con respaldo sin subir y primera palabra del intento 2 más baja. 🚧 2026-11-17: hecho en código (narrador.ts: tras un rechazo de la guarda, el intento 2 lleva el prompt entero y el motivo y el golpe al final; tras timeout o JSON cortado, el recortado; el respaldo, siempre recortado). Comprobado en la Deck 2026-11-17: bench 27-qa501 sin intentos 2 (turno p50 27,7 s, antes 29,4; respaldo 0 %); en la tanda de combate el intento 2 reusa el prompt entero (prefill 1,4-1,6 s, antes 24-36 s), pero 3 de 7 turnos de combate caen al respaldo tras dos rechazos seguidos en defensa: el riesgo se ve (P481). Falta: decidir con P481 si el intento 2 tras un rechazo en defensa necesita otra pista, y entonces cerrar.
- **QA-502 · Medir dónde se corta el prefijo entre turnos** (mismo `/gw-opt-ai`): en la tanda B (exploración, sin `dialogo_npc`) cada turno pagó 26-34 s de prefill sobre ~6.300 tokens (la noche del 15, 6-10 s), y el `narrar` tras `calentar` paga 26-47 s, así que el prefijo calentado no casa con el prompt real. Hacer: un campo `app.*` con los caracteres que comparte el prompt con el anterior del mismo modelo, y que `ia-ronda.sh arrancar` no sobrescriba `logs/ollama.log` (`llama-server` escribe `cached n_tokens` por llamada; el de la ronda se perdió al relanzar). Con eso, arreglar el corte (~15-25 s por turno de exploración). 🚧 2026-11-17: hecho: ia-ronda.sh arrancar guarda el logs/ollama.log anterior con fecha, y el registro de IA lleva app.prompt_chars y app.prefijo_comun_chars (iaRegistro.ts). Tanda en la Deck 2026-11-17: entre turnos de combate distintos el prompt comparte solo 6-14k de ~17k caracteres con el anterior (ttft del intento 1 de 10-33 s). Falta: comparar dos prompts consecutivos del registro para ver qué bloque rompe el prefijo y arreglar el corte. Datos 2026-11-17 (tanda de comprobación, Deck): `app.prefijo_bloque` da «inicio» en el 1.er turno de combate y «hechos» de T2 a T8 (reintentos, «reintento»); prefijo común ~13,5k caracteres estable de T4 a T8. Queda: decidir con `/gw-opt-ai` si se reordena el bloque `hechos`.
- ~~**QA-503 · Memoria de la caché de prompts de Ollama**~~ ✅ 2026-11-17 (mismo `/gw-opt-ai`; relacionado con P478): esta versión de Ollama arranca `llama-server` con la caché de prompts en RAM («size limit: 8192 MiB»), que seguramente explica que `narrar` tras `dialogo_npc` cueste solo ~14 s, pero la memoria disponible bajó a 1.572-1.650 MiB en las tandas A y B. Hacer: que el vigilante muestree el RSS de `llama-server` en una tanda; si crece, un tope, si Ollama lo permite. Riesgo del tope: perder ese reaprovechamiento. Comprobar: RAM de `vigilante-memoria.log` con y sin el tope. 🚧 2026-11-17: hecho el muestreo: el vigilante apunta cada 60 s la memoria disponible y el RSS de llama-server. ✅ 2026-11-17, tanda en la Deck: el RSS de llama-server queda en 174-405 MiB y no crece turno a turno (memoria disponible mínima 3.604 MiB), así que no hace falta tope. Nada pendiente.
- **QA-504 · Pista en positivo cuando Gorhorn se defiende y nadie acierta** 🚧 en curso 2026-11-17: hecho en `narrador.ts` (`resultadoDelGolpe`, 3 variantes «se pierde en el aire / lo desvía / se aparta», y el reintento tras `ataque_falla` lo pide en positivo); falta medirlo en la tanda de combate de la Deck. (`/gw-opt-ai` de la comprobación del grupo 5, 2026-11-17, aprobada por el usuario; P481): los 7 rechazos de la tanda de combate fueron «narrar un golpe que no conectó» en turnos de defensa sin acierto, y 3 de 7 turnos cayeron al respaldo (27 %, antes 3 %). La pista «{rival} no logra alcanzar a {jugador}, que se cubre» (`narrador.ts`, `combatBothMissed && playerActedAsDefenderThisExchange`) lleva al modelo a «se planta y resiste/absorbe el impacto». Hacer: pista en positivo (el golpe se pierde en el aire o Gorhorn lo desvía sin que le toque; sin impacto, absorber ni resistir), también en el intento 2 tras ese rechazo. Riesgo: defensas repetitivas. Comprobar: tanda de combate 1v1 de ≥7 turnos con `medir-ia.py` (respaldo y rechazos por motivo; el bench no tiene combate). Medido 2026-11-17 (Deck, 6 defensas): ningún turno al texto del motor (antes 3 de 7), pero 3 de 6 con reintento y 2 con `narrar_respaldo` (uno rechazado también); P481 reabierto. Queda: `QA-505` y lo que diga `/gw-opt-ai`.
- ~~**QA-505 · La guarda de golpe falso no cuenta un impacto anticipado**~~ ✅ 2026-11-19: hecho en código y tests; tanda L4 (Deck, 16 turnos de combate 1v1, ≈8 en defensa, `medir-ia.py` contra la del 2026-11-17): respaldo 6 % (antes 18 %), intento 2 25 % (antes 27 %), turno p50 41,4 s (antes 47,7 s); ningún rechazo por «impacto» anticipado o sin daño. Queda: P488 (otro falso positivo, «golpe directo…, pero esquiva», y uno dudoso de la maza que golpea el escudo) y P489. (mismo `/gw-opt-ai`; P481): 2 de los 7 rechazos solo anticipaban el golpe («listo para absorber el impacto», «cualquier otro impacto»). Hacer: que `COMBAT_HIT_LEAK_REGEX` no case «impacto» tras «listo/preparado para…» o «cualquier otro», con tests de los dos lados (las frases rechazadas del 2026-11-17 que deben seguir rechazándose y las de anticipación que pasan). Riesgo: dejar pasar un golpe real. Se mide **después** de `QA-504`, en su propia tanda (una variable por prueba). Ampliada 2026-11-17 (`/gw-opt-ai` de la tanda de comprobación, aprobada por el usuario): también el sustantivo «impacto» sin daño, 3 de 5 rechazos de esa tanda («Gorhorn aguanta el impacto sin derrumbarse», «el impacto hace que el suelo se estremezca bajo sus pies», «Gorhorn aguanta el impacto…, impidiendo que el golpe le haga daño»); el verbo «impactó/impacta» sigue contando y «el impacto le parte…» con daño, también.
- ~~**QA-508 · En defensa sin acierto, el rival sigue en pie**~~ ✅ 2026-11-19: hecho en código y tests; tanda L4 (combate 1v1, ≈8 defensas): ningún rival «se desploma» sin acierto; `bench-ia.sh 28-qa508 --anterior 27-qa501` sin empeorar (turno p50 25,7 s, −2,0; `narrar` p50 22,7 s, −2,0; 0 % intento 2 y respaldo). (`/gw-opt-ai` de la tanda de comprobación, 2026-11-17, aprobada por el usuario; P481): 2 de 5 rechazos de la guarda son el orco que «se desploma al suelo» sin que nadie le haya dado. Hacer: que la pista de `resultadoDelGolpe` (ataque_falla/parada_en_seco) diga también que el rival sigue en pie, en el 1.er intento y en el reintento. Riesgo: defensas más repetidas (rechazo «verbatim»). Se mide con `bench-ia.sh` antes y después, junto a `QA-505` o en su propia tanda.
- ~~**QA-509 · Bloques estables del combate antes de `hechos`**~~ ✅ 2026-11-19, medido en la tanda L5 (`logs/ia/tanda-2026-11-19-L5.jsonl`, `medir-ia.py --anterior` la L4): primera palabra p50 de 21,6 a 12,5 s, turno p50 40,1 s (−1,3) y p95 50,1 s (−9,7), `rag-eval` sin bajar (recall@4 0,941) y sin incoherencias de lore nuevas, así que se queda. Pendiente, a decidir por el usuario: 5 de 15 turnos siguen cortando en las noticias del mundo de `hechos` (~10.200 caracteres, primera palabra ~24 s); al cambiar de rival corta en la memoria del NPC. Antes: en combate, la salud del personaje, «ESTE GOLPE EN CONCRETO» y el aviso de intercambio van al final de los hechos, y el registro apunta `app.prefijo_linea` (la línea donde se corta el prefijo). Falta: la tanda de combate 1v1 con `medir-ia.py` (primera palabra del intento 1) y, según `app.prefijo_linea`, decidir si mover la memoria o el bloque de NPC. (mismo `/gw-opt-ai`; cierra `QA-502`): `app.prefijo_bloque` sale «hechos» de T2 a T8 y el prefijo común se queda en ~13,5k caracteres de ~6.200 tokens; lo de detrás (`estado_partida`, `narracion_anterior`, `lore_fondo`, `grounding`) se rellena cada turno. Medido 2026-11-19 (`/gw-opt-ai` de la tanda L4): con ~13.000 caracteres de prefijo común la primera palabra tarda 10-14 s; con ~10.200 (corte en `hechos`, todo el 2.º combate), 23-25 s; primera palabra p50 21,6 s (antes 12,3 s). Esperado: ~12 s y el turno ~10 s menos. Hacer: subir en `buildNarrationPrompt` los bloques que no cambian en combate por encima de `hechos`; el golpe (`QA-326`) sigue al final. **La última**, tras medir `QA-505` y `QA-508`; se queda solo si `bench-ia.sh` baja la primera palabra del intento 1 y `rag-eval` no baja; si la tanda siguiente trae más incoherencias de lore, se revierte.
- ~~**QA-510 · Vía e interlocutor de cada turno en el registro**~~ ✅ 2026-11-19: `app.via` y `app.interlocutor` en la línea del turno (`iaRegistro.ts`, fijados en `turnResolution.ts`) y `app.prompt_chars` en las filas `rechazo`. (mismo `/gw-opt-ai`): el registro no dice si un turno fue diálogo puro o narrador, ni a quién se habló (P479 y P482 hubo que reconstruirlos desde el código y el volcado del escenario). Hacer: `app.via` (`dialogo_puro`, `narrar`, determinista…) y `app.interlocutor` (slug) en la línea del turno, y `app.prompt_chars` en las filas `rechazo`, que hoy no lo llevan.
- ~~**QA-512 · La guarda de objeto sin camino no salta con golpes ni con «no consigue»**~~ ✅ 2026-11-19: hecho en código y tests; tanda L4 (Deck, combate 1v1 de 16 turnos, `logs/ia/tanda-2026-11-19-combate.jsonl`): ningún rechazo de objeto sin camino. (`/gw-opt-ai` de la ronda local 2, tandas L1-L3, 2026-11-19, aprobada por el usuario): 2 de 11 rechazos fueron falsos positivos de `ITEM_OBTAINED_CLAIM_REGEX` (`hasFalsePassiveHarvestClaim`, `narrador.ts`): «Un golpe certero de la hacha… encuentra a el orco en el estómago» y «no consigue encontrar un punto débil»; uno acabó en `narrar_respaldo`, el otro costó +14 s de reintento. Hacer: que no case «encuentra a/su…» (golpe que conecta) ni «consigue» negado o seguido de infinitivo, con tests de los dos lados (las dos frases reales pasan; «Encontrado un par de hojas duraderas, las añade a sus raciones» se sigue rechazando). Riesgo: colar una obtención falsa («consigue un trozo de carne»). **Primero**, junto a `QA-505` (las dos tocan guardas de combate); se mide en la misma tanda de combate 1v1 con `medir-ia.py` (rechazos por motivo).
- ~~**QA-513 · P272: el lore se busca también por la palabra propia del título**~~ ✅ 2026-11-19: `titulosPorEntidad` (`retrieval.ts`) casa la palabra propia de una cabeza de dos palabras y el caso `p272-ulkha-maktor` en `rag-casos.jsonl`. `rag-eval` (Deck, Ollama real, 17 casos): antes recall@4 0,882 / MRR 0,853 con el caso P272 fuera; después 0,941 / 0,912, el caso 1.º y ningún otro cambia de puesto. (mismo `/gw-opt-ai`, aprobada por el usuario): «Le pregunto a Ulkha Ketg qué pasó con los Maktor» (región Hogar Ketg) no saca «Clan Maktor (el clan de Gorhorn) — aniquilado dos veces» ni con k=8; sin la región tampoco; con «el Clan Maktor» sale 1.º, y sin «Ulkha Ketg» sale 7.º. `titulosPorEntidad` (`retrieval.ts`) solo casa la cabeza entera del título. Hacer: que case también la palabra propia (no genérica: no «Clan», «Las»…) de una cabeza de dos palabras cuando sale con mayúscula en la frase, y el caso a `backend/ia/rag-casos.jsonl` con `origen: P272`, `debe_pasar: true` (variantes en `logs/p272-casos.jsonl` de la Deck). Riesgo: una palabra corta («Ketg») trae títulos que no tocan y quita sitio a los semánticos. Comprobar: `rag-eval` entero antes y después (recall@4 ≥ 0,938, MRR ≥ 0,906) y el caso en verde. **Segunda**, sin tanda.
- ~~**QA-514 · Recalentar el prefijo del narrador tras `dialogo_npc`**~~ ✅ 2026-11-20, **cerrada sin recalentado** (usuario, Q-1/Q-2): la tanda A/B L7 (`logs/ia/tanda-2026-11-20-L7.jsonl`, las mismas 9 acciones de la L6, recalentado apagado) muestra que con Ollama 0.34.2 `dialogo_npc` **no desaloja** al narrador: el `narrar` tras un diálogo reaprovecha 63-84 % del prompt (`cached n_tokens` del log de Ollama) y tarda 10-22 s de prefill, frente a 24-26 s con recalentado; primera palabra p50/p95 22,3/35,5 s (L6 32,7/58,6), turno p50/p95 41,8/53,1 s (L6 52,6/76,1). Se quitó el recalentado (revert de 50ddff97 y 4d5570e4). Nota: `app.prefijo_comun_chars` mide contra la última llamada al modelo, no contra el `narrar` anterior, y no sirve para esto. Hallazgos nuevos: P491, P492. Antes: tanda L6 (`logs/ia/tanda-2026-11-20-L6.jsonl`, 11 turnos en `t13b2-ketg`, 5 `dialogo_npc`): el recalentado funciona (5 lanzados, sin errores ni esperas), pero **no mejora**: deja en caché solo el prefijo estable (9.393 caracteres, 3.713 tokens) y el `narrar` siguiente tarda 24-26 s de prefill, igual que el 11-19 con ~9,3k comunes; los 10-12 s salían con 13,5k comunes (el `narrar` anterior entero). Además, 4 de 5 recalentados acertaron la caché en 0,1-0,3 s: con Ollama 0.34.2 (cambiado tras la L5) `dialogo_npc` no parece desalojar al narrador, y el recalentado, más corto, puede recortar la caché del `narrar` anterior. Falta, a decidir por el usuario: una tanda A/B con y sin recalentado en Ollama 0.34.2 y, si hace falta, recalentar con el último prompt del `narrar` entero en vez del prefijo estable. Hallazgos de la tanda: sin prefijo guardado, el primer diálogo no recalienta; el vigilante de memoria paró la ronda (1.396 MiB libres); «Camino hacia el poste de cacería…» no hizo nada (sin investigar). (mismo `/gw-opt-ai`, aprobada por el usuario): Ollama tiene una sola ranura de caché por modelo, y `dialogo_npc`, `modo_dinamico` y `resumen` usan el del narrador: en 5 turnos de texto libre con NPC el `narrar` del turno siguiente sale con `app.prefijo_comun_chars` 0 y 24-58 s de prefill (10-12 s con caché); exploración p50 55,5 s y p95 112 s (umbral 35/90). Hacer: al acabar un turno con llamada a otra tarea del modelo del narrador, en segundo plano, mandar la parte estable del prompt del narrador (como `QA-339`/`QA-348`, `maxTokens: 1`), cortada en la frontera que deje `QA-509`. Riesgo: GPU en marcha mientras se lee (calor, batería) y una acción rápida espera al calentamiento; la calidad no cambia. Alternativa descartada por memoria: `OLLAMA_NUM_PARALLEL=2` (~0,6 GB más; mínimo de la ronda 1.249 MiB). Comprobar: tanda de 8 turnos de texto libre en `t13b2-ketg` antes y después, `medir-ia.py` (primera palabra del intento 1, `reaprov_pct`). **La última, tras `QA-509`.** 🚧 en curso (2026-11-19): hecho el recalentado en segundo plano (`recalentarSiDesalojado`, `calentarNarrador.ts`) tras turno, vuelta del modo dinámico y resumen, con cualquier tarea que pise la caché del modelo del narrador, y cancelable por el turno siguiente; falta la tanda de 8 turnos de texto libre en `t13b2-ketg` con `medir-ia.py`.
- ~~**QA-515 · Arreglos de la revisión de bloque de la ronda local 2**~~ ✅ 2026-11-19 (revisión de bloque `QA-292`): turno de diálogo puro solo con el NPC interpelado y sin tirada (`npcInterpelado`), nombre oculto en minúscula en mitad de frase, intento 3 con el motivo del rechazo, `COMBAT_MISS_LEAK_REGEX` sin falsos positivos con golpes que entran, «:» en `dentroDeLoDicho` hasta el fin de oración, `prefijoBloque` cuenta las llamadas sin bloques, `descargar_ollama` solo con los modelos del juego. Queda: P479 por la primera palabra del nombre (`pendientes-leves.md`); los 11 fallos previos de `turn.integration`/`simulacion60` en la Deck. (2026-11-19: eran del entorno, sin Ollama simulado; con él, 218/218)
- ~~**QA-516 · P479 y P482: nombre de pila de un PRINCIPAL conocido sin `NpcState`**~~ ✅ 2026-11-19 (tanda L4, Deck, Ollama real, `t13b2-ketg`): «Ulkha, ¿quién es Gistera?» tras hablar con Torgash y «Cuéntame qué pasó con los Maktor, Ulkha.» van por `dialogo_npc` (`via=dialogo_puro`, interlocutor `ulkha-ketg`), sin narrador. Queda: P487 (las réplicas de Ulkha son evasivas aunque el RAG trae el lore). (ronda local 2, 2026-11-19): hablar no crea `NpcState`, así que «…, Ulkha.» no metía a Ulkha en escena (en `t13b2-ketg` ni ella ni Torgash lo tenían): el turno iba al narrador (P479) o contestaba el primero de la escena (P482). Arreglado en `detectNpcsInScene` (también el conocido: descubierto o compañero). Queda: comprobarlo jugando con Ollama real en la Deck.
- ~~**QA-517 · P488 y P489: falsos positivos de las guardas de combate**~~ ✅ 2026-11-19: hecho y medido en la tanda L5 (15 turnos de combate 1v1, Ollama real): 0 rechazos de las guardas de golpe, intento 2 del 25 % al 13 %, respaldo del 6 % a 0. Queda fuera, como decisión pendiente: la guarda de «Gorhorn se desploma» estando solo herido. (`/gw-opt-ai` de la tanda L4, 2026-11-19, aprobada por el usuario): 4 de 6 rechazos de la tanda L4 fueron falsos o dudosos y uno acabó en el único `narrar_respaldo` (que inventó «Guerrero serhu»): «golpe que no conectó» sobre «Gorhorn ataca… con un golpe directo…, pero la Guerrera… esquiva el golpe» (×2) y la maza que «la golpea suavemente en el escudo» (impacto sin daño); «jugador acertando un golpe cuando lo dio el NPC» sobre «La Guerrera serhu le da a Gorhorn un golpe certero en el hombro». Hacer: que la guarda de golpe falso no cuente un golpe seguido de «pero… esquiva/bloquea/para» ni el que da en el escudo sin daño, y que la de «jugador acertando» mire quién es el sujeto del golpe; tests de los dos lados (estas frases pasan; las rechazadas con razón se siguen rechazando, y «Gorhorn se desploma» estando solo herido se rechaza). Riesgo: colar un golpe que no conectó o atribuir mal el golpe. Comprobar: tests, `red-without-fix` y la próxima tanda de combate 1v1 con `medir-ia.py` (intento 2 de 25 % a ~12 %, respaldo 0). **Primero**, antes de `QA-509`.
- ~~**QA-518 · P487: el lore de la entidad nombrada en el diálogo con un NPC**~~ ✅ 2026-11-20: `loreParaReplica` (hasta 2 entradas de lo nombrado, ~600 caracteres, sin la del propio NPC, desde su lado) y rango 3 de `titulosPorEntidad` («Gistera» → «Gistera Koh»). Tanda L8 (3 pasadas): P487 arreglado, caso negativo (Jakut) como ajeno tras el ajuste, `rag-eval` igual (0,941/0,912), `dialogo_npc` 6-13 s. Revisión de bloque (2026-11-20): solo lo público (fuera las frases de secreto), ~280 caracteres, buscado en todo el lore (`cargarLoreParaReplica`) y rango 3 solo en la réplica; el prompt pide 1-2 frases sin recitar. Queda: P491 en parte (no hace enemigos a los Ketg, pero no los nombra) y jugar P493 (recitaba y mezclaba la entrada) con Ollama real. Era: (mismo `/gw-opt-ai`, aprobada por el usuario): `generateNpcReply` (`narrador.ts`) solo lleva personalidad, trasfondo y hechos («solo esto sabes»), así que Ulkha contesta «No conozco a nadie con ese nombre» de Gistera y «¿de qué Maktor hablas?» aunque el RAG trae esas entradas 1.ª y 2.ª (no es el índice: el lore no se pasa). Hacer: añadir como mucho 2 entradas de lore, solo de la entidad nombrada en la frase del jugador (por título, `titulosPorEntidad`, no semánticas), recortadas a ~600 caracteres. Riesgo: que el NPC sepa lo que no debería (secretos de otra facción), +300-400 tokens (+2-3 s en `dialogo_npc`, hoy 7-11 s) e inventos mezclados con el lore. Comprobar: las dos frases de P487 en `t13b2-ketg` antes y después, un caso negativo (algo que su facción no sabría) y `rag-eval` sin bajar. **La última**, tras `QA-509` y `QA-514` (también toca el prompt y la caché).
- ~~**QA-519 · P494: el prompt de cada llamada, a mano en las rondas**~~ ✅ 2026-11-20: `perfil-ia.sh` pone `IA_CASOS` junto a `IA_REGISTRO` (`<registro>.casos.jsonl`, system y prompt enteros) y lo guarda en `logs/juego-ia.env`; el runbook lo cuenta, con `systemd-inhibit` siempre por `host.sh`. Era: para ver qué lore entra en una réplica había que relanzar el juego con `IA_CASOS` a mano.
- ~~**QA-520 · Barrido de `iaRegistro.ts`: la línea de la diferencia del prompt**~~ ✅ 2026-11-20: cola perdida con `−` y la línea quitada, `\n` al principio con `i = 0` y ventana `cabeza…diferencia` en líneas largas (`ventanaDeLinea`); test con rojo sin el arreglo. (retro de la ronda local 2, 2026-11-20): `lineaDeLaDiferencia` (~170) apunta a la última línea igual cuando el bloque nuevo solo pierde la cola, y con `i = 0` y texto que empieza por `\n` da la segunda; `prefijo_linea` (~175) guarda 48 caracteres y en líneas largas (PERSONAJES AQUÍ…, INVENTARIO…) la diferencia queda fuera: guardar una ventana alrededor de la diferencia o su columna. Los dos leves salen de `pendientes-leves.md` al cerrarla.
- ~~**QA-521 · `arrancar-juego.sh` se para con un Ollama real sin perfil de IA**~~ ✅ 2026-11-20: `ia_ollama_real` (por `/api/version`) y la guarda tras `--parar`; tests con rojo sin el arreglo. **Pendiente:** verlo parar en la Deck con el Ollama real en la próxima tanda. Era (`/gw-opt-ai` de la ronda local 3, P1, 2026-11-20): L1 y L2 se jugaron con `ia-ronda.sh arrancar` + `escenario.sh cargar`, sin `juego.sh`, y quedaron sin `IA_REGISTRO`, no medibles. Si `:11434` es un Ollama real y no hay `IA_PERFIL`, `arrancar-juego.sh` sale con error y dice la orden (`tools/qa/deck/juego.sh`).
- ~~**QA-522 · Tres casos `debe_pasar` del RAG fallan con bge-m3 y bloquean `arrancar-juego.sh`**~~ ✅ 2026-11-21: los dos Serhu suman `Clan Serhu y la casta de Ketg` a `esperados` (también responde); los dos de Vaelira (aldeas flotantes) bajan a `debe_pasar: false` (paráfrasis léxica). `rag-eval` contra `tarkor_juego`: recall@4 0,818, MRR 0,657, fallan 0. **Pendiente:** si se quiere recuperarlos, troceo de `Vaelira (resumen)` por regiones.
- **QA-523 · Un solo modelo de embeddings: los hechos del mundo con bge-m3** (`/gw-opt-ai` de la ronda local 3, L3-L5, 2026-11-21, aprobada por el usuario): en L4 el turno usa 4 modelos (narrador, qwen, bge-m3 del lore y nomic de `worldFacts.ts`) con 3 huecos en la iGPU; bge-m3 y nomic se desalojan cada turno (RAG y embeddings de 0,2 a 8,2 s p50 por turno; diálogo libre p50 de 16,4 a 32,6 s, p95 114 s > 90 s). Hacer: `SessionFact` y hechos de `vector(768)` a 1024 con migración y re-embebido; juego pequeño de casos de hechos como contrapeso. Medir: `bench-ia.sh` antes/después y `loaded runners count=3` sin recargas en `logs/ollama.log`.
  - 🚧 en curso 2026-11-27. **Hecho (código):** `SessionFact.embedding` a `vector(1024)` (migración `20261127120000_hechos_bge_m3`: vacía el vector y conserva el texto), `OLLAMA_MODEL_EMBEDDINGS` por defecto `bge-m3`, el servidor rehace al arrancar los vectores que faltan (`reembeberHechos`, idempotente y reanudable) y la búsqueda deja fuera los hechos sin vector. No había umbrales de similitud calibrados para nomic (solo orden por distancia; el 0,65 de duplicados es por palabras). Probado contra una base desechable con el Ollama simulado. **Falta:** medir con `bench-ia.sh` antes y después y `loaded runners count=3` sin recargas en `logs/ollama.log`; juego de casos de hechos como contrapeso; comprobar en la Deck, con Ollama real, el re-embebido de las partidas.
- **QA-524 · qwen entero en la GPU con bge-m3 cargado** (mismo `/gw-opt-ai`, tras `QA-523`): con bge-m3 (1,1 GiB) residente, qwen2.5:1.5b carga 18/29 capas en GPU y `clasificar` cae a 3,1 tok/s (p50 16,7 s, antes 3,7 s; sin bge-m3, 29/29). Hacer: tras `QA-523`, comprobar «offloaded 29/29» en `ollama.log`; si no, bge-m3 en Q8_0 solo si `rag-eval` mantiene el recall@4 de la R7 (`QA-361`).

- **CFG-44 · Tema oscuro de Tarkor en la interfaz local del generador de imágenes** (Petición gvsd `P-ww0pzr` de galivelop-image-generator, aceptada por el usuario el 2026-12-08, Q-49; tras cerrar la ronda local 3): `image-generator/interfaz/index.html` (de `CFG-43`) pasa del tema claro (`#f6f4ef`, acento `#8a5a2b`) a un solo tema oscuro: madera 950 (`#1b130c`) de fondo, paneles 900, texto hueso, el oro `#b8862b` como único acento, cabecera noche con filete de oro y Cinzel en los títulos. Tokens y contrastes en `docs/proposals/wmf-imagenes/entrega-interfaz-2026-11-16.md` de GVIG (518b554). Entrega: `gvsd deliver P-ww0pzr --commit <sha>`. **S**
- **QA-553 · Turno de GPU de `grun` para Ollama y el generador de imágenes** (Petición gvsd `P-m02eeb` de `galivelop-runtime`, aceptada por el usuario el 2026-12-08, Q-46; tras cerrar la ronda local 3): hoy `backend/src/lib/ollamaQueue.ts` (cola de generación y de embeddings) no se coordina con gimg, gvoice ni los bancos. Hacer: (1) las dos colas toman el turno según `grun.lock/1` (`LC_ALL=C flock -E 75 -w <s> <estado>/gpu.lock <orden>` con `queueTimeoutMs`, matar al hijo al cancelar; o `grun hold gpu -- <orden>` si está instalado); (2) `image-generator/scripts/generar.sh`: `LIBERAR_OLLAMA=1` → `grun hold gpu --evict-ollama -- <orden>` (cuando `grun` esté en la Deck; no con una ronda en marcha); (3) sin `keep_alive` > 0 fuera del turno (`docs/protocol/ollama.md` del runtime). Entrega: commit del punto 1 en `main`, `gvsd deliver P-m02eeb --commit <sha>`. La prueba de imagen, voz y texto a la vez en la Deck la hace el usuario.
- **QA-554 · GVE T16: embeber el lore con tipo y etiquetas (`--texto-embebido`, R4)** (Petición gvsd `P-kx8mks` de galivelop-evaluator, aceptada por el usuario el 2026-12-24, Q-50; tras cerrar la ronda local 3, sobre `claude/gve-rag`): mando en `reindex-lore` y `RAG_TEXTO_EMBEBIDO`, `config.texto_embebido` e `indice_hash` que lo reflejan, tests y cuatro corridas en la Deck (`logs/gve/r4/`); por defecto no cambia nada. Detalle en la [ficha](../tasks/QA-554.md). Entrega: `gvsd deliver P-kx8mks --commit <sha>`.
- ~~**QA-557 · La promesa de Gorhorn ante su clan, en su ficha y en el canon**~~ (Petición gvsd `P-8x3z4q` de galivelop-social-manage, aceptada por el usuario el 2026-12-25, Q-55; **plazo 2026-12-30**): ✅ 2026-12-25: escrita en `personajes.md`, `loreChunks.ts`, `berigLore.ts` y `docs/canon-opencode/`, con la frase de la Q-56 («Ante lo que quedó de su clan…»). Entregada (`4b1a87cf`) y reindexada en la Deck (`tarkor` y `tarkor_juego`); sin jugar un turno con el narrador. Detalle en la [ficha](../tasks/QA-557.md).
- ~~**QA-556 · Partida grabada de Gorhorn y la jauría para el vídeo de Tarkor**~~ ✅ 2026-12-26 (tres vídeos en `logs/qa556/entrega/`; el enemigo con nombre que vuelve, opcional, no se intentó) (Petición gvsd `P-ra72w0` de galivelop-social-manage, aceptada por el usuario el 2026-12-25, Q-54; **plazo 2027-01-04**): tomas reales a 2560×1440 de la jauría, la tirada fallida y la pestaña «Títulos». Detalle en la [ficha](../tasks/QA-556.md).
- **QA-555 · Material de la historia de Ulkha y Gistera para redes** (Petición gvsd `P-1pc2qm` de galivelop-social-manage, aceptada por el usuario el 2026-12-25, Q-53; **plazo 2027-01-12**): respuestas literales, la instrucción de `QA-518`, captura y aspecto de Ulkha, en `logs/social-2027-01/ulkha/`. Detalle en la [ficha](../tasks/QA-555.md).
- ~~**QA-525 · P272: la réplica de un NPC recibe las frases del lore que casan con la pregunta**~~ ✅ 2026-11-21 (redefinida con el usuario: el registro de L4 mostró que a Ulkha le llegaba `loreParaReplica` recortado a 280 caracteres desde el principio, no un trozo de la búsqueda; `rag-eval` y `RAG_TAM_TROZO` quedan fuera). Ahora van primero las frases que casan con la pregunta, el relleno sale solo de las anteriores, y con una sola entrada nombrada el tope es el de dos (560): el prompt no pasa del máximo de antes. Test con el texto real de Maktor («Goirntes»). Pendiente: comprobarlo jugando en la Deck (Ulkha, «¿Qué pasó con los Maktor?») en la próxima ronda local.
- ~~**QA-526 · Casos fijos de `dialogo_npc` para lo `ignored`**~~ ✅ 2026-11-21: `backend/ia/dialogo-casos.jsonl` (Torgash y Tirag, «¿Quién manda en el Clan Serhu?», cada uno tal cual el registro y con «En Clan Serhu manda Ulkha Ketg» añadido) y `banco-calidad.py generar --semillas` + `comprobar` (sin juez). Deck, Ollama real, 5 semillas: tal cual 0/10 (la verdad obligatoria va solo a `narrar`, no a `generateNpcReply`: P251 en el diálogo es `not_retrieved`, no `ignored`); con la línea, Torgash 5/5 y Tirag 1/5 (esquiva). Salidas en `logs/ia/qa526/antes.jsonl`. Arreglo (Q-43 a Q-45, usuario): `verdadDeEscena` (muertos y quién manda, de `verdadObligatoria`) delante del lore de la réplica, y `replicaDe` (P496: la réplica anterior solo si la presenta ese NPC); Tirag puede esquivar, solo no inventa jefe. Después: Torgash 5/5 y Tirag 5/5 dicen «Ulkha Ketg» (`despues.jsonl`). P497 (Ulkha sin título ni género: «mi hermano», «el Kort'ikar»): `lineaDeMando` pone cargo y artículo («manda Ulkha Ketg, la Terk'ikar del Clan Serhu»); casos con `umbral` 0,8 y más frases vetadas: Torgash 4/5 (queda 1/5 «mi hermano»; sin el cargo, 1/5), Tirag 5/5. Queda: jugarlo en la Deck. Era: (mismo `/gw-opt-ai`; P251; P272 sale de aquí: lo arregla `QA-525`, usuario, 2026-11-21): Torgash «Soy yo, Kort'ikar» y «los cazadores de la Concordia son una plaga» con el lore correcto en el prompt. Hacer: los prompts de `logs/ia/2026-11-21.casos.jsonl` (16:49:38 y 16:56:57 UTC) como casos reproducibles con varias semillas (`banco-calidad.py`), en rojo antes de proponer ningún cambio del prompt.
- **QA-527 · Activar los controles de front de la v0.9.0 del flujo** (usuaria, 2026-11-24, al subir el flujo a 0.9.0): hoy `front.tokens` es `null` y `front.py` no hace nada. Falta: (1) tokens W3C DTCG del frontend (p. ej. `frontend/design/tokens.json`, con grupo `breakpoint`) y `front.tokens`/`front.dir`/`front.out`/`stylelintFiles`/`browsers` en `.claude/gw.json`, con `front.out` en `generated`; (2) `front.py check`, `generate` e `install --browsers chromium`; (3) config de Playwright con `gwConfig` (`baseURL` de Vite y `webServer`; comprobar que arranca desde la copia temporal sin `node_modules`); (4) specs con los ayudantes de layout y accesibilidad (axe: solo serious/critical bloquean); (5) `run fast` en el `pre-push` y `run full` en `check.sh`, baselines `@visual` con `run full --update-snapshots` en Linux y sello `front/snapshots.version`; (6) `screenshotSheet` ya activo (aviso a las 3 capturas sueltas). Guía: `docs/es/patterns.md` «Pruebas de front», `docs/es/config.md` (`front`) y `templates/front/README.md` del flujo. Se prueba en la nube y en la Deck.
- ~~**QA-530 · Lote de pendientes jugables en la nube: P484, P485, P483 y P472**~~ ✅ 2026-11-25: P472 (etiqueta Recolección) y P484 (el campo dice el motivo de la escena) arreglados y comprobados jugando con el simulado; P485 es diseño (energía, mantenido por la usuaria) y el panel ahora avisa del bloqueo, comprobado; P483 arreglado con test (el aviso dice el objetivo), pendiente solo de comprobarlo con Ollama real («Para la sesión local»). — (puerta de pruebas, paso 3, usuaria 2026-11-25): P484 texto libre con escena abierta que no se envía ni avisa; P485 en combate solo queda Defenderse y Defenderse cura; P483 «OBJETIVO CUMPLIDO» sin decir cuál; P472 la etiqueta «Explorar» de la tirada de Recolectar tras recargar. Cada uno: diagnóstico (¿diseño o fallo?), arreglo con test y comprobación jugando con el Ollama simulado.
- ~~**QA-531 · Lote de arreglos de la puerta en la nube: P266, P273 y P486**~~ (usuaria, Q-18, 2026-11-26) ✅ 2026-11-26: los tres arreglos con test en rojo sin el arreglo; P266 jugado con el simulado (la presentación de Gistera ya no nombra los Maktor). **Pendiente:** ver P266, P273 y P486 con Ollama real en la sesión local (Deck). Origen: P266 (la frase fija del guion nombra los Maktor sin que el jugador lo diga), P273 (el registro de IA no dice por qué se rechazó un intento), P486 (el narrador niega un golpe que la tarjeta da por conectado).
- ~~**QA-532 · Limpieza ligera del roadmap (paso 4 de «La línea»)**~~ (usuaria, Q-21…Q-25, 2026-11-26) ✅ 2026-11-26: `cobertura.py` reconoce las definiciones tachadas con texto y con emoji (test en rojo sin el arreglo); fantasmas y tareas en dos hitos a cero; tareas del Cronista de otro hito a «Fuera de fase»; propuestas aprobadas con hito; 0.1 y 0.2 «cerrados salvo Álvaro».
- **QA-533 · `escenario.sh preparar`: pasos `fuera:<lugar>` y `sin-guarnicion`** (propuesta aprobada, retro cierre 3.3, 2026-11-04): cierra P427 y deja ver P253 en pantalla sin SQL. **S**
- **QA-534 · Lo preparado a mano se devuelve «sin ver»** (propuesta aprobada, retro cierre 3.3): una línea en `rondas-de-pruebas.md`: no seguir jugando sobre un estado hecho por SQL. **S**
- **QA-535 · `marca-hallazgo.py --ver P<n>`** (propuesta aprobada, retro cierre 3.3): estado y tandas de un hallazgo, recortados, sin releer el plan (~300k de entrada por sesión). **S**
- **QA-536 · `arrancar-juego.sh` hace `prisma generate`** (propuesta aprobada, ronda P232, 2026-10-20): tras una migración nueva el cliente quedaba viejo y el primer turno daba «Error narrando el turno». **S**
- **QA-537 · Retro del PR de `claude/pruebas-local` (7)** (propuesta aprobada, retro 2026-10-20, detalle en `retro-2026-10-20-pruebas-local.md`): `arrancar-juego.sh` comprueba `IA_REGISTRO` absoluto, GPU y `rag-eval` con `IA_PERFIL`; `/opt-ai` en el flujo del PR; permiso de `escenario.sh`; gancho contra los borradores en commits; `bitacora.py` en el pre-push; mejoras de `opt-tokens`, `orchestrate-dealer` y `opt-ai`. La implementación la gestiona Álvaro. **M**
- **QA-538 · `/opt-ai`, primera medida en la Deck (9)** (propuesta aprobada, 2026-10-20, detalle en `docs/ia/opt-ai-registro.md`): menos intentos 2 de `narrar`; recortar la parte variable del prompt; `keep_alive` 1h en `resumen`; contexto del respaldo; escalera del RAG; registro y `medir.py`; `lengthGuidance` tras el bloque fijo; `keep_alive` de `clasificar` (experimento); desactivar la captura remota. **M**
- **QA-539 · `/opt-tokens` de la sesión de rondas (6)** (propuesta aprobada, 2026-10-20): tandas de juego de ~60 llamadas con traspaso por escenario; capturas más pequeñas; comprobar la GPU antes de una tanda de IA; `tools/qa/host.sh` y `sql.sh` para el sandbox Flatpak; lanzar Claude Code desde `World-Maker-Fantasy`; `medir.py` con desglose por subagente. **M**
- ~~**QA-540 · `/gw-opt-tokens` del PR de QA-532 (3)**~~ ✅ 2026-11-26 (propuesta aprobada por la usuaria): `permissions.deny` de `mcp__Claude_Docs` en `.claude/settings.json` (en la nube no se desconectan conectores; falta medir en la sesión siguiente que el arranque fijo baja de ~81k); `aviso-lectura.py` avisa también al leer `21-roadmap.md` (13 lecturas, 91k arrastrados), con test; nota en `.claude/gw/gw-opt-tokens.md` de que los avisos de `QA-349` no frenaron 13 lecturas de la bitácora y 8 del plan.
- **QA-541 · Tests de `tools/qa/tests` en rojo en la nube** (retro del PR de QA-532, aprobada 2026-11-26): `test_ci_local_mock…test_trap_mata_el_mock_que_lanza` y `test_ia_ronda…test_parar_mata_el_proceso_y_sus_hijos_y_para_el_juego` fallan con «ProcessLookupError not raised» también en `main`; hacerlos deterministas (esperar al hijo antes de comprobar que murió).
- **QA-542 · Umbral de `/gw-opt-ai` con un script** (misma retro): `tools/qa/opt-ai-pendiente.py` sale con 1 solo si «Sin analizar» de `pendiente-opt-ai.md` pasa el umbral; la fase 2 de `skills-wmf.md` lo nombra en vez de juzgarlo a ojo.
- **QA-543 · `siguiente-id.py` colgado en un subagente** (misma retro, `QA-290`): diagnosticar el cuelgue y poner `timeout` a cada consulta remota, con un test.
- **QA-550 · Barrido de leves de `narrador.ts`** (retro de la actualización a v0.10.0, aprobada 2026-11-29): los tres leves de `pendientes-leves.md` (respaldo de combate «Aún no se ha resuelto ningún intercambio» al huir u hablar, P435; `console.warn('[lint] campo-accion …')` en cada turno sin fallo; `JSON_LEAK_REGEX` sin casar `"hitoMotivo"`), con un test por cada uno.
- **QA-551 · Barrido de leves de `tools/roadmap/resolver-conflicto.py`** (retro de la actualización a v0.10.2, aprobada 2026-12-08): los tres leves de `pendientes-leves.md` (marcadores por texto exacto, sin `conflict-marker-size` y con el subrayado setext `=======` tomado por separador; dos parsers de marcadores con reglas distintas con `tools/qa/resolver_hallazgos.py`, a unificar; resolución manual tras `git merge origin/main`, valorar un driver `merge=roadmap` en `.gitattributes`), con un test por cada uno.
- **QA-552 · Camino a `main` por rama de versión** (usuaria, 2026-12-08): rama de trabajo → PR → rama de versión → PR → `main`, apuntado en `AGENTS.md` y `ramas-y-main.md`; decidido (Q-34…Q-37 «a»): `version/<hito>`, fase 1 en cada PR a la versión y las tres fases en el de `main`, el #109 sigue a `main`. Queda: que el flujo proteja también `version/*` (`protectedBranch` admite una sola rama; propuesta a `gw-harvest`) y, hasta entonces, seguirlo a mano.
- ~~**QA-506 · P479 como casos de `clasificar-eval`**~~ ✅ 2026-11-17 (las dos frases en `clasificar-casos.jsonl`, `origen` P479; verdes con las reglas deterministas tras el arreglo de P479; falta correr `clasificar-eval` con Ollama real) (mismo `/gw-opt-ai`): «Cuéntame qué pasó con los Maktor, Ulkha.» (imperativo con vocativo) y «Le digo a Torgash que quiero saber qué opina de él.» (forma indirecta) no se clasifican como diálogo. Hacer: añadirlos a `backend/ia/clasificar-casos.jsonl` con `origen` P479, en rojo antes del arreglo de P479 y en verde después.
- ~~**QA-507 · Primer bloque que cambia del prompt, en el registro**~~ ✅ 2026-11-17 (`buildNarrationPrompt` devuelve `bloques` con nombre; `iaRegistro.ts#prefijoBloque` escribe `app.prefijo_bloque`, también en el reintento sin recorte; queda leerlo en la próxima tanda para cerrar `QA-502`) (mismo `/gw-opt-ai`; sigue a `QA-502`): en combate se comparte ~80 % del prompt (13,6k de 17k caracteres) y no se sabe qué ocupa el resto. Hacer: `app.prefijo_bloque` en `iaRegistro.ts` con el nombre del primer bloque del prompt que difiere del anterior del mismo modelo. Con eso, `QA-502` se cierra (si son solo los datos del turno) o se reordena lo fijo que esté detrás.
- **QA-337 · Escenario con el Poste del Clan Serhu visitado** (retro del lote J, 2026-11-14): en la nube «Viajar» solo lista lo visitado y P184 no se puede comprobar; un escenario guardado (o un paso de `preparar`) con el Poste de cacería del Clan Serhu visitado, para leer el rumor de la muerte del Orco. Para la siguiente sesión de arreglos.
- ~~**QA-342 · Bitácora por debajo de 20k**~~ ✅ 2026-11-14 (`/gw-opt-tokens` de `QA-289`, aprobada): de 35,8k a 19,7k. Hecho: 11 filas de ramas cerradas y lo del 2026-11-11 a `traspaso-archivo.md`; `propuestas-aprobadas.md` y `pendientes-leves.md` nuevos, con enlace. Motivo: `traspaso.md` ocupa 35k (`logSize` 20k) y se leyó 8 veces (242k arrastrados); al archivo, las filas de ramas fusionadas o borradas sin nada pendiente, y a archivos propios las «Propuestas aprobadas» y los pendientes leves de PR ya fusionados, con un enlace.
- ~~**QA-343 · Conflictos de roadmap resueltos por script**~~ ✅ 2026-11-14 (mismo `/gw-opt-tokens`): `tools/roadmap/resolver-conflicto.py` (tests en `tools/qa/tests/test_resolver_conflicto.py`, línea en `ramas-y-main.md`) resuelve tachados y filas añadidas por cada lado. El conflicto real de este merge (la misma fila `0.3` de `21-roadmap.md` ampliada por los dos lados) no es seguro y queda a mano. Motivo: el conflicto de `21-roadmap.md` al traer `main` se resolvió con volcados a mano (~230k arrastrados); un script resuelve solo los trozos que difieren en tachados, `✅ fecha` o filas añadidas por cada lado y deja marcados los demás.
- ~~**QA-345 · El ledger de métricas se une solo al traer `main`**~~ ✅ 2026-11-14 (retro de `claude/narrador-tiempos`, aprobada): `.gitattributes` con `docs/metrics/ledger.jsonl merge=union`. Motivo: al traer `main` el ledger quedó en conflicto y el commit del merge falló; es de solo añadir.
- ~~**QA-346 · El lint es oxlint, en el mapa del agente**~~ ✅ 2026-11-14 (misma retro): fila «Lint» en `docs/mapa-agente.md`. Motivo: en la ronda 5 se lanzó `npx eslint`, que se instaló sin configuración y falló.
- ~~**QA-352 · `marca-hallazgo.py`: manda el último tramo del estado**~~ ✅ 2026-11-15 (cierre de las pruebas, aprobado por el usuario): si el último tramo (tras « · ») empieza por ✅, «no aplica» o «→ roadmap», el grupo sale solo de él; antes un «en parte» o unos «combates reabiertos» del historial dejaban como pendientes P128, P269, P328 y otros ya comprobados. Test en `test_marca_hallazgo.py`, rojo sin el arreglo.
- ~~**QA-349 · Aviso al leer enteros los registros con herramienta**~~ ✅ 2026-11-15 (`/gw-opt-tokens` de la ronda de la nube, aprobada): `tools/qa/aviso-lectura.py`, gancho PreToolUse de Bash y Read en `.claude/settings.json` que recuerda `plan.py`, `marca-hallazgo.py`, `recover.py --state` y `seccion.sh` (test en `tools/qa/tests/test_aviso_lectura.py`). Motivo: 1,7 M arrastrados de 13,2 M en las tandas 131-133.
- ~~**QA-350 · La matriz de pruebas, en los tests relacionados de la rama**~~ ✅ 2026-11-15 (retro de la ronda de la nube, aprobada): `matriz-pruebas.py --comprobar` en `relatedTests.fast` de `.claude/gw.json` para planes, registros de hallazgos, roadmaps y escenarios. Motivo: el CI de la rama estuvo en rojo de `7cc685e6` a `f75153a0` sin que el `pre-push` lo viera.
- ~~**QA-364 · Piezas de interfaz en hoja**~~ ✅ 2026-11-16 (`/gw-opt-tokens` de `UX-41`, aprobada): `hoja.sh --archivos` para `tarkor-final/` y los montajes, en el `LEEME.md` de `tarkor-final` y en `skills-wmf.md`.
- ~~**QA-365 · El LEEME de tarkor-final, por grep**~~ ✅ 2026-11-16 (ídem): nota al principio del `LEEME.md` para buscar la pieza en sus tablas sin leerlo entero (solo en la Deck: `tarkor-final/` no se sube; la regla que viaja está en `skills-wmf.md`).
- ~~**QA-366 · Aviso al leer el diff de un roadmap**~~ ✅ 2026-11-16 (ídem): `tools/qa/aviso-lectura.py` apunta a `roadmap.py show <id>` ante `git diff|show` de un `roadmap*.md` (salvo `--stat` y similares); test en `test_aviso_lectura.py`.
- ~~**QA-367 · hoja.sh para piezas de interfaz**~~ ✅ 2026-11-16 (retro de `UX-41`, aprobada): `hoja.sh` ahora admite piezas de interfaz: `--archivos` acepta `.webp` y cualquier imagen que ffprobe lea, cada imagen se escala sin deformar en una casilla de tamaño fijo (`ALTO=<px>` opcional) y `FONDO=<color>` compone el alfa sobre ese color; tests en `test_hoja_banco.py`.
- ~~**QA-368 · Comprobación de CSS sin uso**~~ ✅ 2026-11-16 (retro de `UX-41`, aprobada): `tools/qa/css-sin-uso.py` lista las clases de `frontend/src/**/*.css` que ningún `.ts`/`.tsx` nombra (sale 1 si hay; excepción `tooltip-portal-` por componerse en `TooltipAnchor.tsx`); test en `test_css_sin_uso.py`. Se quitaron `corner-bracket-gold`, `.plank-panel.is-active`, `animate-edge-flash-amber` y `animate-stamp-in-equip`.
- ~~**QA-370 · La entrada de una tarea, con su herramienta**~~ ✅ 2026-11-16 (sesión de arreglos de la ronda local 2, permiso del usuario): `tools/roadmap/ver.py <ID>…` imprime la viñeta de cada tarea de `docs/producto/roadmap*.md` con `archivo:línea` (test en `test_ver_roadmap.py`), y el aviso de `QA-366` apunta a ella. Motivo: `roadmap.py show` del flujo v0.7.0 busca filas de tabla en `roadmapFiles` (un roadmap por idioma) y falla en WMF, con varios roadmaps en listas. Pendiente del usuario: `testMap` en `.claude/gw.json` (vacío: `tests-for.py --diff` no corre nada); el modo automático no deja editarlo.
- **QA-362 · Barrido de leves de `tools/roadmap/resolver-conflicto.py`** (retro de la v0.7.0 del flujo, 2026-11-16, aprobada; al volver al roadmap, la usuaria elige qué leves entran): marcadores por texto exacto sin respetar `conflict-marker-size`; dos parsers de marcadores con reglas distintas (con `tools/qa/resolver_hallazgos.py`), a unificar; lanzarlo a mano tras `git merge origin/main` (valorar un driver `merge=roadmap` en `.gitattributes`). Detalle en `docs/records/pendientes-leves.md`.
- ~~**QA-363 · `Findings:` en el bloque final y suelo fijo medido**~~ ✅ 2026-11-16 (retro de la v0.7.0 del flujo, aprobada): una línea en «Mensajes de commit» de `AGENTS.md` (el `commit-msg` rechazaba un `Findings:` separado de `Siguiente:`) y el suelo de ~81k en `.claude/gw/gw-opt-tokens.md`, con la palanca de desconectar en claude.ai los conectores que no se usan.
- ~~**QA-511 · Retro de la v0.8.0 del flujo**~~ ✅ 2026-11-18 (aprobada): aviso de guía desfasada en `docs/arquitectura/reutilizables/01-generacion-imagenes-local.md`, «otra rama se lee por subagente» en `docs/runbooks/skills-wmf.md`, `cobertura.py --fila` en vez del diff de `21-roadmap.md` en `.claude/gw/gw-opt-tokens.md`, y la propuesta del merge con el árbol sucio para Galivelop-workflow en `docs/records/retro-2026-11-18-gw-update-0.8.md`.

RAG medible para el Galivelop Evaluator (GVE), que mide el RAG de lore desde su propio repo sin tocar este (usuaria, 2026-11-13; excepción a la regla de las pruebas). Rama `claude/gve-rag`. Orden: `QA-327`, `QA-328`, `QA-329`, `QA-330`, `QA-331`, `QA-336`. Las corridas reales (Ollama con `nomic-embed-text`) se hacen en la Deck: la nube solo tiene el Ollama simulado.
- ~~**QA-327 · Desempate fijo en `retrieveLore`**~~ ✅ 2026-11-13: `ORDER BY distance, title` tras el `DISTINCT ON (title)`; test `retrievalOrden.test.ts` (rojo sin el arreglo). **Pendiente en la Deck:** dos corridas de `rag-eval --json` con el mismo orden de títulos.
- ~~**QA-328 · `causa` obligatoria en los casos del RAG**~~ ✅ 2026-11-13 (T4 del GVE): los 12 semilla ya traían `"causa": null`; `validarCasos` (`ragEval.ts`) la exige con un valor de la lista, más `pregunta`, `esperados` e id único, y `rag-eval` sale con 2 si algo falla. Tests en `ragEval.test.ts`, también sobre el archivo del repo.
- ~~**QA-329 · `npm run rag-eval -- --json` con salida completa**~~ ✅ 2026-11-13 (T1 del GVE): un solo objeto JSON por stdout (`config`, `cases`, `summary`; forma en `docs/ia/opt-ai-registro.md`), el texto a stderr y los mismos códigos de salida. La configuración del RAG sale de `src/lib/ragConfig.ts`. Test de la lógica pura en `ragEval.test.ts`. Pendiente en la Deck: una corrida real (con digest de `nomic-embed-text`).
- ~~**QA-330 · Mandos del RAG sin tocar código**~~ ✅ 2026-11-13 (T2 del GVE): `RAG_TAM_TROZO`, `RAG_SOLAPE` (nuevo: repite frases del trozo anterior), `RAG_PREFIJO_CONSULTA`, `RAG_PREFIJO_DOCUMENTO` y `RAG_PLANTILLA`, o sus argumentos (`--tam-trozo`… y `--prefijos-nomic`), iguales en `reindex-lore` y `rag-eval` (`src/lib/ragConfig.ts`); por defecto, lo de siempre. `reindex-lore` guarda la configuración en `World.loreIndice` (migración `20261113120000_lore_indice`) y `rag-eval` sale con 2 si no casa (salvo `--ignorar-indice`), la saca en `config.index` y `index_matches`. Probado con el Ollama simulado con dos juegos de mandos. Pendiente en la Deck: dos corridas reales con mandos distintos.
- ~~**QA-331 · Generar casos del RAG**~~ ✅ 2026-11-13 (T3 del GVE): los 16 casos de `rag-casos.jsonl` llevan `lang` y `pair_id` y su pareja en inglés (escrita a mano, mismos esperados); `validarCasos` y `validarParejas` (`ragEval.ts`) exigen un caso es y uno en por pareja. `npm run rag-generar-casos` (`ragGenerar.ts`, con tests) pide al modelo local 2-3 preguntas es/en por fragmento de `loreChunks.ts`, descarta las que copian 4 palabras seguidas del fragmento o de su título y las repetidas, y escribe `ia/rag-casos-b.jsonl` (origen B), `ia/rag-casos-reserva.jsonl` (~15 %, al azar fijo por semilla), `ia/rag-casos-a-borradores.jsonl` (`--borradores-a N`, origen A, `debe_pasar: true`) y el manifiesto `ia/rag-casos-generacion.json` (modelo y digest, semilla, temperatura, prompt). `rag-eval --casos` acepta varios archivos separados por comas; por defecto suma `rag-casos-b.jsonl` si existe. Hecho en la Deck (2026-11-14): 418 B y 40 de reserva con `qwen3.5:4b`; de 12 borradores A, 10 parejas aceptadas (5 corregidas, 2 fuera) por Claude a criterio del usuario.
- ~~**QA-336 · Forma del JSON del GVE e `indice_hash`**~~ ✅ 2026-11-14 (T6 y prompt de traslado del GVE): `rag-eval --json` sale con claves en español (`config.modelo/digest/topK/trozo/solapamiento/prefijo_*/texto_embebido/forma_consulta`, `indice_hash`, `casos[].idioma/par/pregunta/esperados/devueltos{titulo,distancia}/puesto`, `resumen`); `par` es el id del gemelo en el otro idioma, recíproco. `reindex-lore` guarda en `World.loreIndice` el `indice_hash` (`hashDelIndice`, `ragConfig.ts`): sha256 del modelo y de los pares (título, texto embebido) ordenados, sin UUID. Tests en `ragEval.test.ts` y `ragConfig.test.ts`. Comprobado en la Deck (2026-11-14): dos reindexados dan el mismo hash.
- **QA-338 · Tanda 1 del GVE 0.2: seis JSON del RAG de lore (R10, R1, R2)** (usuaria, 2026-11-14; sigue a `QA-331` y `QA-336`). **La lanza la usuaria en la Deck**: ningún agente la corre ni cambia código para esto. 🚧 2026-11-14: **corrida** en la Deck (la lanzó Claude a petición del usuario, en un worktree de `d376ca7` con su propio `npm ci` y cliente de Prisma) y **entregada** al GVE en `docs/evidence/tarkor/2026-11-14-tanda1/` (sin commit allí, con README y el script). Trabajo: R10 recall@8 0,651 · MRR 0,379; R1 recall@4 0,474 · 0,336; R2 0,523 · 0,364 (base 0,511 · 0,356). `indice_hash` final `sha256:1926ab18…`. **Falta:** que la sesión del GVE haga `gve record` + `gve report` y lo commitee; entonces se tacha. Aviso: con el `node_modules` de otra rama, el cliente de Prisma no tiene `loreIndice` y `reindex-lore` vacía `LoreChunk` antes de fallar, dejando el hash de la base. Se entregan seis archivos en `logs/gve/tanda1/`, que se copian al GVE en `docs/evidence/tarkor/<fecha>-tanda1/`: `r10-trabajo.json`, `r10-reserva.json`, `r1-trabajo.json`, `r1-reserva.json`, `r2-trabajo.json`, `r2-reserva.json`.
  - **Condiciones:** todo en el commit `d376ca7`, el de la corrida base, para que solo cambie el mando (con otro commit, antes una corrida base nueva en ese commit); los mandos van como argumentos, no como variables `RAG_*` (esas las lee el servidor del juego); cada `rag-eval` lleva los mismos mandos que el `reindex-lore` anterior, o sale con 2.
  - **Órdenes:**

    ```bash
    git checkout d376ca7 && cd backend && mkdir -p ../logs/gve/tanda1
    R=ia/rag-casos-reserva.jsonl; O=../logs/gve/tanda1
    # R10: sin reindexar, con k 8 (da la curva k = 1…8)
    npm run rag-eval -- --json --k 8 > $O/r10-trabajo.json
    npm run rag-eval -- --json --k 8 --casos $R > $O/r10-reserva.json
    # R1: prefijos de nomic-embed-text
    npm run reindex-lore -- --prefijos-nomic
    npm run rag-eval -- --json --prefijos-nomic > $O/r1-trabajo.json
    npm run rag-eval -- --json --prefijos-nomic --casos $R > $O/r1-reserva.json
    # R2: solape de 100
    npm run reindex-lore -- --solape 100
    npm run rag-eval -- --json --solape 100 > $O/r2-trabajo.json
    npm run rag-eval -- --json --solape 100 --casos $R > $O/r2-reserva.json
    # Dejar el índice como en la base y comprobarlo
    npm run reindex-lore
    npm run rag-eval -- --json | grep -o '"indice_hash": *"[^"]*"' | head -1   # tiene que salir sha256:1926ab18…
    ```

  - **Se cierra** cuando los seis JSON están en el GVE y el `indice_hash` final ha vuelto al de la base (`sha256:1926ab18…`).
- ~~**QA-344 · Tanda del GVE 0.2: R10 (topK 10), R1 (prefijos) y R2 (solape 100) contra la base**~~ ✅ 2026-11-14: corrida en la Deck (la lanzó Claude a petición del usuario) en un worktree de `d376ca7` con el árbol limpio y su propio `npm ci`, con las órdenes de abajo (script `logs/gve/qa344.sh`); los seis JSON en `logs/gve/0.2/<id>/` (en la Deck, sin commit: `logs/` no se sube). Comprobado: R1 con `search_document: `/`search_query: `, R2 con solape 100 y trozo 400, R10 con 10 devueltos por caso. Trabajo (n 470) / reserva (n 40), recall@k · MRR: R10 (k 10) 0,681 · 0,382 / 0,700 · 0,379, hash `sha256:1926ab18…`; R1 (k 4) 0,474 · 0,336 / 0,475 · 0,331, hash `sha256:2261222e…`; R2 (k 4) 0,523 · 0,364 / 0,425 · 0,315, hash `sha256:f59dfc7e…`. `indice_hash` final, el de la base (`sha256:1926ab18…`). Queda: el GVE la registra. (usuaria, 2026-11-14; sigue a `QA-338`). El GVE compara tres mejoras del RAG de lore, cada una sola contra la corrida base (nomic-embed-text, trozo 400, sin solape, sin prefijos, topK 4). **La lanza la usuaria en la Deck** (Ollama real; en la nube el Ollama es simulado y no vale): ningún agente cambia código ni casos para esto. Entregables, seis JSON en `logs/gve/0.2/<id>/` (`<id>` = `R10`, `R1`, `R2`): `rag-eval-trabajo.json` y `rag-eval-reserva.json`.
  - **Condiciones:** las tres corridas en el mismo commit, el de la base (`d376ca7`), con el árbol limpio, y los mismos archivos de casos que la base; nada de ajustar casos ni código entre corridas. Los mandos van como argumentos (`--k`, `--prefijos-nomic`, `--solape`), no como `RAG_*`. Si un mando no se pudiera fijar sin tocar código, se para y se dice: sería una tarea de T2 (`QA-330`) sin cerrar. Con el `node_modules` de otra rama, `reindex-lore` vacía `LoreChunk` y falla (aviso de `QA-338`): `npm ci` en ese commit.
  - **Comprobar en los JSON:** R1, `config.prefijo_documento` = `"search_document: "` y `config.prefijo_consulta` = `"search_query: "`; R2, `config.solapamiento` = 100 (trozo 400); R10, 10 devueltos por caso (el GVE saca recall@k y MRR para k = 1…10 de esa corrida).
  - **Órdenes:**

    ```bash
    git checkout d376ca7 && git status --short   # árbol limpio
    cd backend && npm ci && R=ia/rag-casos-reserva.jsonl; O=../logs/gve/0.2
    mkdir -p $O/R10 $O/R1 $O/R2
    # R10: sin reindexar (índice de la base), topK 10
    npm run rag-eval -- --json --k 10 > $O/R10/rag-eval-trabajo.json
    npm run rag-eval -- --json --k 10 --casos $R > $O/R10/rag-eval-reserva.json
    # R1: prefijos de nomic-embed-text (documento y consulta), topK 4
    npm run reindex-lore -- --prefijos-nomic
    npm run rag-eval -- --json --prefijos-nomic > $O/R1/rag-eval-trabajo.json
    npm run rag-eval -- --json --prefijos-nomic --casos $R > $O/R1/rag-eval-reserva.json
    # R2: sin prefijos, solape 100 (trozo 400), topK 4
    npm run reindex-lore -- --solape 100
    npm run rag-eval -- --json --solape 100 > $O/R2/rag-eval-trabajo.json
    npm run rag-eval -- --json --solape 100 --casos $R > $O/R2/rag-eval-reserva.json
    # Volver a la base y comprobar el hash; si no coincide, se dice y no se sigue
    npm run reindex-lore
    npm run rag-eval -- --json | grep -o '"indice_hash": *"[^"]*"' | head -1
    # tiene que salir sha256:1926ab18fccc6afc191ce2e3704235b0b1192f50a2285a7d02f1b193ef6f375e
    ```

  - **Se devuelve:** el commit y si el árbol estaba limpio, las órdenes exactas que se corrieron y, por corrida, el `indice_hash` y el recall@4 y el MRR que imprime `rag-eval`.
  - **Se cierra** cuando los seis JSON están en `logs/gve/0.2/` y el `indice_hash` final es el de la base.
- ~~**QA-351 · Tanda del GVE 0.2b: R5 (búsqueda híbrida) y R7 (otro modelo) contra la base**~~ ✅ 2026-11-15 (usuario, pedido del GVE; sigue a `QA-344`). **Mandos hechos** con la regla de T2 (`QA-330`), sin cambiar nada con su valor por defecto: `--hibrida` / `RAG_BUSQUEDA=hibrida` (lista por vector + lista de texto completo sobre título + trozo, `spanish`, palabras con OR, fusionadas con RRF k 60 y el mismo topK; desempate por título; `distancia` es la del mejor trozo por vector) y `--modelo <nombre>` / `RAG_MODELO` (solo el lore; los hechos de partida siguen en `OLLAMA_MODEL_EMBEDDINGS`). `config.busqueda` (`vector`/`hibrida`), `config.fusion` (`rrf-60` o null), `config.modelo` y `config.digest` del modelo usado. Migración `20261115120000_lore_hibrida_modelo`: `LoreChunk.embedding` pasa a `vector` sin dimensión (no tiene índice vectorial que dependa de ella; `SessionFact` sigue en 768) y columna `busqueda tsvector` con índice GIN, que llena `reindex-lore` con cualquier mando (no entra en `indice_hash`); `rag-eval --hibrida` sale con 2 si el índice no la tiene. Tests: `ragConfig.test.ts`, `retrievalHibrida.test.ts`. **Corrida** en la Deck en `221b0e47` con el árbol limpio (script `logs/gve/qa351.sh`: `prisma migrate deploy`, base, R5 sin reindexar, `ollama pull bge-m3` y R7, y vuelta a la base), seis JSON en `logs/gve/0.2b/<id>/` (`base`, `R5`, `R7`; sin commit). Trabajo (n 470) / reserva (n 40), recall@4 · MRR: base 0,511 · 0,356 / 0,425 · 0,338, hash `sha256:1926ab18…`; R5 0,553 · 0,388 / 0,650 · 0,483, mismo hash; R7 0,815 · 0,665 / 0,875 · 0,662, hash `sha256:69d1ae90…`. `indice_hash` final, el de la base. Queda: el GVE la registra.
- ~~**QA-358 · GVE T9: `rag-eval --grabar-cache` y `--sin-red`**~~ ✅ 2026-11-15 (usuario, pedido del GVE; sigue a `QA-351`). Sin el mando nuevo no cambia nada del juego ni de `rag-eval`, salvo el campo nuevo `config.indice` (`vivo`) y `config.cache_hash` (null) del JSON. `--grabar-cache <ruta.jsonl>` escribe, tras la corrida con red, una caché con el índice (un vector por trozo, reconstruido de `loreChunks.ts` y comprobado contra el `indice_hash` de la base) y el vector de cada consulta usada; si el archivo existe y su cabecera casa, añade las consultas nuevas. `--sin-red <ruta.jsonl>` busca en memoria (distancia coseno como pgvector, desempate por la posición del título en la caché, que sigue el orden de la base) sin Ollama ni Postgres; falta de vector, `--hibrida` o mandos que no casan con la cabecera: sale con 2. Módulo `scripts/ragCache.ts`, tests `ragCache.test.ts`. Queda: grabar la caché en la Deck y correr el GVE con ella.
- ~~**QA-359 · GVE T10: banco de narración (`rag-eval --narrar [--semilla <n>]`)**~~ ✅ 2026-11-15. Tras recuperar cada caso, arma el prompt del narrador como el juego (`buildNarrationPrompt` con el lore recuperado y `weaklyGrounded`, sin hechos de escena, como `narratorWarmupPrompt`) y genera con `ollamaGenerate` (modelo del narrador, 300 tokens, temperatura 0, semilla 42 por defecto); el JSON añade `narracion` por caso (`lore` tal como entró en el prompt, `poco_anclado`, `texto`, `json_valido`, `modelo`, `digest`, `ms`) y `config.narrador`. Sin `--narrar`, nada cambia; con `--sin-red`, sale con 2. Código del juego: solo parámetros opcionales (`ollamaGenerate` `seed`; `retrieval.ts` `loreQueEntra`, y `MAX_LORE_CHARS` exportado). Tests `ragNarrar.test.ts`, `ollama.test.ts`. **Corrida** 2026-11-21 en la Deck sobre `60cc6b6c` con bge-m3 (tandas 1-6 y 19 de `logs/gve/cierre.sh`): `logs/gve/n5/narrar-trabajo.json`, `narrar-trabajo-2.json` (misma semilla: 0 textos distintos de 470) y `narrar-reserva.json`; poco_anclado con 0,75: 0 de 470 (distancia del 1.º devuelto: mediana 0,472, máx 0,609). La tanda 1 con nomic (`partes-nomic/`) no vale (D21). Queda: el GVE la registra (`gve narration`).
- ~~**QA-360 · GVE T11: mandos del narrador** (`--lore-trozo`, `--max-lore-chars <n>`, `--lore-al-final`, `--umbral-anclado <x>`)~~ ✅ 2026-11-15, solo con `--narrar` (sin él, salen con 2). N1: el bloque de lore lleva el trozo recuperado (reconstruido de `loreChunks.ts` y embebido en `rag-eval`, la recuperación no cambia); N2: otro tope de caracteres; N3: el bloque de lore justo antes de «ACCIÓN DEL JUGADOR:» con «Usa este lore si es pertinente.»; N4: otro umbral de `weaklyGrounded`. Sin mandos, el prompt es el de `QA-359` byte a byte. Código del juego: solo `isWeaklyGrounded(chunks, umbral?)` y `formatLoreForPrompt(chunks, maxChars?)`/`loreQueEntra`, con el valor de siempre por defecto. `config.narrador`: `lore_trozo` y `lore_al_final` true o null, `umbral_anclado` el valor o null, `max_lore_chars` el tope efectivo. Tests en `ragNarrar.test.ts`. **Corridas** 2026-11-21 en la Deck sobre `60cc6b6c` con bge-m3 en `logs/gve/n1-n4/` (base = T10 trabajo, n1, n2, n3, n4, n1-reserva, n3-reserva). N4 con `--umbral-anclado 0.53` en vez de 0,6 (Álvaro, «haz todo seguido», sin valor del GVE): con bge-m3, 0,6 marcaría 1 caso y 0,53 marca 64 de 470. Queda: el GVE las registra (`gve narration --base`) y confirma el umbral de N4.
- ~~**QA-361 · GVE T12: `bge-m3` por defecto (R7)**~~ ✅ 2026-11-21, pedido del GVE (D21: antes de las corridas de T10/T11; Álvaro lo aprueba). Código en `60cc6b6c` (`ragConfig.ts`: el lore usa `RAG_MODELO` o `bge-m3`; los hechos siguen con nomic). Corrida en la Deck, árbol limpio (`logs/gve/cierre.sh`): reindex sin mandos y `rag-eval` en `logs/gve/0.3-r7/`: trabajo recall@4 0,815 · MRR 0,665, reserva 0,875 · 0,662, `indice_hash` `sha256:69d1ae90…` (las de R7). Caché M5 nueva `logs/gve/cache/bge-m3.jsonl` (10002059 bytes, sha256 `0f90a461…`), con red/sin red en `logs/gve/m5-bge-m3/`: paridad 0 diferencias en 510 casos. El índice del juego queda con bge-m3. Queda: el GVE la registra (`gve base set`, `gve record --cache`, `gve parity`).
- **QA-544 · GVE T13: umbral de «poco anclado» a 0,53 con bge-m3 (N4)** (apuntada 2026-11-27, pedido del GVE; decisión de Álvaro Q-2 del 2026-11-21 en el GVE). Con bge-m3, 0,75 marca 0 de 470 casos como `poco_anclado` (mediana de la distancia del primer devuelto 0,472, máximo 0,609); 0,53 marca 64 sin cambiar la cobertura de entidades. Es un ajuste de escala, no una mejora de la narración.
  - `RELEVANCE_THRESHOLD` de `backend/src/services/retrieval.ts` pasa de 0.75 a 0.53, con el motivo en un comentario (escala de distancia de bge-m3, GVE T13). Se ajustan los tests que fijen 0,75; el valor por defecto de `--umbral-anclado` en `rag-eval` y los comentarios que repiten 0,75 siguen a la constante.
  - **Comprobación** (Deck, solo trabajo): `rag-eval --narrar` sin mandos sobre el commit nuevo da los mismos `poco_anclado` (64 de 470) y el mismo prompt por caso que `logs/gve/n1-n4/n4.json` (worktree `claude/gve-rag`). Si cambia algo más que `config.narrador.umbral_anclado`, se dice y no se sigue.
  - **Se devuelve al GVE:** commit, órdenes exactas, cuántos casos salen `poco_anclado` y ruta del JSON.
- **QA-545 · GVE T14: forma de la consulta del RAG, `--sin-region` y `--partir` (R9)** (apuntada 2026-11-27, pedido del GVE, Q-46 «a» y Q-47 «a» del GVE). Dos mandos en `rag-eval` con la regla de `QA-330` (argumento y variable `RAG_*`; por defecto no cambia nada). Solo cambia el texto de la consulta, ni el índice ni el filtro de región. Cada forma se mide sola contra la base (bge-m3, trozo 400, sin solape ni prefijos, topK 4, solo vector, consulta `{pregunta} [— {region}]`), en la Deck (cambia lo que se embebe: la caché M5 no sirve).
  - `--sin-region`: la consulta es la pregunta, sin « — región»; el filtro del continente contrario sigue igual. `config.forma_consulta` = `"{pregunta}"`.
  - `--partir`: parte la pregunta con esta expresión (banderas `iu`; sin modelo ni otro retoque; descarta trozos vacíos tras quitar espacios):

    ```
    (?<=\?)\s+|,?\s+(?:y|and)\s+(?=¿?(?:(?:a|con|de|en|por|para)\s+)?(?:qué|quién|quiénes|cómo|dónde|adónde|cuándo|cuál|cuáles|cuánto|cuánta|cuántos|cuántas|what|who|whom|whose|how|where|when|why|which)(?![\p{L}\p{N}_]))
    ```

    Con una parte, consulta y resultado exactamente los de la base. Con dos o más: cada parte lleva el mismo sufijo de región, se buscan sus 4 mejores y se fusionan con RRF k 60 en 4 trozos sin repetir (desempate: menor distancia entre las partes y luego el de `QA-327`; `distancia` es esa menor). `config.forma_consulta` = `"partida: {pregunta} [— {region}]"`, `config.fusion` = `"rrf-60"`, y cada caso lleva `consultas` (los textos embebidos).
  - **Tests:** «Le pregunto a Ulkha Ketg quién manda en el Clan Serhu y qué le pasó al Clan Maktor» da dos partes; «¿quién es Hagar Kiugh y qué tiene que ver con Gorhorn?», dos; «Si quiero armadura pesada y comida, ¿qué me recomiendan buscar aquí?», una; y la fusión con un empate.
  - **Corridas** (árbol limpio, lotes de trabajo y de reserva `--casos ia/rag-casos-reserva.jsonl`, JSON en `logs/gve/0.5-r9/<id>/rag-eval-{trabajo,reserva}.json`): `base` (`--json`, sin reindexar; tiene que dar trabajo recall@4 0,815 · MRR 0,665, reserva 0,875 e `indice_hash` `sha256:69d1ae900c649416c1b583a0e4847384e10a0ac8c671bd153add717b0ef33a10`; si no, se dice y no se sigue), `sin-region` y `partir` (se parten 51 casos de trabajo y 4 de reserva; si salen otros, se dice). Mismos casos y sin ajustar nada entre corridas.
  - **Se devuelve al GVE:** commit, órdenes exactas y, por corrida, `indice_hash`, recall@4 y MRR.

Licencias del proyecto (usuaria, 2026-11-05):
- ~~**QA-297 · Licencias: MIT para el código y CC BY-NC-SA 4.0 para el contenido**~~ ✅ 2026-11-05: `LICENSE` con el MIT del Image Generator y `LICENSE-CONTENIDO` (lore, arte, mapas y voces, sin uso comercial); `"license": "MIT"` en los `package.json` y la sección «Licencias» en `docs/README.md`. Lo de terceros conserva su licencia.

## 15. Lo que piden el Cronista, la zona y el Reino (`INT`)

Revisión cruzada (2026-10-01) con [roadmap-cronista.md](roadmap-cronista.md),
[roadmap-front-zona.md](roadmap-front-zona.md) y [roadmap-front-reino.md](roadmap-front-reino.md):
lo que esos documentos necesitan del diseño general y que este roadmap no tenía. Los cambios ya
están incorporados en sus secciones (`CFG-34`…`37`, `PAN-4`, `PAN-6`, `PAN-9b`, `PAN-11`,
`PAN-12`, `HUD-6`, `HUD-12`, `HUD-13`, `NAR-9`…`NAR-11`); aquí van las piezas transversales.

### 15.1 Lenguaje visual del mundo vivo
- ~~**INT-1 · Familias de sucesos con identidad propia**~~ ✅ 2026-10-05 (`FAMILIA_ESTILO` en `lib/leyendas.ts`; icono emoji como el de las noticias de UX-38 mientras `BAS-2` no tenga los de familia): un icono SVG (`BAS-2`) y un color de token por
  familia del Cronista — clima (`accent2`), natural (`moss`), vida y muerte (`wood-200` / `danger`
  para muertes), diplomacia (`quest`), facción (paleta por raza), economía (`cost`), Reino
  (`accent`), jugador (`accent`), lore (`wood-300`). Se usan igual en notificaciones, Leyendas,
  rumores y fichas. **S**
- ~~**INT-2 · Importancia visible**~~ ✅ 2026-10-05 (nivel NORMAL/DESTACADO/GRAVE desde el backend, borde y sello con `animate-stamp-in` en Leyendas): 1-4 sin marca, 5-7 con borde, 8-10 con sello de lacre y entrada
  con `stamp-in`; la importancia nunca se muestra como número al jugador. **S**
- ~~**INT-3 · Causas enlazadas**~~ ✅ 2026-10-05 (en Leyendas, botones «Por qué pasó» que llevan a la causa; en las fichas, la causa se nombra): en Leyendas y en las fichas, "por qué pasó" como cadena de sucesos
  clicables (Día 14 → Día 15 → …), estilo línea de tiempo; activable con `CFG-36`. **M**
- ~~**INT-4 · Lo desconocido se ve como desconocido**~~ ✅ 2026-10-05 (comprobado: Leyendas, fichas «En tu partida», «El mundo» y avisos solo reciben lo que está en `Conocimiento`; un rumor sale sin detalles; el Libro entero solo en `/admin/partida/:id/libro`, D-5; lo que recibe el narrador como sabido es de la Fase 6 del Cronista): un suceso del que solo se sabe una parte
  aparece como rumor ("se dice…"), y lo que el personaje no sabe **no existe en ninguna pantalla**
  (coherente con `UX-30`). **S**

### 15.2 Personas que recuerdan
- **INT-5 · Etiquetas como insignias**: mismo componente en la cabecera (`HUD-13`), en la ficha del
  personaje (`PAN-4`) y en la tarjeta de un NPC que reacciona a ellas ("Te reconoce: Verdugo de
  Torgash"). **S**
- **INT-6 · Recuerdo de un NPC**: en su ficha y en el modo dinámico, una línea "Recuerda: le
  perdonaste la vida (Día 9)". En el mapa de zona, anillo de *némesis* para un NPC con recuerdo muy
  negativo (ver `ZON-16`). **S**
- **INT-7 · Compañero que se va**: aviso tres días antes en Compañeros y en el registro; el abandono
  es una capa de *Decisión* (`UX-9`) con su despedida, nunca un borrado silencioso. **S**

### 15.3 Consecuencias en el mapa de zona
- **INT-8 · Fichas que vienen de una consecuencia** (Cronista § 7.2: un NPC perdonado que vuelve, un
  vengador): pictograma normal más un pequeño sello "te conoce"; al pasar el ratón, la tarjeta
  flotante (`ZON-40`) dice de qué suceso viene. **S**
- ~~**INT-9 · Rumor con lugar**~~ ✅ 2026-10-05 (`useRumoresDelMapa` y `rumoresConLugar`: pergamino 📜 en la región del mapa de Berig con rumores sin confirmar sin leer; pulsar la región enseña sus rumores en su tarjeta y los da por leídos; lo leído, en `localStorage` por partida): si un rumor menciona una zona conocida, el mapa de Berig marca la
  región con un icono de pergamino hasta que se lee. **S**

### 15.4 Reino y Cronista
- **INT-10 · Un solo informe diario** (`NAR-11`) que junta el informe del Reino (`REI-100`) y la
  crónica del día; los sucesos del Reino viven también en Leyendas, filtro "Reino". **S**
- **INT-11 · Facciones nuevas en Diplomacia** (`REI-70`): una facción escindida o fundada aparece con
  su paleta por raza, la marca "nueva" y el suceso que la creó. **S**

### 15.5 Epílogo
- **INT-12 · Epílogo de la partida** (`UX-18` + Cronista `CR-28`): pantalla de pergamino con el
  texto del Cronista, por secciones (el personaje, sus compañeros, cada facción, cada lugar), con
  la línea de tiempo de los sucesos de importancia ≥ 8 y botón *Exportar como relato*. **M**

---

## 16. Orden recomendado

> El hito en que entra cada bloque lo fija el [mapa de roadmaps](21-roadmap.md#qué-entra-en-cada-hito);
> esta tabla solo ordena prioridades dentro del front. Las piezas `INT` entran con la fase del
> Cronista que las genera (Fases 4-5 en `0.2`/`0.3`, epílogo en `0.4`).

| Orden | Bloque | Motivo |
|---|---|---|
| 1 | **DAD-1…6** (arreglos de tiradas) + **H17/CFG-33** (ocultar herramientas de admin) | Errores visibles hoy; encajan en el hito `0.1`. |
| 2 | **CFG-1…6, 7-9, 13-14, 20, 26, 28** + **BAS-1** | Lo pedido por Álvaro y las fuentes rotas. |
| 3 | **BAS-3, BAS-5, BAS-7, BAS-8, MOD-1…3** | Foco/mando, `GameView` troceado, salidas y componentes base: desbloquean casi todo. |
| 4 | **DAD-7…12** (`DiceTray`) | El momento que más se repite en una partida. |
| 5 | **HUD-1…6, CMB-1…4, NAR-1…5** | El dinamismo que más se nota jugando. |
| 6 | **MOD-10…34** (por grupos) y **PAN-1…14** | Pulido modal a modal y panel a panel. |
| 7 | **BAS-2, BAS-4, BAS-6, PRE-1…6** | Identidad (iconos, tokens) y pantallas previas. |
| 8 | **ATM** y resto de **CFG** | Atmósfera y opciones avanzadas. |
| 9 | **SON** + **CFG-25** | Sonido, cuando se decida su alcance. |
| — | **CFG-7/8 nativos** | Al montar el envoltorio Tauri. |

## 17. Decisiones pendientes 🧭

1. Resolución real solo con Tauri, o adelantar el envoltorio. (CFG-7)
2. Fuente de cuerpo y de narración. (BAS-1)
3. Iconos propios o set libre. (BAS-2)
4. Hook propio + View Transitions, o añadir `motion`. (BAS-7)
5. Mostrar probabilidad de éxito antes de actuar, y en qué dificultades. (DAD-13)
6. Dados cosméticos. (DAD-15)
7. Confirmación "mantener pulsado" para lo irreversible. (MOD-4)
8. Emblema/color del reino guardado al fundarlo. (MOD-27)
9. Plano visual del asentamiento. (PAN-7)
10. Colores por región contra canon. (ATM-2)
11. Animar el cielo de cristal pese a la decisión original. (ATM-3)
12. Cursor temático. (ATM-5)
13. Alcance y origen del sonido. (SON)
14. Dónde viven las Leyendas: pestaña propia del riel "El mundo" o dentro del Diario. (PAN-9b)
