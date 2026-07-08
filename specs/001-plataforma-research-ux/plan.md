# Plan: Plataforma de investigación UX (testing de prototipos + entrevistas con IA + insights)

**Spec relacionada:** `specs/001-plataforma-research-ux/spec.md`

## Contexto técnico

- **Stack:** Frontend React + TypeScript (Next.js) con Fluent UI; backend NestJS (Node.js + TypeScript) con TypeORM; base de datos relacional Azure SQL Database; búsqueda/repositorio de insights en Azure AI Search; almacenamiento de grabaciones/eventos en Azure Blob Storage; IA en Azure OpenAI (dentro del tenant de BCP) + Azure AI Content Safety.
- **Restricciones (de la constitución y del NFR-002):** ningún dato de participante con PII sale del perímetro de IA aprobado por BCP; toda regla de scoring es configuración versionada, no código; v1 no requiere arquitectura de alta escala (NFR-003).

## Modo demo vs. modo real

Aprovisionar Azure SQL y registrar la app en el Entra ID de BCP son pasos con dependencias externas (aprobación de infra/seguridad) que no bloquean demostrar que el resto del sistema funciona. Por eso el código soporta dos modos, elegidos por variables de entorno — **la lógica de negocio (entidades, servicios, guards, motor de scoring) es exactamente la misma en ambos modos**, solo cambia de dónde vienen los datos/credenciales:

| Dependencia real | Sustituto de demo | Cómo se activa |
|---|---|---|
| Azure SQL Database | SQLite (archivo local, vía TypeORM) | `DB_DRIVER=sqlite` (backend, valor por defecto) |
| Entra ID (tenant/app registration de BCP) | Identity provider local (`LocalIdpService`): firma JWT con una clave RSA generada en memoria al arrancar, mismo formato de claims (`sub`, `roles`) que Entra ID | `AUTH_MODE=local` (backend y frontend, valor por defecto) |
| Login de researcher/PM vía MSAL | `POST /auth/dev-login` — recibe `{sub, roles}` y devuelve un token válido; se autodeshabilita (403) si `AUTH_MODE != local` | El frontend lo llama automáticamente (`frontend/src/lib/devAuth.ts`) mientras `NEXT_PUBLIC_AUTH_MODE=local` |
| Azure OpenAI (moderación de entrevista + resumen, FR-014/FR-016) | `RuleBasedInterviewProvider`: sigue la guía de tópicos línea por línea sin preguntas de seguimiento adaptativas reales; genera un resumen por plantilla, no por IA | `LLM_PROVIDER=rule-based` (backend, valor por defecto). `LLM_PROVIDER=azure-openai` usa `AzureOpenAiInterviewProvider` (SDK oficial) con `AZURE_OPENAI_ENDPOINT/API_KEY/DEPLOYMENT/API_VERSION`. `LLM_PROVIDER=test-endpoint` usa `TestLlmEndpointProvider`, un wrapper propio (no SDK oficial) para el endpoint POC "Test LLM" compartido por el equipo, sin API key, en `TEST_LLM_ENDPOINT_URL` |
| Azure AI Content Safety (FR-014, NFR-002) | `BasicContentSafetyChecker`: bloquea números largos (posible cuenta/documento) y algunas palabras sensibles por lista fija, no clasificación de toxicidad real | `CONTENT_SAFETY_PROVIDER=basic` (valor por defecto). `CONTENT_SAFETY_PROVIDER=azure` usa `AzureContentSafetyChecker` con `AZURE_CONTENT_SAFETY_ENDPOINT/API_KEY` |
| Azure AI Search (repositorio de insights, FR-017) | Búsqueda SQL simple (`LIKE` sobre `Hallazgo.texto` + join con `Tag`) directamente en Azure SQL/SQLite, sin motor de búsqueda separado. No hace búsqueda semántica ni ranking por relevancia | Siempre activo en `InsightsService` — no hay bandera de entorno; para pasar a Azure AI Search en el futuro habría que reemplazar la implementación de `buscar()` por una llamada al índice, sin cambiar el contrato del endpoint |

Verificado en vivo (no solo con tests unitarios): arrancar el backend con este modo, y por HTTP real — crear estudio, agregar tarea, publicar, crear sesión, registrar consentimiento, registrar respuesta de tarea, recalcular y leer scores — igual que rechazar correctamente una petición sin token (401), con rol no autorizado (403), y una respuesta de sesión sin consentimiento previo (403, NFR-001). Para la Fase B: crear un estudio `ai_interview` con guía de tópicos, la entrevista arranca sola con la primera pregunta, avanza tópico por tópico con cada respuesta del participante, finaliza generando transcripción + resumen automáticamente, rechaza continuar una entrevista finalizada (400), y el guardrail de Content Safety bloquea un mensaje con datos sensibles antes de llegar al proveedor de IA.

**Nota sobre `TestLlmEndpointProvider` (endpoint POC "Test LLM"):** el proxy de red del entorno de build bloquea por política de la organización la salida hacia `*.azurewebsites.net` (confirmado: `curl`/`fetch` reciben 403 del proxy, no un error del código). Se pudo verificar en vivo que el wiring hace la llamada real y maneja el fallo de forma controlada (error 500 limpio, sin caer el proceso) — de hecho, así se encontró y corrigió un bug real: `EntrevistasModule` no importaba `AuthModule`, y `EntrevistasController` (que usa el guard de auth) fallaba al arrancar. Lo que **no** se pudo verificar en este entorno es que el parseo de la respuesta sea correcto contra el endpoint real — se armó de forma defensiva (interpreta JSON con las formas más comunes o, si no es JSON, usa el cuerpo crudo como texto, según lo que se veía en una captura de Postman) pero falta confirmarlo corriendo la app en un entorno con acceso a ese host.

**Checklist de regularización** (cuando Azure SQL y el Entra ID de BCP estén aprovisionados):
1. Backend: `DB_DRIVER=mssql` + completar `DB_HOST/DB_USERNAME/DB_PASSWORD/DB_NAME` reales; correr con `DB_SYNCHRONIZE=false` y usar migraciones de TypeORM en vez de sync automático.
2. Backend: `AUTH_MODE=entra-id` + `ENTRA_TENANT_ID`/`ENTRA_CLIENT_ID` reales de la app registration de BCP.
3. Frontend: `NEXT_PUBLIC_AUTH_MODE=entra-id` + variables de Entra ID; esto hace que `apiClient` deje de llamar a `/auth/dev-login` (que además ya estaría rechazando peticiones por el paso 2).
4. Eliminar o mantener deshabilitado `LocalAuthController`/`LocalIdpService` en el despliegue real — el código ya se autodeshabilita con `AUTH_MODE != local`, pero no deben quedar accesibles en un ambiente con datos reales de clientes (principio 1 de la constitución).
5. Backend: `LLM_PROVIDER=azure-openai` + credenciales reales de Azure OpenAI; `CONTENT_SAFETY_PROVIDER=azure` + credenciales reales de Azure AI Content Safety.
6. Si el volumen de hallazgos crece más allá de lo que una búsqueda `LIKE` puede sostener con buena latencia, evaluar migrar `InsightsService.buscar()` a Azure AI Search (búsqueda semántica) — no es urgente para el v1.
7. Re-ejecutar el smoke test end-to-end contra la infraestructura real antes de considerar la migración completa.

## Arquitectura

```
Frontend (Next.js)
  → Servicio de Estudios       (FR-001..004, FR-022)
  → Servicio de Sesiones       (FR-005, FR-006, FR-021)
  → Motor de Scoring           (FR-007..013)
  → Servicio de Entrevista IA  (FR-014, vía Azure OpenAI)
  → Servicio de Insights       (FR-015..017, vía Azure AI Search)
  → Servicio de Participantes  (FR-018, FR-019)
  → Auditoría                  (FR-020, NFR-002)
        ↓
Azure SQL DB · Azure AI Search · Azure Blob Storage · Azure OpenAI + Content Safety
Autenticación: Entra ID (researchers/PMs) · enlace de un solo uso (participantes)
```

## Modelo de datos

**Estudio** `(id, tipo: prototype_test|five_second_test|ai_interview, titulo, objetivo, estado, creado_por, rubrica_version_id, ponderacion_version_id, score_construccion, score_ejecucion, score_general)`

**Tarea** `(id, estudio_id, enunciado, criterio_exito, tiempo_objetivo_seg, orden)`

**PrototipoRef** `(id, estudio_id, proveedor, url_embed)`

**PreguntaEncuesta** `(id, estudio_id, tipo: cerrada|abierta|umux|umux_lite|seq, texto)`

**Participante** `(id, tipo: empleado|cliente, datos_contacto_cifrados)`

**Consentimiento** `(id, participante_id, estudio_id, fecha, version_texto)`

**Sesion** `(id, estudio_id, participante_id, token_acceso, consentimiento_id, fecha_inicio, fecha_fin)`

**RespuestaTarea** `(id, sesion_id, tarea_id, tiempo_seg, exito: bool, eventos_ref)`

**RespuestaEncuesta** `(id, sesion_id, pregunta_id, valor)`

**EntrevistaIA** `(id, estudio_id, sesion_id, guia_topicos, transcripcion_ref, resumen_ia, estado)`

**MensajeEntrevista** `(id, entrevista_id, rol: participante|ia, texto, timestamp)`

**Hallazgo** `(id, estudio_id, entrevista_id?, texto, tags[], creado_por)`

**CriterioConstruccion** *(versionado)* `(id, version, nombre, descripcion, peso_max, vigente_desde, vigente_hasta)`

**PesoMetricaEjecucion** *(versionado)* `(id, version, metrica, peso, formula_normalizacion, vigente_desde, vigente_hasta)`

**RegistroAuditoria** `(id, usuario_id, participante_id, accion, timestamp, detalle)`

## Contratos / interfaces (REST, alto nivel)

- `POST /studies`, `GET /studies/{id}`, `PATCH /studies/{id}`, `POST /studies/{id}/publish`
- `POST /studies/{id}/tasks`, `PATCH /tasks/{id}`
- `POST /studies/{id}/survey-questions`
- `POST /studies/{id}/prototypes` (asocia un prototipo, p. ej. un enlace de Figma — faltaba, encontrado en la revisión final)
- `POST /sessions` (genera token de acceso) · `GET /sessions/{token}` (vista del participante) · `GET /sessions/{token}/study` (contenido del estudio visible para el participante: tareas, prototipo, encuesta — sin exponer el endpoint interno `/studies/{id}` que requiere rol researcher/pm)
- `POST /sessions/{token}/consent`
- `POST /sessions/{token}/task-responses` · `POST /sessions/{token}/survey-responses`
- `GET /sessions/{token}/interview` (inicia la entrevista si no existe, o la retoma) · `POST /sessions/{token}/interview/messages` (turno de chat con la IA)
- `GET /interviews/{id}` (vista de debriefing para researcher/pm, guardado — no requiere el token del participante)
- `GET /studies/{id}/scores` · `POST /studies/{id}/scores/recalculate` (dispara el cálculo con los insumos agregados de las sesiones; sin este endpoint, `GET` no tendría nada que devolver la primera vez)
- `POST /insights` (crea un hallazgo, con tags opcionales — no estaba en el plan original, necesario para poder alimentar el repositorio) · `GET /insights?query=&tags=&entrevistaId=` · `POST /insights/{id}/tags`
- `GET /admin/scoring-config` · `PUT /admin/scoring-config` (publica nueva versión de rúbrica/ponderación)
- `GET /admin/audit-log?participant_id=`

## Trazabilidad a requisitos

| Decisión de diseño | Requisito(s) que satisface |
|---|---|
| Servicio de Estudios (CRUD studies/tasks/surveys) | FR-001, FR-002, FR-003, FR-004, FR-022 |
| Servicio de Sesiones + captura de eventos | FR-005, FR-006, FR-021 |
| Motor de scoring + config versionada (Criterio/Peso) | FR-007, FR-008, FR-009, FR-010, FR-011, FR-012, FR-013 |
| Servicio de Entrevista IA (Azure OpenAI, chat) | FR-014 |
| Transcripción + resumen automático (Azure OpenAI) | FR-015, FR-016 |
| Servicio de Insights (búsqueda SQL simple sobre Hallazgo/Tag) | FR-015 (notas/etiquetas), FR-017 |
| Servicio de Participantes + Consentimiento | FR-018, FR-019, NFR-001 |
| RegistroAuditoria (registrado explícitamente en `GET /interviews/{id}`, el único punto hoy donde un researcher accede a datos identificados de un participante) | FR-020, NFR-002 |
| Enlace de acceso de un solo uso (sin cuenta) | FR-021 |
| Entra ID + roles researcher/PM | FR-022 |

## Riesgos y alternativas consideradas

- **Resuelto (spike T005) — captura de clicks/ruta sobre el embed de Figma (FR-006):** Figma Embed Kit 2.0 sí expone eventos de navegación (`NEW_STATE`/`PRESENTED_NODE_CHANGING`, con IDs de frame/nodo y timestamp) de forma confiable — suficiente para reconstruir la ruta entre pantallas y el tiempo por tarea. También expone un evento `MOUSE_PRESS_OR_RELEASE` con coordenadas de click relativas al frame (`nearestScrollingFrameMousePosition` + `nearestScrollingFrameOffset`), pero de forma **no confiable**: hay reportes documentados de la propia comunidad de Figma de que estas coordenadas vuelven `null` en varios prototipos aunque deberían poblarse ([Figma Forum](https://forum.figma.com/ask-the-community-7/embed-kit-2-0-mouse-press-or-release-returns-null-positions-36790)). **Decisión:** el v1 implementa la ruta/tiempo por tarea (confiable) como base del reporte; el heatmap de clicks se captura en modo best-effort usando `MOUSE_PRESS_OR_RELEASE` y se degrada con normalidad (sin heatmap, solo ruta) cuando la posición vuelve null — no se bloquea el desarrollo esperando una API más confiable. FR-006 en `spec.md` se mantiene igual ("en la medida en que la tecnología lo permita"); ya no es una pregunta abierta.
- **Riesgo:** región de Azure para alojar PII de clientes reales aún no confirmada con cumplimiento (no hay región Azure en Perú). — **Mitigación:** validar con el área de cumplimiento antes de aprovisionar infraestructura; no bloquea el desarrollo en un entorno de prueba sin datos reales.
- **Riesgo:** uso de Azure OpenAI en conversaciones con clientes reales puede requerir una aprobación de seguridad adicional a la de uso interno. — **Mitigación:** habilitar Azure AI Content Safety desde el diseño y validar el flujo de aprobación en paralelo al desarrollo de Fase B.
- **Riesgo:** una IA moderando una entrevista con un cliente real puede desviarse del tema o generar respuestas inapropiadas. — **Mitigación:** guía de tópicos como límite duro del prompt, Content Safety en cada turno, posibilidad de que un researcher intervenga/cierre la sesión en vivo.
- **Alternativa descartada:** backend en .NET 8 — se consideró primero por su integración madura con Entra ID y Azure OpenAI en un contexto bancario, pero el entorno de desarrollo usado para construir el v1 no tiene SDK de .NET disponible ni instalable, lo que impedía compilar y testear el código a medida que se escribía. Se optó por NestJS (Node.js + TypeScript), que también integra bien con Entra ID (MSAL) y Azure OpenAI, permite verificación inmediata (build/test reales), y unifica el lenguaje con el frontend (Next.js). Si en el futuro se dispone de un entorno con .NET SDK, esta decisión puede revisarse — no es un rechazo técnico de .NET, sino una restricción de la herramienta de construcción usada.

## Estrategia de pruebas

- **Unitarias:** motor de scoring — normalización de cada métrica, combinación ponderada, versionado de rúbrica/ponderación (crítico por el principio de constitución sobre reglas de negocio configurables).
- **Integración:** flujo completo estudio → sesión → respuestas → cálculo de score; flujo de entrevista IA → transcripción → resumen.
- **Contrato:** el servicio de Entrevista IA respeta la guía de tópicos y no genera contenido bloqueado por Content Safety (casos de prueba adversariales).
- **UAT manual:** un PM sin training en research crea y publica un estudio simple sin asistencia, validando FR-022 y el primer criterio de aceptación de la spec.

## Fases de entrega

1. **Fase A — Núcleo de testing:** Estudios, tareas, sesiones, encuestas, SEQ/UMUX, scoring (construcción + ejecución + general), enlace de acceso sin cuenta. Cubre FR-001 a FR-013, FR-018, FR-019, FR-021, FR-022.
2. **Fase D — Spike de captura (en paralelo a Fase A):** validar viabilidad de heatmap/clicks sobre el prototipo elegido; ajusta el alcance real de FR-006.
3. **Fase B — Entrevista moderada por IA:** chat con guía de tópicos, transcripción, resumen automático, debriefing. Cubre FR-014, FR-015, FR-016.
4. **Fase C — Insights y auditoría:** repositorio buscable por texto/etiqueta, registro auditable de acceso a PII. Cubre FR-017, FR-020, NFR-002.
