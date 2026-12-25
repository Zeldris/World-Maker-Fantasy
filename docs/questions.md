# Questions

Questions for the user, one entry each; `python3 .claude/gw/scripts/questions.py` reads and rewrites this
file (format: header of scripts/questions.py). Answer by number: `questions.py answer "5. a, 6. ok"`.

## Q-1
- Refs: QA-514
- Status: answered
- Asked: 2026-11-20
- Question: QA-514: el recalentado no baja el prefill (24-26 s) y 4 de 5 acertaron la caché, así que dialogo_npc quizá ya no desaloja con Ollama 0.34.2. ¿Qué hago? a) tanda A/B sin recalentado (recomendado) b) recalentar con el último prompt del narrar entero c) quitar el recalentado sin medir
- Recommendation: a) tanda A/B: 8 turnos de texto libre en t13b2-ketg con el recalentado apagado; si el narrar tras dialogo_npc ya sale con ~13,5k comunes y 10-12 s, Ollama 0.34.2 no desaloja y se quita el recalentado (hoy recorta la caché)
- Answer: a
- Answered: 2026-11-20

## Q-2
- Refs: QA-514
- Status: answered
- Asked: 2026-11-20
- Question: Si la A/B confirma que no hay desalojo, ¿quito el recalentado y cierro QA-514, y sigo con QA-518?
- Recommendation: a) sí, cerrar QA-514 sin recalentado si la A/B lo confirma; recalentar el narrar entero solo si la A/B muestra desalojo
- Answer: ok
- Answered: 2026-11-20

## Q-3
- Refs:
- Status: answered
- Asked: 2026-11-22
- Question: gw-update 0.8.1→0.8.2: ¿aplico apply.py --update (scripts, skills, ganchos y agentes del flujo)?
- Recommendation: sí: 111 archivos del flujo sin cambios locales, más gw.json a 0.8.2 y alta de .claude/agents/gw-reviewer.md
- Answer: ok
- Answered: 2026-11-22

## Q-4
- Refs:
- Status: answered
- Asked: 2026-11-22
- Question: ¿Añado a REVIEW.md la regla nueva: el código que lee lo que escribe un agente o una persona lleva un test con una muestra real?
- Recommendation: sí: añadirla a REVIEW.md tal cual y subir su marca a v0.8.2
- Answer: ok
- Answered: 2026-11-22

## Q-5
- Refs:
- Status: answered
- Asked: 2026-11-22
- Question: ¿Añado a AGENTS.md la regla de la plantilla de no hacer commits solo para el ledger de métricas?
- Recommendation: sí: añadir a AGENTS.md (Relevos) que no se hace un commit solo para el ledger de métricas; lo lleva el pre-commit del siguiente commit de trabajo
- Answer: ok
- Answered: 2026-11-22

## Q-6
- Refs:
- Status: answered
- Asked: 2026-11-24
- Question: Hay v0.9.0 del flujo (proyecto en 0.8.2, sin PR todavía). ¿Aplico apply.py --update (17 nuevos, 113 actualizados, hook PreToolUse nuevo en .claude/settings.json, propuestas AGENTS.md/CLAUDE.md.gw-new)?
- Recommendation: ok: aplicar --update ahora en esta misma rama; el PR llevará 0.8.1 → 0.9.0 de una vez
- Answer: ok
- Answered: 2026-11-24

## Q-7
- Refs:
- Status: answered
- Asked: 2026-11-24
- Question: schemaVersion 1 → 2 en .claude/gw.json: ¿migrar language y visibleLanguages al bloque languages?
- Recommendation: ok: migrar language/visibleLanguages al bloque languages (docs.primary es, ui vacío; code en)
- Answer: ok
- Answered: 2026-11-24

## Q-8
- Refs:
- Status: answered
- Asked: 2026-11-24
- Question: REVIEW.md/GLOSSARY.md: ¿solo subir la marca a v0.9.0?
- Recommendation: ok: REVIEW.md solo cambia la línea marca a v0.9.0 (nuestra regla de idiomas visibles no existe y ui está vacío); GLOSSARY.md, solo la marca
- Answer: ok
- Answered: 2026-11-24

## Q-9
- Refs:
- Status: answered
- Asked: 2026-11-24
- Question: ¿Instalar la skill nueva gw-seo?
- Recommendation: ok: crear gw-seo en .claude/skills y .agents/skills (es del flujo; WMF no tiene web pública, no estorba); alternativa: no, y se excluye
- Answer: ok
- Answered: 2026-11-24

## Q-10
- Refs:
- Status: answered
- Asked: 2026-11-24
- Question: workflowClone → ../galivelop-workflow
- Recommendation: ok
- Answer: ok
- Answered: 2026-11-24

## Q-11
- Refs:
- Status: answered
- Asked: 2026-11-24
- Question: Quitar los 8 worktrees ya fusionados
- Recommendation: ok
- Answer: ok
- Answered: 2026-11-24

## Q-12
- Refs: retro-2026-11-24-gw-update-0.9
- Status: answered
- Asked: 2026-11-24
- Question: Retro del gw-update 0.9.0: ¿P1 (nota en gw-scout-updates.md: skills-con-tests.py antes del primer push), P2 (desconectar conectores sin uso), G1 y G2 (propuestas al flujo)?
- Recommendation: aplicar P1; P2 la haces tú; G1 y G2 al flujo
- Answer: ok
- Answered: 2026-11-24

## Q-13
- Refs: QA-528
- Status: answered
- Asked: 2026-11-24
- Question: ¿Fusionar claude/imagenes-por-fases en main (IMG-34…58)?
- Recommendation: sí, en su propia sesión, por merge
- Answer: ok (en su propia sesión, por merge)
- Answered: 2026-11-24

## Q-14
- Refs: QA-528
- Status: answered
- Asked: 2026-11-24
- Question: ¿Está listo galivelop-voice-generator para levantar la pausa de VOZ en 0.3?
- Recommendation: confirmarlo antes de empezar 0.3; si no está, VOZ-1…3 pasan a 0.4
- Answer: ok (confirmarlo antes de empezar 0.3; si no está, VOZ-1…3 pasan a 0.4)
- Answered: 2026-11-24

## Q-15
- Refs: QA-528
- Status: answered
- Asked: 2026-11-24
- Question: ¿Vale el reparto de los generadores por hito?
- Recommendation: sí
- Answer: ok
- Answered: 2026-11-24

## Q-16
- Refs: QA-528
- Status: answered
- Asked: 2026-11-24
- Question: ¿Pasar el veredicto de los pilotos de IMG-6 al roadmap de imágenes?
- Recommendation: sí, cuando dé el veredicto
- Answer: ok (cuando dé el veredicto)
- Answered: 2026-11-24

## Q-17
- Refs: QA-528
- Status: answered
- Asked: 2026-11-24
- Question: ¿Se confirman las 32 filas «no se juega» de matriz-pruebas (IMG y MAP cerradas)?
- Recommendation: sí
- Answer: ok
- Answered: 2026-11-24

## Q-18
- Refs:
- Status: answered
- Asked: 2026-11-26
- Question: Siguiente lote de la puerta (paso 3): a) arreglos de código en la nube P266+P273+P486; b) tanda de juego P131 (huir en combate) y P429 (Interactuar sobre el recinto); c) los dos
- Recommendation: a) lote de arreglos en la nube: P266 (frase fija del guion), P273 (el registro de IA dice por qué rechaza), P486 (narración contra la tarjeta de defensa); con test en rojo y jugado con el simulado
- Answer: a
- Answered: 2026-11-26

## Q-19
- Refs:
- Status: answered
- Asked: 2026-11-26
- Question: P311 (Interactuar no ofrece regalar): ¿se cierra por no haber regalo, o se abre un camino para regalar?
- Recommendation: cerrar P311: no hay camino de regalo en Interactuar y lo que queda es voz del narrador (Ollama real, ya en «Para la sesión local»)
- Answer: ok (cerrar P311)
- Answered: 2026-11-26

## Q-20
- Refs:
- Status: answered
- Asked: 2026-11-26
- Question: Lo que queda de la puerta depende casi todo de Ollama real o de arte: ¿tras este lote pasamos al paso 4 (limpieza del roadmap)?
- Recommendation: después del lote, pasar al paso 4 (limpieza del roadmap) y dejar a la Deck lo que solo sale con Ollama real o arte
- Answer: ok (paso 4 tras el lote)
- Answered: 2026-11-26

## Q-21
- Refs: QA-532
- Status: answered
- Asked: 2026-11-26
- Question: Tareas del Cronista del 0.3 o posteriores metidas en fases del 0.2 (CR-50…52, 57, 60, 64, 69…72): a) moverlas a una sección «Fuera de fase» de su hito en roadmap-cronista.md; b) tolerarlas con una lista de excepciones en cobertura.py
- Recommendation: a) sección «Fuera de fase» por hito en roadmap-cronista.md y mover allí esas líneas
- Answer: a
- Answered: 2026-11-26

## Q-22
- Refs: QA-532
- Status: answered
- Asked: 2026-11-26
- Question: Las 8 propuestas aprobadas de tipo QA (filas 1-3, 6 y 10-13 de propuestas-aprobadas.md): a) al hito 0.7, cada una con su id QA-n; b) dejarlas sin hito hasta cerrar las pruebas
- Recommendation: a) una fila «QA de las pruebas» en el hito 0.7, un QA-n por propuesta
- Answer: a
- Answered: 2026-11-26

## Q-23
- Refs: QA-532
- Status: answered
- Asked: 2026-11-26
- Question: CFG-20 («dónde se muestran» las tiradas) está a medias: ¿se queda 🚧 en el 0.2, con lo que falta apuntado?
- Recommendation: sí: CFG-20 queda 🚧 en el 0.2 con lo que falta apuntado
- Answer: sí
- Answered: 2026-11-26

## Q-24
- Refs: QA-532
- Status: answered
- Asked: 2026-11-26
- Question: ¿Pasan a «Preguntas abiertas para Álvaro» el objetivo de turno de la Fase F del 0.1 y CR-49c?
- Recommendation: sí
- Answer: sí
- Answered: 2026-11-26

## Q-25
- Refs: QA-532
- Status: answered
- Asked: 2026-11-26
- Question: ¿Se marcan el 0.1 y el 0.2 como «cerrados salvo Álvaro», con la lista de lo que espera (Fase E de súbditos, objetivo de turno, ZON-1/UX-14, CR-49c, etiquetas v0.1.0/v0.2.0; la Fase G del 0.1 pasa al 0.7; CR-8 falta correrlo con --aplicar en la base real)?
- Recommendation: sí
- Answer: sí
- Answered: 2026-11-26

## Q-26
- Refs: QA-532
- Status: answered
- Asked: 2026-11-26
- Question: La matriz tiene 21 filas nuevas (CFG-9 y 20 de ZON: 2, 3, 4, 6, 16, 18, 30…34, 36, 38, 40, 41, 45, 50, 51, 53, 58) como «no se juega, sin ronda registrada; para la fase única del 0.7»: a) se quedan así; b) pasan a «sin jugar» y entran en la puerta de pruebas
- Recommendation: a) se quedan en «no se juega», como las 32 de Q-17; el 0.7 tiene su fase de pruebas
- Answer: a
- Answered: 2026-11-26

## Q-27
- Refs:
- Status: answered
- Asked: 2026-12-08
- Question: gw-update 0.10.2: ¿aplico apply.py --update (114 archivos del flujo, changelog.py y gvsd.py nuevos, version a 0.10.2 en .claude/gw.json, una entrada nueva del gancho review-before-main en .claude/settings.json y los ganchos de .githooks/)? a) sí; b) no
- Recommendation: a: sí, aplicarlo
- Answer: a
- Answered: 2026-12-08

## Q-28
- Refs:
- Status: answered
- Asked: 2026-12-08
- Question: gw-update 0.10.2: tras el --update, ¿quito de .claude/settings.json la entrada vieja de review-before-main.sh (matcher ^mcp__github__…|^Bash$)? La nueva (^mcp__.*github.*__|^Bash$) ya la cubre; si se quedan las dos, el gancho corre dos veces en cada Bash. a) quitarla; b) dejar las dos
- Recommendation: a: sí, quitar la entrada vieja
- Answer: a
- Answered: 2026-12-08

## Q-29
- Refs:
- Status: answered
- Asked: 2026-12-08
- Question: gw-update 0.10.2: en AGENTS.md la plantilla cambia la línea de branchCheck por {{branchCheck}} con la explicación de related/full. El texto del proyecto («solo los tests relacionados») ya cuadra con branchCheck: related en .claude/gw.json. a) mantener el del proyecto y subir solo la marca (también en CLAUDE.md, REVIEW.md, GLOSSARY.md y las tres notas); b) tomar el de la plantilla
- Recommendation: a: mantener el texto del proyecto y subir solo la marca
- Answer: a
- Answered: 2026-12-08

## Q-30
- Refs:
- Status: answered
- Asked: 2026-12-08
- Question: gw-update 0.10.2: el PR #109 (0.10.0 → 0.10.1) sigue abierto y main no se ha movido. a) seguir en claude/gw-update-0.10.1 y en el mismo PR; b) rama y PR nuevos
- Recommendation: a: seguir en esta rama y en el PR #109, que pasa a ser 0.10.0 → 0.10.2
- Answer: a
- Answered: 2026-12-08

## Q-31
- Refs:
- Status: answered
- Asked: 2026-12-08
- Question: Retro 0.10.2, P1: AGENTS.md en 183 líneas. a) seguir aplazada a su propia rama; b) hacerla ahora
- Recommendation: a: aplazar a su rama
- Answer: a
- Answered: 2026-12-08

## Q-32
- Refs:
- Status: answered
- Asked: 2026-12-08
- Question: Retro 0.10.2, P2: QA-551, barrido de los 3 leves de tools/roadmap/resolver-conflicto.py para cuando se vuelva al roadmap. a) aprobar; b) rechazar
- Recommendation: a: aprobar QA-551
- Answer: a
- Answered: 2026-12-08

## Q-33
- Refs:
- Status: answered
- Asked: 2026-12-08
- Question: Retro 0.10.2, G1-G3 para el flujo (ledger y Stop de la nube, aviso de otro repo en gw-update, before-stop.py sin ver el ci-status --wait). a) aprobar las tres para gw-harvest; b) elegir
- Recommendation: a: aprobar G1-G3 para gw-harvest
- Answer: a
- Answered: 2026-12-08

## Q-34
- Refs: QA-552
- Status: answered
- Asked: 2026-12-08
- Question: Nombre de la rama de versión: a) `version/<hito>` (ahora `version/0.3`), una por hito; b) `develop` fija para todo; c) otro
- Recommendation: a
- Answer: a
- Answered: 2026-12-08

## Q-35
- Refs: QA-552
- Status: answered
- Asked: 2026-12-08
- Question: Revisión: a) fase 1 (/code-review) en cada PR de trabajo → versión, y las tres fases (código, entorno+retro, cierre con marca) en el PR versión → main; b) las tres fases en los dos PR; c) solo en versión → main
- Recommendation: a
- Answer: a
- Answered: 2026-12-08

## Q-36
- Refs: QA-552
- Status: answered
- Asked: 2026-12-08
- Question: QA-552, ajustar el flujo: a) tarea nueva en el 0.3 para que los ganchos traten también `version/*` como protegida (solo por PR, CI en verde; toca .claude/gw.json y ganchos, lo confirmas tú) y propuesta a gw-harvest; b) solo de palabra, sin ganchos
- Recommendation: a
- Answer: a
- Answered: 2026-12-08

## Q-37
- Refs: QA-552
- Status: answered
- Asked: 2026-12-08
- Question: PR abiertos contra main (#109 de esta rama): a) #109 sigue a main tal cual (ya revisado, es del flujo) y la regla rige desde la siguiente rama; b) reapuntarlo a la rama de versión
- Recommendation: a
- Answer: a
- Answered: 2026-12-08

## Q-38
- Refs:
- Status: answered
- Asked: 2026-11-20
- Question: /gw-opt-ai 2026-11-20 (P1): L1 y L2 de la ronda local 3 se jugaron con Ollama real sin IA_REGISTRO (ia-ronda.sh arrancar + escenario.sh cargar, sin juego.sh). ¿Hacemos que arrancar-juego.sh falle en ese caso?
- Recommendation: Sí: arrancar-juego.sh se para con un error si :11434 es un Ollama real y no hay IA_PERFIL, y dice la orden (juego.sh); tarea QA nueva
- Answer: a
- Answered: 2026-11-20

## Q-39
- Refs:
- Status: answered
- Asked: 2026-11-20
- Question: /gw-opt-ai 2026-11-20 (P2): P491 (Tirag no nombra a los Ketg como la casta que manda). ¿Se cierra o se trabaja el prompt de dialogo_npc?
- Recommendation: Cerrar P491 como «no aplica»: el lore entra en el prompt y Tirag, «sometida por los Ketg», calla por miedo, como dice ese lore
- Answer: a
- Answered: 2026-11-20

## Q-40
- Refs:
- Status: answered
- Asked: 2026-11-20
- Question: /gw-opt-ai 2026-11-20 (P3): P492 (Torgash llama «forastero» a Gorhorn). ¿Se cierra como diseño?
- Recommendation: Cerrar como diseño (P467) la parte de «forastero», y comprobar en la próxima tanda, con registro, que tras «Soy Gorhorn» Torgash usa el nombre
- Answer: a
- Answered: 2026-11-20

## Q-41
- Refs: QA-361
- Status: answered
- Asked: 2026-11-21
- Question: La L4 no arranca: con bge-m3, la guarda rag-eval de arrancar-juego.sh falla en 3 casos obligatorios (Vaelira/Kelife resumen ES y EN, y «quién manda en el Clan Serhu» en inglés; el mismo resultado del cierre del GVE, 0.815). ¿a) tarea nueva: mirar esos 3 casos y arreglar el índice/búsqueda o rebajarlos a no obligatorios, y luego jugar; b) variable de pruebas para saltar la guarda y jugar ya; c) volver a nomic para esta ronda?
- Recommendation: a) tarea de arreglo pequeña en esta rama antes de la L4
- Answer: a
- Answered: 2026-11-21

## Q-42
- Refs: QA-361
- Status: answered
- Asked: 2026-11-21
- Question: ¿Paro Ollama y el vigilante mientras tanto (ia-ronda.sh parar) para liberar memoria?
- Recommendation: parar ya
- Answer: ok
- Answered: 2026-11-21

## Q-43
- Refs: P251, QA-526
- Status: answered
- Asked: 2026-11-21
- Question: Arreglo de P251: a) pasar a generateNpcReply solo las líneas «En <facción> manda <líder>» (y los muertos) de verdadObligatoria, como un punto más de «LO QUE SABES DEL MUNDO»; b) pasar el bloque de verdad entero (guerras, etiquetas, compañeros: más tokens y más riesgo de recitar)
- Recommendation: a
- Answer: a
- Answered: 2026-11-21

## Q-44
- Refs: P251, QA-526
- Status: answered
- Asked: 2026-11-21
- Question: Tirag esquiva la pregunta (4/5) aun con la verdad delante: a) vale, en su carácter: su caso solo exige que no se invente otro líder; b) exigir que diga Ulkha
- Recommendation: a
- Answer: a
- Answered: 2026-11-21

## Q-45
- Refs: P496
- Status: answered
- Asked: 2026-11-21
- Question: P496, la réplica anterior de otro NPC en el prompt: a) arreglarlo junto a P251 (la guarda de repetición solo con la última réplica del mismo NPC), con test en rojo; b) dejarlo para otra sesión
- Recommendation: a
- Answer: a
- Answered: 2026-11-21

## Q-46
- Refs: P-m02eeb
- Status: answered
- Asked: 2026-12-08
- Question: ¿Aceptas la Petición P-m02eeb de galivelop-runtime (que ollamaQueue.ts, la cola de embeddings y generar.sh tomen el turno de GPU de grun: flock sobre gpu.lock o grun hold gpu)? a. aceptar y hacerla tras la ronda; b. aceptar y hacerla ya; c. rechazar
- Recommendation: a. Aceptarla, y hacerla al cerrar la ronda local 3 (sin roadmap hasta cerrar las pruebas); el punto 2 espera a que grun esté instalado en la Deck
- Answer: a
- Answered: 2026-12-08

## Q-47
- Refs: UX-41, MAP-19, CFG-43
- Status: answered
- Asked: 2026-12-08
- Question: Petición gvsd P-qj8m1p (galivelop-image-generator): resto de UX-41 (pestana-reputacion, fase-fin, hud-hambre, categorías ux41-17-*), favicon (hoy el de Vite) y og:image en frontend/index.html. ¿Aceptar o rechazar?
- Recommendation: a) Aceptar como parte de UX-41, que ya es excepción a la regla de las pruebas (2026-11-10): copiar las ux41-* aprobadas (raíz de tarkor-final, no pendiente/), favicon provisional del Portal (#E0703A) y og:image + link rel=icon en frontend/index.html. Coste: una sesión corta (sonnet), solo assets y HTML. Se hace tras la ronda local 3, como QA-553.
- Answer: ok
- Answered: 2026-12-08

## Q-48
- Refs: UX-41, MAP-19, CFG-43
- Status: answered
- Asked: 2026-12-08
- Question: Petición gvsd P-7k6wsx (galivelop-image-generator): 26 piezas del mapa de Helek (MAP-19: texturas 01, 02, 07, 08, 10, 11, 46; 17 iconos; cartela 40) y cambios al pedido original. ¿Aceptar o rechazar?
- Recommendation: a) Aceptar como avance de MAP-19 (🚧, hito 0.3), tras la ronda: traer las 26 piezas al front del mapa y aplicar los cambios a docs/producto/pedido-imagenes-mapa.md (sin «Negativo», perfiles nuevos, #39 y #43 sin «star»). Coste: medio (cablear texturas e iconos en el front del mapa y probarlo jugando). b) Aceptar solo los cambios al pedido ahora y las piezas al volver al roadmap.
- Answer: a
- Answered: 2026-12-08

## Q-49
- Refs: UX-41, MAP-19, CFG-43
- Status: answered
- Asked: 2026-12-08
- Question: Petición gvsd P-ww0pzr (galivelop-image-generator): pasar el front del generador de imágenes (image-generator/interfaz) del tema claro al oscuro de la marca de Tarkor. ¿Aceptar o rechazar?
- Recommendation: a) Aceptar, tras la ronda: tema oscuro único en image-generator/interfaz/index.html (madera 950 #1b130c, paneles 900, texto hueso, oro #b8862b, cabecera noche con filete de oro, Cinzel). Coste: bajo, un solo archivo de CSS; es la interfaz local de imágenes (CFG-43), no el juego.
- Answer: ok
- Answered: 2026-12-08

## Q-50
- Refs: P-kx8mks
- Status: answered
- Asked: 2026-12-24
- Question: ¿Aceptas la Petición P-kx8mks de galivelop-evaluator (T16: --texto-embebido titulo+tipo+etiquetas en reindex-lore, con cuatro corridas en la Deck)?
- Recommendation: Aceptarla y hacerla tras la ronda local 3, sobre lo de claude/gve-rag
- Answer: ok
- Answered: 2026-12-24

## Q-51
- Refs: P-rm65sz
- Status: answered
- Asked: 2026-12-24
- Question: ¿Aceptas la Petición P-rm65sz de galivelop-social-manage (capturas del menú antes y después del icono de Reputación)?
- Recommendation: Aceptarla: el «antes» ya, el «después» con UX-41
- Answer: ok
- Answered: 2026-12-24

## Q-52
- Refs: P-16n512
- Status: answered
- Asked: 2026-12-24
- Question: ¿Aceptas la Petición P-16n512 de galivelop-social-manage (los AppImage, en ~/Desktop/galivelop-apps/ y con el logo de su app)?
- Recommendation: Aceptarla: apuntar la regla en el documento del instalador
- Answer: si
- Answered: 2026-12-24

## Q-53
- Refs: P-1pc2qm
- Status: answered
- Asked: 2026-12-25
- Question: ¿Aceptas la Petición P-1pc2qm de galivelop-social-manage (material de la historia de Ulkha y Gistera)?
- Recommendation: Aceptarla: plazo 2027-01-12
- Answer: ok
- Answered: 2026-12-25

## Q-54
- Refs: P-ra72w0
- Status: answered
- Asked: 2026-12-25
- Question: ¿Aceptas la Petición P-ra72w0 de galivelop-social-manage (partida grabada de Gorhorn y la jauría)?
- Recommendation: Aceptarla: plazo 2027-01-04; antes, probar si la jauría abre combate
- Answer: ok
- Answered: 2026-12-25

## Q-55
- Refs: P-8x3z4q
- Status: answered
- Asked: 2026-12-25
- Question: ¿Aceptas la Petición P-8x3z4q de galivelop-social-manage (la promesa de Gorhorn, en su ficha y en el canon)?
- Recommendation: Aceptarla: plazo 2026-12-30
- Answer: ok
- Answered: 2026-12-25

## Q-56
- Refs: QA-557
- Status: answered
- Asked: 2026-12-25
- Question: El canon dice que Gorhorn escapó de la aniquilación y no que estuviera ante los cuerpos: ¿qué frase vale para la promesa?
- Recommendation: a) «Ante lo que quedó de su clan, Gorhorn prometió…»: encaja con que escapara con un trozo del gran tótem y no añade una escena nueva. b) Mantener «Ante los cuerpos de los suyos» y añadir al canon que volvió tras la incursión, antes de irse
- Answer: a
- Answered: 2026-12-25
