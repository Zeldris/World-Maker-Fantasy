<!-- galivelop-workflow v0.10.2 -->
# opt-ai — notas del proyecto

Las lee primero la skill `gw-opt-ai`; aquí vive todo lo propio de los modelos de IA local de Tarkor. El flujo las crea
una vez; desde entonces son del proyecto. La lanza Claude al cerrar cada tanda de pruebas, antes de cambiar un modelo
y cuando la usuaria nota lentitud. **Solo propone** (usuaria, 2026-10-20): lo aprobado entra como tarea con hito
(«Ninguna tarea sin hito», `AGENTS.md`). Diseño y decisiones: `docs/ia/skill-opt-ai.md`.

## Motores y modelos

Fuente de verdad: `backend/src/config/env.ts` (variables `OLLAMA_MODEL_*`, `OLLAMA_KEEP_ALIVE`); léela en cada
pasada, aquí no se copian los nombres de modelo. Motor: Ollama (columna de `references/engines.md` de la skill).

En Ollama, `keep_alive` y `num_ctx` son del modelo cargado (`QA-170`): al proponer o tocar uno, se buscan todas las
llamadas a ese modelo (`grep -rn "ollamaModel<X>" backend/src`) y se alinean con una constante compartida (como
`CTX_CRONISTA` en `narrador.ts`); así se encontró que el respaldo de `narrar` recargaba el cronista de `clasificar`
(`QA-168`).

## Tareas

Los valores de `app.task` que emite el código (los comprueba `tools/qa/tests/test_opt_ai_tareas.py`, `QA-137`):
`narrar` (narrador), `narrar_respaldo` (3.er intento del combate, modelo del Cronista), `clasificar`, `sugerir`
(modelo propio), `dialogo_npc`, `combate`, `modo_dinamico`, `resumen`, `prompts_imagen`, `embedding` y `rag`
(recuperación). Se excluye `calentar`, el calentamiento al arrancar el servidor: no es juego.

## Perfiles de máquina

- El registro se activa con `IA_REGISTRO=<archivo.jsonl>`; sin la variable no se escribe nada. Una tanda, un
  archivo (el anterior se guarda para `--previous`). Formato: `docs/ia/opt-ai-registro.md`.
- `IA_PERFIL` (`app.machine_profile`): `deck` (**mínimo del juego, siempre se mide**), `cpu` (PC sin GPU), `gpu8`,
  `gpu12`. Sin variable, `desconocido`.
- Una tanda que no corrió con la configuración del perfil (sin `IA_PERFIL`, o `arrancar-juego.sh` avisó de CPU o de
  `rag-eval`) se descarta y se pide repetirla (`QA-148`).

## Ajustes

Los lee `scripts/measure.py` de la skill; las rutas relativas se resuelven desde la raíz del repo.

```gw-opt-ai
log: backend/ia/registro.jsonl
exclude_tasks: calentar
cold_ms: 100
```

**Por turno** (`app.turno`, `app.intento`, rechazos `app.evento: rechazo`, `QA-162`): el `measure.py` del flujo no lo
saca; lo da `python3 tools/qa/medir-ia.py <registro> [--anterior <registro>] [--perfil deck]` (la versión de WMF,
con la tabla TURNOS: turno entero, primera palabra, % con intento 2 y con respaldo, rechazos por motivo).

## Banco de pruebas

`bash tools/qa/bench-ia.sh <etiqueta> --anterior <etiqueta>` (`QA-173`): restaura el escenario `ia-gorhorn-dia42`,
reindexa, juega 8 turnos de `npm run benchmark-turno` con `IA_PERFIL=deck`, muestrea RAM y `ollama ps` y pasa
`tools/qa/medir-ia.py`. En segundo plano (~10 min). Al aplicar cada propuesta aprobada, su diff pasa un
`/code-review low` antes del commit y del bench de después (`QA-169`): el bench mide el tiempo, no los fallos.

## Casos de calidad

- Reindexar el lore: `npm run reindex-lore`. Recuperación: `backend/src/services/retrieval.ts`.
- Evaluación del RAG: `npm run rag-eval` sobre el juego fijo `backend/ia/rag-casos.jsonl` (recall@k y MRR).
- Evaluación de la clasificación de la acción (QA-309): `npm run clasificar-eval` sobre `backend/ia/clasificar-casos.jsonl` (Ollama real; por caso, esperado/obtenido y qué capa decidió; sale ≠0 si falla alguno).
- Las incoherencias: `docs/records/pruebas-*-hallazgos.md`; las P de IA son las que inventan, contradicen el lore
  o se equivocan de nombre. Cada una pasa a caso de `rag-casos.jsonl` con `origen` = su P.

## Generador de imágenes

`/gw-opt-ai` mide también `image-generator/` (usuaria, 2026-10-24): `sd-cli` (stable-diffusion.cpp), no Ollama, así que
`measure.py` no lo ve. Hay dos configuraciones, y se miden por separado:

- **La del juego** (`generar.sh` por defecto, `probar.sh` y la interfaz): FLUX.2 klein 4B Q8 en Vulkan con
  `--max-vram vulkan0=2`. Base del 2026-10-24: thumbnail ~104 s y banner ~110 s sin referencia, ~200 s con una.
- **La del banco de pautas** (`IMG-21`, `docs/producto/plan-imagenes/banco.sh`, desde 2026-10-25): FLUX.3 klein Q8
  en la CPU (`MODELO=flux3-image-klein-Q8_0.gguf LLM=Qwen3VL-4B-Instruct-Q4_K_M.gguf VAE=flux2-vae.safetensors`,
  `--backend diffusion=cpu -t 8`). Base del 2026-10-27 (r17): sujeto a 512x192 o 384x320 y 8 pasos, ~390 s
  (`sampling` ~375 s) con ~2,7 GB libres como mínimo. Una semilla por pasada; dos semillas por pauta (`R1` de
  `pautas.md`) son ~13 min por sujeto.

Fuentes, sin leer los logs enteros:

- `image-generator/generated/*/*/registro.tsv` (también `generated/banco/<ronda>-<especie>/`): una fila por intento
  con perfil, semilla, pasos, tamaño, `extra` (`-r <ruta>` = con referencia; `--backend diffusion=cpu` = el banco),
  `salida` (0 = bien) y `segundos`.
- La última línea de cada `generated/*/*/logs/*.log` que escribe `generar.sh`: `total`, `min_libre` (RAM libre
  mínima, MB) y los tiempos de `sampling` y `decode_first_stage`.

Se compara por configuración, perfil (`thumbnail`, `banner`…; el banco apunta sus sujetos como `banner`), tamaño, pasos y con o sin referencia.
Límites que no se proponen subir: `--max-vram 2` en Vulkan (la Deck comparte la memoria con el juego), más de 8 hilos
en la CPU, y Ollama liberado antes de generar (`LIBERAR_OLLAMA=1`); con el generador en marcha no se corren el check
ni los tests. Hasta que exista el script de `IMG-3`, se resume con `awk` sobre los `registro.tsv`. Lo que se propone
(pasos, tamaño, cuantización, `--vae-tiling`, cuántas referencias, CPU o Vulkan para FLUX.3) se apunta como tarea
`IMG` en [`roadmap-imagenes.md`](../../docs/producto/roadmap-imagenes.md).

## Tiempos aceptables

Aprobados por el usuario el 2026-11-11 (perfil `deck`, tabla TURNOS de `medir-ia.py`): turno de exploración
p50 ≤ 35 s y p95 ≤ 90 s; turno de combate p50 ≤ 45 s (a revisar tras `QA-307`). Lo que pase de ahí se marca lento.

## Script de parada

`bash tools/qa/host.sh bash tools/qa/deck/ia-ronda.sh parar` (`QA-313`): baja Ollama, el juego, el driver y el
inhibidor de suspensión, y dice qué queda en pie («Nada en pie» = cerrado).

## Ya en marcha

- **Prefijo fijo primero** en los prompts del narrador: Ollama reaprovecha unos 2.600 tokens de caché por turno.
- **`arrancar-juego.sh` con `IA_PERFIL`** (`QA-141`): `IA_REGISTRO` absoluto, GPU en `deck` y `rag-eval` antes de jugar.
- Registro por turno (`QA-162`): `app.turno`, `app.intento`, rechazos de guard y `num_ctx` efectivo de `/api/ps`.
- `keep_alive` 1h en `resumen` y en el calentamiento (`QA-161`); captura remota apagada en las tandas (`QA-160`).
- Aprobadas el 2026-11-11 (no se vuelven a proponer): prefijo estable entre rondas de combate (`QA-307`), `keep_alive`
  30 min del Cronista (`QA-308`), casos fijos del clasificador (`QA-309`), registro tras `escenario.sh cargar` (`QA-310`).
- Aprobadas el 2026-11-12: el hecho del golpe al final del prompt (`QA-326`) y la cola de noche robusta del generador (`IMG-44`: reintento, `handle-power-key`, temperatura por imagen). Ya hecho: vigilante de `qwen21` a 1000 MB y el botón de encendido de KDE sin acción. El tope de consumo de la APU (10-12 W) **no** se vuelve a proponer: solo si la Deck se apaga por calor.
- Aprobadas el 2026-11-14 (no se vuelven a proponer): calentar con el prompt de la partida al abrirla (`QA-339`),
  resultado del golpe como campo obligatorio en combate (`QA-340`), tokens de prompt reaprovechados en el registro (`QA-341`).
- Aprobadas el 2026-11-15 (no se vuelven a proponer): tope de 400 tokens del 1.er intento en combate (`QA-347`) y calentar
  con el prompt de combate al reabrir en combate (`QA-348`).
- Aprobadas el 2026-11-15, grupo 3 (no se vuelven a proponer): Ollama en su scope y vigilante de memoria en la ronda (`QA-353`),
  P475 como caso de `clasificar-eval` (`QA-354`), falso positivo del guard «jugador acertando» (`QA-355`), sin la apertura
  entera como turno anterior (`QA-356`) y turnos de exploración y combate por separado en `medir-ia.py` (`QA-357`).
- Aprobadas el 2026-11-16, grupo 5 (no se vuelven a proponer): intento 2 con el mismo prefijo (`QA-501`), medir el corte del
  prefijo entre turnos y conservar `logs/ollama.log` (`QA-502`), memoria de la caché de prompts de `llama-server` (`QA-503`).
- Aprobadas el 2026-11-17, comprobación del grupo 5 (no se vuelven a proponer): pista en positivo en defensa sin acierto (`QA-504`),
  impacto anticipado en la guarda (`QA-505`, medido tras `QA-504`), P479 en `clasificar-eval` (`QA-506`) y primer bloque que cambia del prompt (`QA-507`).
- Aprobadas el 2026-11-17, tanda de comprobación (no se vuelven a proponer): `QA-505` ampliada al sustantivo «impacto», el rival sigue
  en pie en defensa sin acierto (`QA-508`), bloques estables del combate antes de `hechos` (`QA-509`, la última y con bench) y vía e
  interlocutor del turno en el registro (`QA-510`).
- Aprobadas el 2026-11-19, ronda local 2 L1-L3 (no se vuelven a proponer): falsos positivos de la guarda de objeto sin camino
  (`QA-512`, con `QA-505`), P272 por la palabra propia del título en `titulosPorEntidad` (`QA-513`) y recalentar el prefijo
  del narrador tras `dialogo_npc` (`QA-514`, tras `QA-509`). Descartado por memoria en la Deck: `OLLAMA_NUM_PARALLEL=2`.
- Aprobadas el 2026-11-19, tanda L4 (no se vuelven a proponer): falsos positivos de las guardas de combate P488/P489 (`QA-517`),
  lore de la entidad nombrada en `dialogo_npc` (`QA-518`, la última) y la medida del corte en `hechos` en `QA-509`.
- Aprobadas el 2026-11-21, ronda local 3 L3-L5 (no se vuelven a proponer): un solo modelo de embeddings, hechos con bge-m3 (`QA-523`),
  qwen entero en la GPU, bge-m3 Q8_0 solo si hace falta (`QA-524`), `rag-eval` por el trozo con la respuesta (`QA-525`) y casos
  fijos de `dialogo_npc` para lo `ignored` (`QA-526`). Descartado: `OLLAMA_MAX_LOADED_MODELS=4` (más memoria y qwen seguiría partido).
