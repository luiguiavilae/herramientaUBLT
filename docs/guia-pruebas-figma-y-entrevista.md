# Guía de pruebas: prototipo de Figma real + entrevista simulada con debriefing automático

Esta guía asume el modo demo (`DB_DRIVER=sqlite`, `AUTH_MODE=local`, `LLM_PROVIDER=rule-based`) — no necesitas Azure SQL, Entra ID ni Azure OpenAI para seguirla. Los comandos son para Linux/macOS con `bash` y `curl`; en Windows usa WSL o Git Bash.

## 0. Preparar el entorno

**Backend:**
```bash
cd backend
npm install          # si no lo hiciste ya
cp .env.example .env
npm run build
node dist/main.js    # queda escuchando en http://localhost:3000
```

**Frontend** (en otra terminal — el puerto 3001 evita chocar con el backend):
```bash
cd frontend
npm install
cp .env.example .env.local
PORT=3001 npm run dev   # queda escuchando en http://localhost:3001
```

Verifica que ambos arrancaron: `http://localhost:3000` debe responder algo (aunque sea un 404 de Nest) y `http://localhost:3001` debe mostrar la página de inicio.

> Nota: el frontend obtiene su token de acceso automáticamente contra el identity provider local (`/auth/dev-login`) la primera vez que llama a la API — no hay pantalla de login que completar a mano.

---

## Escenario A — Test de prototipo con un archivo de Figma real

### A.1 Conseguir el enlace del prototipo en Figma

1. Abre tu archivo en Figma (necesitas al menos un frame con un flujo de prototipo definido — conexiones entre pantallas).
2. Entra al modo *Present* (▶️ arriba a la derecha).
3. En la barra superior del modo Present, click en **Share** → **Copy link**.
4. Confirma que el archivo esté compartido como *"Anyone with the link can view"* — si es privado, el embed no cargará para el participante.
5. Guarda ese enlace, se ve algo así: `https://www.figma.com/proto/AbCdEfGh/Mi-Prototipo?node-id=1-2&starting-point-node-id=1%3A2`.

### A.2 Crear el estudio (como researcher)

```bash
BASE=http://localhost:3000
TOKEN=$(curl -s -X POST $BASE/auth/dev-login \
  -H 'Content-Type: application/json' \
  -d '{"sub":"researcher-1","roles":["researcher"]}' \
  | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')

ESTUDIO=$(curl -s -X POST $BASE/studies \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"tipo":"prototype_test","titulo":"Checkout nuevo","objetivo":"Validar el flujo de pago"}')
ESTUDIO_ID=$(echo "$ESTUDIO" | node -pe 'JSON.parse(require("fs").readFileSync(0)).id')
echo "Estudio: $ESTUDIO_ID"
```

O, en el navegador: entra a `http://localhost:3001/studies/new`, elige "Test de prototipo", completa título/objetivo y crea — te redirige al editor.

### A.3 Adjuntar el prototipo de Figma

Si vas por navegador: en `http://localhost:3001/studies/{ESTUDIO_ID}/tasks` pega tu enlace de Figma en el campo "Enlace del prototipo de Figma" y click en "Agregar prototipo".

Por API:
```bash
curl -s -X POST "$BASE/studies/$ESTUDIO_ID/prototypes" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"proveedor":"figma","urlEmbed":"PEGA_AQUI_TU_ENLACE_DE_FIGMA"}'
```

### A.4 Agregar al menos una tarea y publicar

```bash
curl -s -X POST "$BASE/studies/$ESTUDIO_ID/tasks" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{"enunciado":"Completa el proceso de pago","criterioExito":"Llega a la pantalla de éxito","tiempoObjetivoSeg":60,"orden":0}'

curl -s -X POST "$BASE/studies/$ESTUDIO_ID/publish" -H "Authorization: Bearer $TOKEN"
```

(En el navegador esto es agregar la tarea desde el mismo editor y darle "Publicar estudio".)

### A.5 Crear una sesión de participante y abrir el runner

```bash
SESION=$(curl -s -X POST $BASE/sessions \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"estudioId\":\"$ESTUDIO_ID\",\"participanteId\":\"participante-prueba-1\"}")
SESION_TOKEN=$(echo "$SESION" | node -pe 'JSON.parse(require("fs").readFileSync(0)).tokenAcceso')
echo "Abre esto en el navegador: http://localhost:3001/run/$SESION_TOKEN"
```

Abre esa URL en el navegador (como si fueras el participante, sin token de researcher). Deberías ver:
1. Pantalla de consentimiento → "Acepto participar".
2. Tu prototipo de Figma real, embebido en un iframe.
3. El enunciado de la tarea y los botones "Completé la tarea" / "No pude completarla".

Interactúa con el prototipo dentro del iframe y luego marca la tarea. Repite si agregaste más de una tarea.

**Para verificar la captura de eventos de Figma:** abre la consola del navegador (F12) antes de interactuar con el prototipo — el listener de `postMessage` está activo, pero de momento solo guarda los eventos en memoria (no se persisten todavía, ver limitaciones abajo). Si quieres verlos, puedes agregar temporalmente un `console.log` en `frontend/app/run/[token]/page.tsx` dentro del `alRecibirMensaje`.

### A.6 Ver los resultados

El cálculo de scores hoy **no es automático** (ver limitación #4 de la revisión final en `tasks.md`) — hay que dispararlo a mano con los insumos agregados:

```bash
curl -s -X POST "$BASE/studies/$ESTUDIO_ID/scores/recalculate" \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "puntajesConstruccion": [
      {"codigo":"C1","puntaje":4},{"codigo":"C2","puntaje":3},{"codigo":"C3","puntaje":4},
      {"codigo":"C4","puntaje":3},{"codigo":"C5","puntaje":3},{"codigo":"C6","puntaje":4}
    ],
    "metricas": {"tasaFinalizacionPct":100,"tiempoObjetivoSeg":60,"tiempoRealPromedioSeg":45,"umux":80,"seqPromedio":6}
  }'
```

Luego abre `http://localhost:3001/studies/{ESTUDIO_ID}/results` para ver los 3 scores.

---

## Escenario B — Entrevista simulada con debriefing automático

Usa el simulador de demo (`LLM_PROVIDER=rule-based`): sigue la guía de tópicos línea por línea, sin razonamiento adaptativo real — pero prueba genuinamente todo el pipeline (chat → transcripción → resumen → debriefing → repositorio de insights).

### B.1 Crear el estudio con guía de tópicos

Cada línea de `guiaTopicos` es un tema/pregunta que la IA hará en orden.

```bash
ESTUDIO2=$(curl -s -X POST $BASE/studies \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d '{
    "tipo":"ai_interview",
    "titulo":"Entrevista sobre onboarding",
    "guiaTopicos":"¿Cómo fue tu experiencia registrándote en la app?\n¿Qué parte del proceso te resultó más confusa?\n¿Qué cambiarías del flujo de registro?"
  }')
ESTUDIO2_ID=$(echo "$ESTUDIO2" | node -pe 'JSON.parse(require("fs").readFileSync(0)).id')
```

### B.2 Crear la sesión y abrir el runner

```bash
SESION2=$(curl -s -X POST $BASE/sessions \
  -H "Authorization: Bearer $TOKEN" -H 'Content-Type: application/json' \
  -d "{\"estudioId\":\"$ESTUDIO2_ID\",\"participanteId\":\"participante-entrevista-1\"}")
SESION2_TOKEN=$(echo "$SESION2" | node -pe 'JSON.parse(require("fs").readFileSync(0)).tokenAcceso')
echo "Abre esto en el navegador: http://localhost:3001/run/$SESION2_TOKEN"
```

Abre esa URL. Al aceptar el consentimiento, te redirige automáticamente a `/run/{token}/interview`, donde la IA ya te hizo la primera pregunta. Responde cada pregunta (cualquier texto sirve) hasta que aparezca "La entrevista ha finalizado."

Si prefieres simular todo por API en vez de por navegador:
```bash
curl -s $BASE/sessions/$SESION2_TOKEN/consent -X POST -H 'Content-Type: application/json' -d '{"versionTexto":"v1"}'
curl -s $BASE/sessions/$SESION2_TOKEN/interview > /dev/null   # inicia la entrevista
curl -s -X POST $BASE/sessions/$SESION2_TOKEN/interview/messages -H 'Content-Type: application/json' -d '{"texto":"Fue rápido pero pidió muchos datos"}'
curl -s -X POST $BASE/sessions/$SESION2_TOKEN/interview/messages -H 'Content-Type: application/json' -d '{"texto":"La verificación de identidad"}'
curl -s -X POST $BASE/sessions/$SESION2_TOKEN/interview/messages -H 'Content-Type: application/json' -d '{"texto":"Simplificaría ese paso"}'
```

### B.3 Ver el debriefing automático (transcripción + resumen)

Necesitas el `entrevistaId` (te lo devuelve cualquiera de las llamadas a `.../interview`):
```bash
ENTREVISTA_ID=$(curl -s $BASE/sessions/$SESION2_TOKEN/interview | node -pe 'JSON.parse(require("fs").readFileSync(0)).id')
echo "http://localhost:3001/studies/$ESTUDIO2_ID/interviews/$ENTREVISTA_ID"
```

Abre esa URL como researcher (el frontend ya adjunta el token automáticamente). Deberías ver la transcripción completa y el resumen generado automáticamente al finalizar la entrevista — ambos se generan solos, sin acción manual, apenas se completa el último tema.

### B.4 Agregar notas/etiquetas y buscarlas en el repositorio de insights

En la misma página de debriefing, en la sección "Notas y etiquetas": escribe una nota (p. ej. "Fricción fuerte en verificación de identidad") con etiquetas separadas por coma (p. ej. `onboarding, friccion`) y click en "Agregar nota".

Luego ve a `http://localhost:3001/insights` y busca por texto ("fricción") o por etiqueta ("onboarding") — tu nota debe aparecer.

### B.5 (Opcional) Confirmar que quedó auditado el acceso

Ver el debriefing como researcher registra un acceso auditado (no hay UI para esto todavía, solo API, rol `admin`):
```bash
ADMIN_TOKEN=$(curl -s -X POST $BASE/auth/dev-login -H 'Content-Type: application/json' -d '{"sub":"admin-1","roles":["admin"]}' | node -pe 'JSON.parse(require("fs").readFileSync(0)).accessToken')
curl -s "$BASE/admin/audit-log?participant_id=participante-entrevista-1" -H "Authorization: Bearer $ADMIN_TOKEN"
```

---

## Limitaciones conocidas mientras pruebas esto

- **Scores no automáticos** (ver A.6): hay que llamar a `recalculate` a mano; no hay botón en la UI todavía.
- **Captura de eventos de Figma solo en memoria del navegador**, no se persisten en `RespuestaTarea.eventosRef` todavía.
- **No hay UI para el audit-log** (`/admin/audit-log`), solo el endpoint — usar `curl` como en B.5.
- **La IA de la entrevista es un simulador basado en reglas**, no hace preguntas de seguimiento adaptativas reales — para eso hace falta `LLM_PROVIDER=azure-openai` (o `test-endpoint`, sin verificar aún, ver `plan.md`) con credenciales reales.
- Si algo falla con "no se pudo conectar" desde el frontend, confirma que `frontend/.env.local` tenga `NEXT_PUBLIC_API_URL=http://localhost:3000` y que el backend esté corriendo.
