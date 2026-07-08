# Constitución del repo

Principios no negociables para cualquier herramienta construida en este repositorio. Toda spec y plan debe respetarlos; si un requisito los contradice, se ajusta el requisito, no la constitución.

## Principios

1. **Cumplimiento externo sobre PII, no reinventado aquí** — el manejo de datos personales de clientes reales sigue el proceso/política de cumplimiento ya existente en BCP; ninguna spec o plan redefine reglas de privacidad por su cuenta. Ningún dato de cliente sale del perímetro aprobado (p. ej. Azure OpenAI dentro del tenant de BCP); nunca se procesan datos reales de clientes en servicios públicos no aprobados.
2. **Reglas de negocio como datos configurables, no como constantes de código** — criterios de scoring, rúbricas, pesos y umbrales se modelan como configuración versionada en base de datos, editable sin desplegar código, con trazabilidad de qué versión se usó para puntuar cada estudio.
3. **Simplicidad y alcance acotado por versión** — cada versión (v1, v2...) tiene un alcance funcional explícito acordado antes de especificar; no se construyen abstracciones ni configuración para capacidades de una versión futura que aún no fue aprobada.
4. **Trazabilidad y auditoría de acceso a datos sensibles** — todo acceso a datos de participantes (especialmente clientes reales) y toda ejecución de IA sobre esos datos queda registrado y es auditable.
5. **Testing obligatorio en lógica no trivial** — toda pieza con lógica de negocio no trivial (en particular el motor de scoring de usabilidad y la orquestación de la entrevista con IA) lleva pruebas automatizadas antes de considerarse terminada.

## Alcance

Herramienta interna de investigación de usuarios (UX/product research) para BCP, que replica un subconjunto de capacidades de plataformas como Maze y Hubble: testing de prototipos/usabilidad, entrevistas moderadas y repositorio de insights. No es un sistema transaccional ni ejecuta acciones reales sobre cuentas o productos bancarios de clientes — solo los usa como participantes de investigación bajo consentimiento.

## Cómo se revisa

Cualquier cambio a esta constitución se discute explícitamente con el equipo antes de aplicarse; no se modifica de forma incidental dentro de la spec de una feature.
