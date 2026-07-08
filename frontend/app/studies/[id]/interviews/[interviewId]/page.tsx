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

interface Tag {
  id: string;
  nombre: string;
}

interface Hallazgo {
  id: string;
  texto: string;
  tags: Tag[];
}

export default function DebriefingPage({ params }: { params: { id: string; interviewId: string } }) {
  const { id: estudioId, interviewId } = params;
  const [entrevista, setEntrevista] = useState<EntrevistaDetalle | null>(null);
  const [hallazgos, setHallazgos] = useState<Hallazgo[]>([]);
  const [notaTexto, setNotaTexto] = useState('');
  const [notaTags, setNotaTags] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function cargarHallazgos() {
    const data = await apiRequest<Hallazgo[]>(`/insights?entrevistaId=${interviewId}`);
    setHallazgos(data);
  }

  useEffect(() => {
    apiRequest<EntrevistaDetalle>(`/interviews/${interviewId}`)
      .then(setEntrevista)
      .catch((err) => setError(err.message));
    cargarHallazgos().catch((err) => setError(err.message));
  }, [interviewId]);

  async function agregarNota() {
    if (!notaTexto.trim()) return;
    setError(null);
    try {
      const tags = notaTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      await apiRequest('/insights', {
        method: 'POST',
        body: { estudioId, entrevistaId: interviewId, texto: notaTexto, tags },
      });
      setNotaTexto('');
      setNotaTags('');
      await cargarHallazgos();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar la nota');
    }
  }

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

      <section>
        <h2>Notas y etiquetas</h2>
        <ul>
          {hallazgos.map((h) => (
            <li key={h.id}>
              {h.texto} — {h.tags.map((t) => t.nombre).join(', ') || '(sin etiquetas)'}
            </li>
          ))}
          {hallazgos.length === 0 && <li>Todavía no hay notas.</li>}
        </ul>

        <label htmlFor="notaTexto">Nueva nota</label>
        <textarea id="notaTexto" value={notaTexto} onChange={(e) => setNotaTexto(e.target.value)} />

        <label htmlFor="notaTags">Etiquetas (separadas por coma)</label>
        <input id="notaTags" value={notaTags} onChange={(e) => setNotaTags(e.target.value)} placeholder="onboarding, friccion" />

        <button type="button" disabled={!notaTexto.trim()} onClick={agregarNota}>
          Agregar nota
        </button>
      </section>
    </main>
  );
}
