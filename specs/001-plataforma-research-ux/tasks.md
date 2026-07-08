# Tasks: Plataforma de investigación UX (testing de prototipos + entrevistas con IA + insights)

**Plan relacionado:** `specs/001-plataforma-research-ux/plan.md`

`[P]` = se puede ejecutar en paralelo con otras tareas `[P]` porque no comparte archivos. Sin `[P]` = seguir el orden por dependencia.

> Nota: el backend se construye en NestJS (Node.js + TypeScript) en vez de .NET 8 — ver justificación en `plan.md` (el entorno de desarrollo no tiene SDK de .NET disponible para verificar el código).

## Setup

- [x] **T001 [P]** Crear proyecto backend NestJS + TypeScript + TypeORM — archivo(s): `backend/` — satisface: prerequisito de Fase A
- [x] **T002 [P]** Crear proyecto frontend Next.js + TypeScript + Fluent UI — archivo(s): `frontend/` — satisface: prerequisito de Fase A
- [x] **T003** Configurar TypeORM con driver `mssql` para Azure SQL Database (dev: instancia local/contendor, sin datos reales) — archivo(s): `backend/src/app.module.ts`, `backend/src/config/database.config.ts` — satisface: prerequisito de FR-001..FR-013, FR-018, FR-019. **Pendiente real:** no hay instancia SQL Server accesible en el entorno de build; se verificó que la app arranca e intenta conectar correctamente (DI sin errores), falta probar contra una instancia real.
- [x] **T004** Configurar autenticación Entra ID (MSAL) en backend y frontend para researchers/PMs — archivo(s): `backend/src/auth/`, `frontend/src/auth/` — satisface: FR-022. **Pendiente real:** guard y lógica de verificación de JWT están testeados con claves RSA locales; falta el tenant/app registration real de BCP para probar contra Entra ID en vivo.

## Spike (Fase D — ejecutar en paralelo desde el inicio)

- [x] **T005 [P]** Spike: validar viabilidad de capturar clicks/ruta sobre el embed del prototipo elegido; documentar resultado y ajustar alcance real de FR-006 en `plan.md`/`spec.md` — archivo(s): `specs/001-plataforma-research-ux/plan.md` — satisface: FR-006. **Resultado:** ruta/tiempo por tarea vía eventos `NEW_STATE` de Figma Embed Kit 2.0 es confiable; heatmap de clicks vía `MOUSE_PRESS_OR_RELEASE` es best-effort (coordenadas pueden volver null).

## Estudios y tareas (Fase A)

- [x] **T006** Modelar entidades Estudio, Tarea, PrototipoRef, PreguntaEncuesta (TypeORM) — archivo(s): `backend/src/estudios/entities/` — satisface: FR-001, FR-002, FR-003, FR-004
- [x] **T007** Endpoint `POST /studies`, `GET /studies/{id}` — archivo(s): `backend/src/estudios/estudios.controller.ts`, `estudios.service.ts` — satisface: FR-001, FR-022
- [x] **T008** Endpoint `POST /studies/{id}/tasks`, `PATCH /tasks/{id}` — archivo(s): `backend/src/estudios/tareas.controller.ts` — satisface: FR-002
- [x] **T009** Endpoint `POST /studies/{id}/survey-questions` — archivo(s): `backend/src/estudios/preguntas-encuesta.controller.ts` — satisface: FR-003, FR-007, FR-008
- [x] **T010** Endpoint `POST /studies/{id}/publish` con validación mínima (título, ≥1 tarea) — archivo(s): `backend/src/estudios/estudios.controller.ts` — satisface: FR-001, FR-022
- [x] **T011 [P]** UI: constructor de estudio (test de prototipo / five-second test) — archivo(s): `frontend/app/studies/new/` — satisface: FR-001, FR-004, FR-022
- [x] **T012 [P]** UI: editor de tareas y encuesta asociada — archivo(s): `frontend/app/studies/[id]/tasks/` — satisface: FR-002, FR-003

## Sesiones y captura (Fase A)

- [x] **T013** Modelar Participante, Consentimiento, Sesion, RespuestaTarea, RespuestaEncuesta (TypeORM) — archivo(s): `backend/src/sesiones/entities/` — satisface: FR-005, FR-018, FR-021
- [x] **T014** Endpoint `POST /sessions` (token de un solo uso), `GET /sessions/{token}`, `GET /sessions/{token}/study` — archivo(s): `backend/src/sesiones/sesiones.controller.ts` — satisface: FR-021
- [x] **T015** Endpoint `POST /sessions/{token}/consent` — archivo(s): `backend/src/sesiones/sesiones.controller.ts` — satisface: FR-018, NFR-001
- [x] **T016** Endpoint `POST /sessions/{token}/task-responses` — archivo(s): `backend/src/sesiones/sesiones.controller.ts` — satisface: FR-005
- [x] **T017** Endpoint `POST /sessions/{token}/survey-responses` — archivo(s): `backend/src/sesiones/sesiones.controller.ts` — satisface: FR-005, FR-007, FR-008
- [x] **T018 [P]** UI: runner del participante (embed del prototipo + tareas + encuesta) — archivo(s): `frontend/app/run/[token]/` — satisface: FR-001, FR-005, FR-021. **Pendiente real:** el embed real de Figma aún no está integrado en la página (placeholder); la lógica de consentimiento/tareas/timing sí es funcional.
- [x] **T019** Captura de eventos de interacción sobre el embed, según resultado de T005 — archivo(s): `frontend/app/run/[token]/tracking.ts` — satisface: FR-006. Implementa el registrador genérico de eventos de navegación/click; la integración con los postMessage reales de Figma (`NEW_STATE`, `MOUSE_PRESS_OR_RELEASE`) queda para cuando se conecte el embed real (ver T018).

## Motor de scoring (Fase A)

- [x] **T020** Modelar CriterioConstruccion y PesoMetricaEjecucion versionados (TypeORM); seed con la rúbrica/ponderación base acordada — archivo(s): `backend/src/scoring/entities/`, `backend/src/scoring/seed/` — satisface: FR-010, FR-011, FR-013
- [x] **T021** Servicio de cálculo del score de construcción — archivo(s): `backend/src/scoring/score-construccion.calculator.ts` — satisface: FR-010
- [x] **T022** Servicio de normalización y ponderación del score de ejecución (tiempo, tasa de finalización, UMUX/UMUX-Lite, SEQ) — archivo(s): `backend/src/scoring/score-ejecucion.calculator.ts` — satisface: FR-007, FR-008, FR-009, FR-011
- [x] **T023** Servicio de score general (promedio construcción/ejecución) — archivo(s): `backend/src/scoring/score-general.calculator.ts` — satisface: FR-012
- [x] **T024** Endpoint `GET /studies/{id}/scores` (más `POST /studies/{id}/scores/recalculate`, necesario para disparar el cálculo) — archivo(s): `backend/src/scoring/scores.controller.ts` — satisface: FR-010, FR-011, FR-012
- [x] **T025** Endpoints `GET/PUT /admin/scoring-config` (publica nueva versión) — archivo(s): `backend/src/scoring/scoring-config.controller.ts` — satisface: FR-013
- [x] **T026 [P]** UI: panel de resultados del estudio con los 3 scores — archivo(s): `frontend/app/studies/[id]/results/` — satisface: FR-010, FR-011, FR-012

## Entrevista moderada por IA (Fase B)

- [x] **T027** Modelar EntrevistaIA y MensajeEntrevista (TypeORM) — archivo(s): `backend/src/entrevistas/entities/` — satisface: FR-014. También se agregó `guiaTopicos` a `Estudio` (no estaba en el modelo original; el researcher la define al crear el estudio, se copia a `EntrevistaIA` al iniciar la sesión).
- [x] **T028** Orquestador de chat, guía de tópicos como límite del prompt — archivo(s): `backend/src/entrevistas/entrevista-orchestrator.service.ts` — satisface: FR-014. Implementado con un proveedor de IA intercambiable (`InterviewLlmProvider`): `RuleBasedInterviewProvider` (demo, por defecto) y `AzureOpenAiInterviewProvider` (real, `LLM_PROVIDER=azure-openai`) — ver `plan.md`.
- [x] **T029** Integración de Content Safety en cada turno — archivo(s): `backend/src/entrevistas/content-safety/` — satisface: FR-014, NFR-002. Mismo patrón: `BasicContentSafetyChecker` (demo) y `AzureContentSafetyChecker` (real, `CONTENT_SAFETY_PROVIDER=azure`).
- [x] **T030** Endpoint `GET /sessions/{token}/interview` (inicia/lee) y `POST /sessions/{token}/interview/messages` — archivo(s): `backend/src/entrevistas/interview.controller.ts` — satisface: FR-014
- [x] **T031 [P]** UI: chat de entrevista del lado del participante — archivo(s): `frontend/app/run/[token]/interview/` — satisface: FR-014
- [x] **T032** Transcripción automática al finalizar la entrevista — archivo(s): `backend/src/entrevistas/transcripcion.service.ts` — satisface: FR-015
- [x] **T033** Resumen automático de hallazgos — archivo(s): `backend/src/entrevistas/resumen.service.ts` — satisface: FR-016. Usa el mismo `InterviewLlmProvider` que T028 (demo: resumen por plantilla; real: Azure OpenAI).
- [x] **T034 [P]** UI: debriefing — archivo(s): `frontend/app/studies/[id]/interviews/[interviewId]/` — satisface: FR-015 (parcial). **Limitación encontrada:** muestra transcripción y resumen (de solo lectura), pero agregar notas/etiquetas requiere las entidades `Hallazgo`/`Tag` que recién se modelan en T035 (Fase C) — no se adelantó esa persistencia para no mezclar fases. La captura de notas/etiquetas queda pendiente de T035-T037.

**Ajuste encontrado durante la implementación de T034**: para que el researcher vea el debriefing sin el token de sesión del participante, se agregó `GET /interviews/{id}` (guardado, researcher/pm) en `EntrevistasController` — no estaba en el plan original de contratos.

**Bug encontrado y corregido al hacer el boot en vivo (no lo detectaron los tests unitarios, que usan fakes en vez del contenedor de DI real):** `EntrevistasModule` no importaba `AuthModule`, así que `EntrevistasController` fallaba al arrancar porque `EntraIdAuthGuard` no podía resolver `LocalIdpService`. Corregido agregando `AuthModule` a los imports del módulo.

**Tercer proveedor de IA agregado (T028/T033):** `TestLlmEndpointProvider` (`LLM_PROVIDER=test-endpoint`), para el endpoint POC "Test LLM" que compartió el equipo (wrapper propio, sin API key, no el SDK oficial de Azure OpenAI). Código y tests con `fetch` simulado completos; **no verificado contra el endpoint real** porque el entorno de build tiene bloqueada por política de red la salida a `*.azurewebsites.net` — se confirmó que el bloqueo es del proxy (403), no del código. Ver `plan.md`.

## Insights y auditoría (Fase C)

- [x] **T035** Modelar Hallazgo y Tag (TypeORM) — archivo(s): `backend/src/insights/entities/` — satisface: FR-017. **Sin Azure AI Search:** se indexa implícitamente en la misma tabla relacional; la búsqueda es SQL simple (`LIKE` + join), no full-text/semántica — ver `plan.md`.
- [x] **T036** Endpoint `POST /insights` (creación — no estaba en el plan original, sin él el repositorio nunca se llenaría), `GET /insights?query=&tags=&entrevistaId=`, `POST /insights/{id}/tags` — archivo(s): `backend/src/insights/insights.controller.ts` — satisface: FR-017
- [x] **T037 [P]** UI: repositorio de insights con búsqueda por texto/etiqueta — archivo(s): `frontend/app/insights/` — satisface: FR-017, FR-015 (la parte de "agregar notas y etiquetas sobre la transcripción" quedó completada aquí, no en T034). **También se cerró el hueco dejado en T034 (Fase B):** la página de debriefing ahora permite crear notas con etiquetas (llama a `POST /insights` con el `entrevistaId`), algo que quedó pendiente cuando aún no existían las entidades Hallazgo/Tag.
- [x] **T038** Modelar RegistroAuditoria (TypeORM) — archivo(s): `backend/src/admin/entities/`, `backend/src/admin/auditoria.service.ts` — satisface: FR-020, NFR-002. **Diseño distinto al planeado:** en vez de un interceptor genérico (`audit.interceptor.ts`), se usa una llamada explícita a `AuditoriaService.registrar(...)` desde el único endpoint donde hoy un researcher accede a datos identificados de un participante (`GET /interviews/{id}`) — más simple de leer y de testear que una abstracción genérica para un solo caso de uso; si se agregan más endpoints de ese tipo, se puede revisar si conviene el interceptor.
- [x] **T039** Endpoint `GET /admin/audit-log?participant_id=` (rol `admin`) — archivo(s): `backend/src/admin/audit-log.controller.ts` — satisface: FR-020

## Notas de ejecución

- T005 (spike de captura) debe arrancar en paralelo a T001-T004; su resultado condiciona el alcance real de T019.
- T003 depende de que cumplimiento confirme la región Azure aprobada para PII de clientes; hasta entonces, desarrollar contra una instancia SQL Server local/contenedor sin datos reales.
- FR-020 queda pendiente de que se confirme el nombre del área/política de cumplimiento a referenciar — no bloquea T038/T039, solo la documentación de a qué política se alinean.
- **Ajuste encontrado durante la implementación de T018**: el runner del participante necesita leer las tareas/prototipo/encuesta de un estudio usando solo el token de sesión, sin autenticarse como researcher/pm. Se agregó `GET /sessions/{token}/study` en `SesionesController` (no exponía esto `GET /studies/{id}`, que exige rol). Reflejado en `plan.md`; no requirió cambios en `spec.md` porque ya era parte implícita de FR-001/FR-005/FR-021.
- **Ajuste encontrado durante la implementación de T024**: `tasks.md` solo listaba el `GET` de scores, pero no había ningún disparador que calculara y persistiera el score por primera vez. Se agregó `POST /studies/{id}/scores/recalculate`, reflejado en `plan.md`.
- **Estado real al cierre de Fase A:** todo el código de T001-T026 está escrito y verificado con `npm run build` + `npx jest` (39 tests, todos pasando) en el backend, y `next build` en el frontend. Antes de considerar Fase A lista para un ambiente real falta: aprovisionar Azure SQL, registrar la app en el Entra ID de BCP, y conectar un prototipo real de Figma en el runner.
- **Sustitución temporal de dependencias externas (T003/T004):** para poder demostrar el MVP funcionando sin esperar el aprovisionamiento de Azure SQL ni el registro en el Entra ID de BCP, T003 corre contra SQLite (`DB_DRIVER=sqlite`) y T004 contra un identity provider local (`AUTH_MODE=local`, endpoint `POST /auth/dev-login`) en vez de los servicios reales. La lógica de negocio no cambia; ver `plan.md`, sección "Modo demo vs. modo real", para el checklist de regularización. **Verificado en vivo por HTTP real**, no solo con tests unitarios: flujo completo estudio → tarea → publicar → sesión → consentimiento → respuesta de tarea → recalcular scores → leer scores, más los rechazos esperados (401 sin token, 403 con rol incorrecto, 403 sin consentimiento).
- **Estado real al cierre de Fase C:** T035-T039 escritos y verificados con 71 tests unitarios (backend) — incluye tests contra una base SQLite real en memoria para `InsightsService` y `AuditoriaService`, no solo repos fake, dado que involucran JOINs/LIKE reales. **Verificado en vivo por HTTP real:** crear hallazgos con tags, buscar por texto, buscar por etiqueta, buscar por `entrevistaId`, agregar tags a un hallazgo existente, ver un debriefing como researcher (queda auditado), consultar el audit-log filtrado por participante como admin, y confirmar que un researcher sin rol admin no puede ver el audit-log (403).
- **Bug de wiring encontrado en el boot en vivo de esta fase (no en tests unitarios):** ninguno esta vez — el arranque funcionó al primer intento después de corregir el mismo tipo de error de columna nullable sin `type` explícito (`Hallazgo.entrevistaId`) que ya había aparecido en Fase A (`Sesion.consentimientoId`). Se revisó todo el codebase (`grep`) para confirmar que no quedaba ningún otro caso.

## Revisión final de consistencia (paso 6 de la skill `sdd`, con las 3 fases ya implementadas)

Se revisó trazabilidad completa FR/NFR ↔ tareas, terminología entre `spec.md`/`plan.md`/`tasks.md`, y los criterios de aceptación/escenarios de `spec.md` contra el comportamiento real del sistema (no solo contra lo documentado). Hallazgos:

**Encontrados y corregidos en esta pasada:**

1. **Gap real de NFR-001 en la entrevista con IA.** `InterviewController` (`GET /sessions/{token}/interview`, `POST /sessions/{token}/interview/messages`) no exigía consentimiento previo — a diferencia de `task-responses`/`survey-responses`, que sí lo hacían desde Fase A. Un participante podía chatear con la IA sin haber aceptado el consentimiento. Corregido: ambos endpoints ahora usan `SesionesService.exigirConsentimiento` (se hizo público el método, antes era privado). Frontend: el runner (`/run/[token]`) ahora redirige a `/run/[token]/interview` recién después de aceptar el consentimiento, en vez de asumir que ya estaba resuelto. Verificado en vivo: 403 sin consentimiento, 200 después de aceptarlo.
2. **Inconsistencia de trazabilidad FR-015.** La parte de FR-015 ("agregar notas y etiquetas sobre la transcripción") en realidad la entrega T037 (Fase C, `Hallazgo`/`Tag`), no T034 como decía la tabla de trazabilidad de `plan.md` — y el diagrama de arquitectura de `plan.md` ya decía "FR-015..017" para el Servicio de Insights mientras la tabla de trazabilidad decía solo "FR-017" (inconsistencia interna del propio `plan.md`). Corregido en ambos documentos.
3. **Gap bloqueante para probar con un Figma real: no existía ningún endpoint para asociar un `PrototipoRef` a un estudio.** La entidad existía desde Fase A pero nunca se expuso una forma de crearla — sin esto, la sección "modo demo vs. real" y el propio spike T005 quedaban sin forma de usarse con un prototipo real. Se agregó `POST /studies/{id}/prototypes`, el campo correspondiente en la UI del editor de estudio, y el runner del participante ahora renderiza el iframe real (`https://www.figma.com/embed?...&url=<prototipo>`) en vez de un comentario placeholder — incluyendo un listener de los eventos `NEW_STATE`/`MOUSE_PRESS_OR_RELEASE` que documentó el spike. Verificado en vivo: crear prototipo, GET del estudio lo devuelve.

**Encontrados y NO corregidos — requieren una decisión, no los resolví unilateralmente:**

4. **El cálculo de scores no es automático, y la spec lo describe como si lo fuera.** El Escenario 1 de `spec.md` dice literalmente "el sistema... actualiza el score de ejecución del estudio" como consecuencia de que un participante complete una sesión — pero `POST /studies/{id}/scores/recalculate` requiere que alguien (hoy, solo por API/curl) le pase a mano las métricas agregadas (`tasaFinalizacionPct`, `tiempoRealPromedioSeg`, `umux`/`seqPromedio`, y los puntajes de la rúbrica de construcción). No existe ningún servicio que agregue esas métricas desde `RespuestaTarea`/`RespuestaEncuesta`, y la página de resultados del frontend (`/studies/[id]/results`) solo hace `GET`, nunca dispara el `recalculate` — así que hoy, siguiendo únicamente la UI, los scores nunca aparecen. Esto es una brecha real entre lo que la spec promete y lo que hay construido, no un detalle menor: requiere una función de agregación (cruzando Sesion/RespuestaTarea/RespuestaEncuesta/PreguntaEncuesta/Tarea) más una decisión de producto sobre qué tan automático debe ser (¿se recalcula solo tras cada respuesta? ¿el researcher sigue calificando la rúbrica de construcción a mano?). No lo construí en esta revisión para no tomar esa decisión de producto sin consultarte.
5. **Cobertura de auditoría (FR-020) sigue siendo angosta.** Hoy solo `GET /interviews/{id}` queda auditado — ya documentado desde Fase C, se reconfirma que sigue siendo cierto tras esta revisión.
6. **FR-020 sigue con el nombre del área/política de cumplimiento sin confirmar** (pendiente desde la fase de Especificar).

**Verificación de que las correcciones no rompieron nada:** `tsc`/`nest build`/`npx jest` (73 tests, todos pasando) en backend, `next build` limpio en frontend, y smoke test en vivo de los 3 puntos corregidos.
