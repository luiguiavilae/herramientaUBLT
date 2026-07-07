---
name: sdd
description: Aplica Spec-Driven Development (SDD) para construir una nueva herramienta o funcionalidad en este repo — primero especifica, luego planifica, desglosa en tareas y solo entonces implementa. Úsala cuando el usuario quiera crear una nueva herramienta (p. ej. algo tipo Maze o Hubble), pida "/sdd", "nueva spec", "spec-driven development", o describa una funcionalidad grande sin haber definido antes el qué y el por qué.
---

Estás aplicando Spec-Driven Development (SDD): el código no se escribe hasta que existe una especificación clara y un plan revisado. Esto evita construir la herramienta equivocada o descubrir requisitos ambiguos a mitad de la implementación.

**Convención de carpetas en este repo:**
- `specs/constitution.md` — principios de ingeniería del repo (se crea una sola vez, la primera vez que se usa esta skill si no existe).
- `specs/<NNN>-<slug>/spec.md` — qué y por qué de una herramienta/feature concreta.
- `specs/<NNN>-<slug>/plan.md` — cómo: arquitectura, stack, contratos.
- `specs/<NNN>-<slug>/tasks.md` — desglose ejecutable, ordenado por dependencias.

`NNN` es un número secuencial de 3 dígitos (001, 002, ...) y `slug` es un nombre corto en kebab-case (p. ej. `001-simulador-maze`). Usa las plantillas de `.claude/skills/sdd/templates/` como punto de partida para cada archivo — cópialas y complétalas, no las reescribas desde cero.

**Flujo (no te saltes fases; cada una es una puerta para la siguiente):**

1. **Constitución (una sola vez por repo).** Si `specs/constitution.md` no existe, créalo a partir de `templates/constitution-template.md` preguntando al usuario los principios no negociables del proyecto (seguridad, alcance de simulación vs. sistema real, simplicidad, testing). Si ya existe, sáltate este paso.

2. **Especificar (Specify).** Crea `specs/<NNN>-<slug>/spec.md` desde `templates/spec-template.md`. Enfócate en el QUÉ y el POR QUÉ, nunca en el CÓMO (sin stack técnico, sin nombres de librerías). Incluye requisitos funcionales numerados (FR-001, FR-002...) que sean verificables, y marca cualquier ambigüedad real con `[NEEDS CLARIFICATION: ...]` en vez de asumir.

3. **Aclarar (Clarify).** Si quedó algún `[NEEDS CLARIFICATION]`, o el pedido del usuario es ambiguo en alcance/usuarios/límites, usa `AskUserQuestion` para resolverlo antes de seguir. No avances a planificar con ambigüedades sin resolver — es la causa más común de retrabajo.

4. **Planificar (Plan).** Crea `plan.md` desde `templates/plan-template.md`: arquitectura, stack elegido y por qué, modelo de datos, contratos/interfaces (API, CLI, esquemas), riesgos y estrategia de pruebas. Cada decisión de plan debe trazarse a un requisito de `spec.md`. Si el plan revela que un requisito es inviable o contradictorio, vuelve a la spec y corrígela antes de continuar.

5. **Desglosar en tareas (Tasks).** Crea `tasks.md` desde `templates/tasks-template.md`: lista ordenada de tareas atómicas (T001, T002...), cada una con el archivo(s) que toca y el FR-xxx al que responde. Marca con `[P]` las que se pueden hacer en paralelo por no compartir archivos. No incluyas tareas que no se deriven de un requisito de la spec.

6. **Analizar consistencia (Analyze).** Antes de tocar código, revisa que spec/plan/tasks sean consistentes entre sí: ningún requisito sin tarea, ninguna tarea sin requisito, ningún término usado de forma distinta en los tres documentos. Reporta y corrige discrepancias antes de implementar.

7. **Implementar (Implement).** Ejecuta `tasks.md` en orden, marcando cada tarea como `[x]` al completarla. Si durante la implementación surge una necesidad no prevista en la spec, detente y actualiza la spec/plan en vez de improvisar silenciosamente.

8. **Verificar (Verify).** Al terminar, revisa cada criterio de aceptación de `spec.md` contra el resultado real. Si el proyecto tiene la skill `/verify`, invócala para probar el flujo de extremo a extremo antes de dar la tarea por terminada.

**Reglas generales:**
- No escribas código de implementación durante las fases 1-4; son de diseño y documentación.
- Si el usuario pide "solo implementa esto rápido" para algo pequeño y bien entendido, puedes proponer saltar directo a una spec mínima de una página en vez de las 4 fases completas — pero dilo explícitamente y deja que decida.
- Cada `spec.md` es la fuente de verdad de requisitos; el código y el plan se ajustan a ella, no al revés.
- Mantén los documentos cortos y concretos. Una spec de 3 páginas que nadie lee es peor que una de media página que se sigue.
