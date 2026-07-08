# Tasks: Plataforma de investigación UX (testing de prototipos + entrevistas con IA + insights)

**Plan relacionado:** `specs/001-plataforma-research-ux/plan.md`

`[P]` = se puede ejecutar en paralelo con otras tareas `[P]` porque no comparte archivos. Sin `[P]` = seguir el orden por dependencia.

## Setup

- [ ] **T001 [P]** Crear solución backend .NET 8 (proyectos Api/Domain/Infrastructure) — archivo(s): `backend/` — satisface: prerequisito de Fase A
- [ ] **T002 [P]** Crear proyecto frontend Next.js + TypeScript + Fluent UI — archivo(s): `frontend/` — satisface: prerequisito de Fase A
- [ ] **T003** Configurar Azure SQL Database de desarrollo (sin datos reales) y cadena de conexión — archivo(s): `backend/src/Infrastructure/Persistence/` — satisface: prerequisito de FR-001..FR-013, FR-018, FR-019
- [ ] **T004** Configurar autenticación Entra ID en backend y frontend para researchers/PMs — archivo(s): `backend/src/Api/Auth/`, `frontend/src/auth/` — satisface: FR-022

## Spike (Fase D — ejecutar en paralelo desde el inicio)

- [ ] **T005 [P]** Spike: validar viabilidad de capturar clicks/ruta sobre el embed del prototipo elegido; documentar resultado y ajustar alcance real de FR-006 en `plan.md`/`spec.md` — archivo(s): `specs/001-plataforma-research-ux/plan.md` — satisface: FR-006

## Estudios y tareas (Fase A)

- [ ] **T006** Modelar entidades Estudio, Tarea, PrototipoRef, PreguntaEncuesta (EF Core) — archivo(s): `backend/src/Domain/Estudios/` — satisface: FR-001, FR-002, FR-003, FR-004
- [ ] **T007** Endpoint `POST /studies`, `GET /studies/{id}` — archivo(s): `backend/src/Api/Estudios/StudiesController.cs` — satisface: FR-001, FR-022
- [ ] **T008** Endpoint `POST /studies/{id}/tasks`, `PATCH /tasks/{id}` — archivo(s): `backend/src/Api/Estudios/TasksController.cs` — satisface: FR-002
- [ ] **T009** Endpoint `POST /studies/{id}/survey-questions` — archivo(s): `backend/src/Api/Estudios/SurveyQuestionsController.cs` — satisface: FR-003, FR-007, FR-008
- [ ] **T010** Endpoint `POST /studies/{id}/publish` con validación mínima (título, ≥1 tarea) — archivo(s): `backend/src/Api/Estudios/StudiesController.cs` — satisface: FR-001, FR-022
- [ ] **T011 [P]** UI: constructor de estudio (test de prototipo / five-second test) — archivo(s): `frontend/app/studies/new/` — satisface: FR-001, FR-004, FR-022
- [ ] **T012 [P]** UI: editor de tareas y encuesta asociada — archivo(s): `frontend/app/studies/[id]/tasks/` — satisface: FR-002, FR-003

## Sesiones y captura (Fase A)

- [ ] **T013** Modelar Participante, Consentimiento, Sesion, RespuestaTarea, RespuestaEncuesta — archivo(s): `backend/src/Domain/Sesiones/` — satisface: FR-005, FR-018, FR-021
- [ ] **T014** Endpoint `POST /sessions` (token de un solo uso), `GET /sessions/{token}` — archivo(s): `backend/src/Api/Sesiones/SessionsController.cs` — satisface: FR-021
- [ ] **T015** Endpoint `POST /sessions/{token}/consent` — archivo(s): `backend/src/Api/Sesiones/SessionsController.cs` — satisface: FR-018, NFR-001
- [ ] **T016** Endpoint `POST /sessions/{token}/task-responses` — archivo(s): `backend/src/Api/Sesiones/SessionsController.cs` — satisface: FR-005
- [ ] **T017** Endpoint `POST /sessions/{token}/survey-responses` — archivo(s): `backend/src/Api/Sesiones/SessionsController.cs` — satisface: FR-005, FR-007, FR-008
- [ ] **T018 [P]** UI: runner del participante (embed del prototipo + tareas + encuesta) — archivo(s): `frontend/app/run/[token]/` — satisface: FR-001, FR-005, FR-021
- [ ] **T019** Captura de eventos de interacción sobre el embed, según resultado de T005 — archivo(s): `frontend/app/run/[token]/tracking.ts` — satisface: FR-006

## Motor de scoring (Fase A)

- [ ] **T020** Modelar CriterioConstruccion y PesoMetricaEjecucion versionados; seed con la rúbrica/ponderación base acordada — archivo(s): `backend/src/Domain/Scoring/` — satisface: FR-010, FR-011, FR-013
- [ ] **T021** Servicio de cálculo del score de construcción — archivo(s): `backend/src/Domain/Scoring/ScoreConstruccionCalculator.cs` — satisface: FR-010
- [ ] **T022** Servicio de normalización y ponderación del score de ejecución (tiempo, tasa de finalización, UMUX/UMUX-Lite, SEQ) — archivo(s): `backend/src/Domain/Scoring/ScoreEjecucionCalculator.cs` — satisface: FR-007, FR-008, FR-009, FR-011
- [ ] **T023** Servicio de score general (promedio construcción/ejecución) — archivo(s): `backend/src/Domain/Scoring/ScoreGeneralCalculator.cs` — satisface: FR-012
- [ ] **T024** Endpoint `GET /studies/{id}/scores` — archivo(s): `backend/src/Api/Scoring/ScoresController.cs` — satisface: FR-010, FR-011, FR-012
- [ ] **T025** Endpoints `GET/PUT /admin/scoring-config` (publica nueva versión) — archivo(s): `backend/src/Api/Scoring/ScoringConfigController.cs` — satisface: FR-013
- [ ] **T026 [P]** UI: panel de resultados del estudio con los 3 scores — archivo(s): `frontend/app/studies/[id]/results/` — satisface: FR-010, FR-011, FR-012

## Entrevista moderada por IA (Fase B)

- [ ] **T027** Modelar EntrevistaIA y MensajeEntrevista — archivo(s): `backend/src/Domain/Entrevistas/` — satisface: FR-014
- [ ] **T028** Orquestador de chat con Azure OpenAI, guía de tópicos como límite del prompt — archivo(s): `backend/src/Infrastructure/IA/EntrevistaOrchestrator.cs` — satisface: FR-014
- [ ] **T029** Integración de Azure AI Content Safety en cada turno — archivo(s): `backend/src/Infrastructure/IA/ContentSafetyFilter.cs` — satisface: FR-014, NFR-002
- [ ] **T030** Endpoint `POST /sessions/{token}/interview/messages` — archivo(s): `backend/src/Api/Sesiones/InterviewController.cs` — satisface: FR-014
- [ ] **T031 [P]** UI: chat de entrevista del lado del participante — archivo(s): `frontend/app/run/[token]/interview/` — satisface: FR-014
- [ ] **T032** Transcripción automática al finalizar la entrevista — archivo(s): `backend/src/Domain/Entrevistas/TranscripcionService.cs` — satisface: FR-015
- [ ] **T033** Resumen automático de hallazgos vía Azure OpenAI — archivo(s): `backend/src/Domain/Entrevistas/ResumenService.cs` — satisface: FR-016
- [ ] **T034 [P]** UI: debriefing — notas y etiquetas sobre la transcripción — archivo(s): `frontend/app/studies/[id]/interviews/[interviewId]/` — satisface: FR-015

## Insights y auditoría (Fase C)

- [ ] **T035** Modelar Hallazgo y Tag; indexar en Azure AI Search al crearse — archivo(s): `backend/src/Domain/Insights/` — satisface: FR-017
- [ ] **T036** Endpoint `GET /insights?query=&tags=`, `POST /insights/{id}/tags` — archivo(s): `backend/src/Api/Insights/InsightsController.cs` — satisface: FR-017
- [ ] **T037 [P]** UI: repositorio de insights con búsqueda por texto/etiqueta — archivo(s): `frontend/app/insights/` — satisface: FR-017
- [ ] **T038** Modelar RegistroAuditoria; registrar automáticamente cada acceso a datos de un participante — archivo(s): `backend/src/Domain/Auditoria/` — satisface: FR-020, NFR-002
- [ ] **T039** Endpoint `GET /admin/audit-log?participant_id=` — archivo(s): `backend/src/Api/Admin/AuditLogController.cs` — satisface: FR-020

## Notas de ejecución

- T005 (spike de captura) debe arrancar en paralelo a T001-T004; su resultado condiciona el alcance real de T019.
- T003 depende de que cumplimiento confirme la región Azure aprobada para PII de clientes; hasta entonces, desarrollar contra un Azure SQL de desarrollo sin datos reales.
- FR-020 queda pendiente de que se confirme el nombre del área/política de cumplimiento a referenciar — no bloquea T038/T039, solo la documentación de a qué política se alinean.
