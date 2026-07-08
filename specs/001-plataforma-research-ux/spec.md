# Spec: Plataforma de investigación UX (testing de prototipos + entrevistas con IA + insights)

**Estado:** Borrador
**Carpeta:** `specs/001-plataforma-research-ux/`

## Resumen

Herramienta interna que permite a researchers y a PMs/diseñadores sin training en investigación diseñar, ejecutar y analizar estudios de usabilidad sobre prototipos, conducir entrevistas moderadas por IA, y centralizar los hallazgos en un repositorio de insights buscable. Replica un subconjunto de capacidades de Maze (testing de prototipos) y Hubble (entrevistas, repositorio de insights).

## Motivación / Por qué

Hoy la validación de decisiones de diseño depende de herramientas externas o de procesos manuales lentos, y no puede usarse libremente con datos de clientes reales por restricciones de cumplimiento. Se necesita una herramienta interna que permita investigar rápido, sin depender de un researcher para cada estudio simple, y que mantenga los datos de participantes dentro del perímetro aprobado por BCP.

## Usuarios / actores

- **Researchers/UX**: diseñan estudios complejos, revisan y ajustan la rúbrica de scoring, hacen debriefing de entrevistas.
- **PMs / diseñadores sin training en research**: crean y corren estudios simples (test de prototipo, five-second test) sin asistencia de un researcher.
- **Participantes**: empleados internos de BCP o clientes reales que responden un test o una entrevista. No usan la herramienta para diseñar nada.

## Objetivos

- Crear y ejecutar tests de usabilidad no moderados sobre prototipos.
- Crear y ejecutar five-second tests.
- Conducir entrevistas moderadas por IA vía chat de texto.
- Calcular un score de usabilidad por estudio, combinando calidad de diseño de la prueba y resultado real con usuarios.
- Centralizar los hallazgos de todos los estudios en un repositorio de insights buscable.

## No-objetivos (fuera de alcance del v1)

- Card sorting y tree testing.
- Entrevistas por voz en tiempo real o por video asíncrono con IA (v1 es solo chat de texto).
- SDK de feedback continuo embebido dentro de otras apps (in-product).
- Reclutamiento pagado o panel externo de participantes.

## Requisitos funcionales

**Testing de prototipos**
- **FR-001**: El sistema debe permitir a un researcher o PM crear un estudio de tipo "test de prototipo", vinculando un prototipo y definiendo una o más tareas.
- **FR-002**: Cada tarea debe permitir definir: enunciado, criterio de éxito/fracaso, y un tiempo objetivo de referencia.
- **FR-003**: El sistema debe permitir asociar una encuesta simple (preguntas cerradas y/o abiertas) a un estudio.
- **FR-004**: El sistema debe permitir crear un estudio de tipo "five-second test": se muestra una pantalla del prototipo durante 5 segundos y luego se pregunta qué recordó el participante.
- **FR-005**: El sistema debe registrar, por cada sesión de un participante en un test de prototipo: tiempo total por tarea, éxito/fracaso según el criterio definido, y las respuestas de la encuesta asociada.
- **FR-006**: El sistema debe capturar las interacciones del participante sobre el prototipo (clicks y ruta seguida), en la medida en que la tecnología de prototipado usada lo permita, para generar un reporte tipo heatmap.

**Métricas y scoring**
- **FR-007**: El sistema debe permitir aplicar UMUX o UMUX-Lite como métrica de percepción de usabilidad en un estudio.
- **FR-008**: El sistema debe permitir aplicar SEQ (Single Ease Question) por tarea.
- **FR-009**: El sistema debe calcular la tasa de finalización por tarea, como el porcentaje de participantes que la completan con éxito según el criterio definido en FR-002.
- **FR-010**: El sistema debe calcular un "score de construcción" por estudio, evaluando el cumplimiento de la rúbrica de criterios de calidad de diseño de prueba vigente al momento de crear el estudio.
- **FR-011**: El sistema debe calcular un "score de ejecución" por estudio, combinando tiempo de tarea, tasa de finalización, percepción de usabilidad y SEQ, según la ponderación vigente.
- **FR-012**: El sistema debe calcular un "score general de usabilidad" por estudio, como el promedio del score de construcción y el score de ejecución.
- **FR-013**: Los criterios del score de construcción y los pesos del score de ejecución deben poder actualizarse sin requerir un despliegue de código, y cada estudio debe quedar trazado a la versión de la rúbrica/ponderación vigente cuando se calculó su score.

**Entrevistas e insights**
- **FR-014**: El sistema debe permitir crear un estudio de tipo "entrevista moderada por IA", donde un agente conversacional conduce la entrevista por chat de texto con preguntas de seguimiento adaptativas, a partir de una guía de tópicos definida por el researcher/PM.
- **FR-015**: El sistema debe transcribir automáticamente cada entrevista y permitir agregar notas y etiquetas sobre la transcripción (debriefing).
- **FR-016**: El sistema debe generar automáticamente un resumen de hallazgos por entrevista/estudio.
- **FR-017**: El sistema debe centralizar los hallazgos etiquetados de todos los estudios en un repositorio de insights, buscable por texto y por etiqueta.

**Participantes**
- **FR-018**: El sistema debe permitir dar de alta participantes empleados internos de BCP y participantes clientes reales, capturando su consentimiento antes de iniciar cualquier sesión.
- **FR-019**: El sistema debe registrar un historial de qué participante tomó parte en qué estudio.
- **FR-020**: El sistema debe registrar de forma auditable todo acceso a datos de un participante identificado, en particular cuando se trate de un cliente real.
- **FR-021**: El acceso de un participante a una sesión de estudio no debe requerir una cuenta persistente; debe bastar un enlace de acceso de un solo uso.
- **FR-022**: Tanto researchers/UX como PMs/diseñadores sin training en investigación deben poder crear y correr un estudio sin asistencia de un tercero.

## Requisitos no funcionales

- **NFR-001**: Toda sesión con un participante (empleado o cliente) debe crearse solo tras un consentimiento explícito y registrado.
- **NFR-002**: El procesamiento por IA (moderación de entrevista, transcripción, resumen, scoring) sobre datos de participantes debe ocurrir únicamente dentro de proveedores de IA aprobados para datos con PII por el área de cumplimiento de BCP.
- **NFR-003**: El sistema debe soportar el volumen esperado de uso interno de un equipo de producto (decenas de estudios concurrentes, no miles) sin requerir una arquitectura de alta escala desde el v1.

## Escenarios / historias de usuario

### Escenario 1: Test de prototipo no moderado
- **Dado** que un researcher crea un estudio de tipo test de prototipo con 3 tareas, cada una con criterio de éxito y tiempo objetivo
- **Cuando** un participante completa el estudio a través de su enlace de acceso
- **Entonces** el sistema registra tiempo, éxito/fracaso y respuestas de encuesta de esa sesión, y actualiza el score de ejecución del estudio

### Escenario 2: Entrevista moderada por IA
- **Dado** que un researcher define una guía de tópicos para una entrevista moderada por IA
- **Cuando** un participante inicia la entrevista desde su enlace de acceso
- **Entonces** la IA conduce la conversación por chat con preguntas de seguimiento basadas en las respuestas del participante, y al finalizar el sistema genera transcripción y resumen de hallazgos

### Escenario 3: Actualización de la rúbrica de scoring
- **Dado** que el equipo decide cambiar los pesos del score de ejecución
- **Cuando** un administrador actualiza la ponderación vigente
- **Entonces** los estudios ya calculados conservan el score con la ponderación anterior, y los estudios nuevos usan la ponderación actualizada

## Criterios de aceptación

- [ ] Un researcher o PM puede crear, publicar y compartir el enlace de un test de prototipo con al menos 1 tarea, sin ayuda técnica.
- [ ] Un participante puede completar un test de prototipo desde el enlace sin necesidad de crear una cuenta.
- [ ] El sistema calcula y muestra el score de construcción, el score de ejecución y el score general de un estudio una vez que tiene al menos 1 respuesta de sesión.
- [ ] Un researcher puede conducir una entrevista moderada por IA de principio a fin y obtener una transcripción y un resumen automático.
- [ ] Los hallazgos etiquetados de al menos 2 estudios distintos son encontrables desde el repositorio de insights por texto o por etiqueta.
- [ ] Ningún dato de un participante queda accesible sin un registro de consentimiento asociado.

## Preguntas abiertas

- **[RESUELTO - FR-006]**: el spike técnico (ver `plan.md`) confirmó que la ruta entre pantallas y el tiempo por tarea se pueden capturar de forma confiable; el heatmap de clicks pixel-perfect depende de una API de Figma que en la práctica devuelve nulos en varios casos, así que queda como best-effort, no garantizado.
- **[NEEDS CLARIFICATION - FR-020]**: nombre exacto del área/política de cumplimiento de BCP a la que debe alinearse el control de auditoría de acceso a PII.
