'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/apiClient';

interface Mensaje {
  id: string;
  rol: 'participante' | 'ia';
  texto: string;
}

interface EntrevistaDetalle {
  id: string;
  estado: 'en_progreso' | 'finalizada';
  transcripcionRef: string | null;
  resumenIa: string | null;
  mensajes: Mensaje[];
}

export default function DebriefingPage({ params }: { params: { interviewId: string } }) {
  const { interviewId } = params;
  const [entrevista, setEntrevista] = useState<EntrevistaDetalle | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<EntrevistaDetalle>(`/interviews/${interviewId}`)
      .then(setEntrevista)
      .catch((err) => setError(err.message));
  }, [interviewId]);

  if (error) {
    return <main role="alert">{error}</main>;
  }
  if (!entrevista) {
    return <main>Cargando...</main>;
  }

  return (
    <main>
      <h1>Debriefing de entrevista</h1>
      <p>Estado: {entrevista.estado}</p>

      <section>
        <h2>Resumen (IA)</h2>
        <p>{entrevista.resumenIa ?? 'Aún no disponible — la entrevista no ha finalizado.'}</p>
      </section>

      <section>
        <h2>Transcripción</h2>
        <pre>{entrevista.transcripcionRef ?? entrevista.mensajes.map((m) => `${m.rol}: ${m.texto}`).join('\n')}</pre>
      </section>

      {/* Notas y etiquetas sobre la transcripción se agregan cuando exista el
          repositorio de insights (Fase C, entidades Hallazgo/Tag) — ver tasks.md. */}
    </main>
  );
}
