'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/apiClient';

interface Mensaje {
  id: string;
  rol: 'participante' | 'ia';
  texto: string;
}

interface EntrevistaEstado {
  id: string;
  estado: 'en_progreso' | 'finalizada';
  mensajes: Mensaje[];
}

export default function EntrevistaPage({ params }: { params: { token: string } }) {
  const { token } = params;
  const [entrevista, setEntrevista] = useState<EntrevistaEstado | null>(null);
  const [respuesta, setRespuesta] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<EntrevistaEstado>(`/sessions/${token}/interview`, { skipAuth: true })
      .then(setEntrevista)
      .catch((err) => setError(err.message));
  }, [token]);

  async function enviarRespuesta() {
    if (!respuesta.trim()) return;
    setEnviando(true);
    setError(null);
    try {
      const mensajeIa = await apiRequest<{ texto: string; finalizada: boolean }>(
        `/sessions/${token}/interview/messages`,
        { method: 'POST', body: { texto: respuesta }, skipAuth: true },
      );
      setEntrevista((prev) =>
        prev
          ? {
              ...prev,
              estado: mensajeIa.finalizada ? 'finalizada' : 'en_progreso',
              mensajes: [
                ...prev.mensajes,
                { id: `local-${Date.now()}-p`, rol: 'participante', texto: respuesta },
                { id: `local-${Date.now()}-ia`, rol: 'ia', texto: mensajeIa.texto },
              ],
            }
          : prev,
      );
      setRespuesta('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo enviar la respuesta');
    } finally {
      setEnviando(false);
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
      <h1>Entrevista</h1>
      <ul>
        {entrevista.mensajes.map((m) => (
          <li key={m.id}>
            <strong>{m.rol === 'ia' ? 'Entrevistador' : 'Tú'}:</strong> {m.texto}
          </li>
        ))}
      </ul>

      {entrevista.estado === 'finalizada' ? (
        <p>La entrevista ha finalizado. ¡Gracias por participar!</p>
      ) : (
        <div>
          <label htmlFor="respuesta">Tu respuesta</label>
          <textarea id="respuesta" value={respuesta} onChange={(e) => setRespuesta(e.target.value)} />
          {error && <p role="alert">{error}</p>}
          <button type="button" disabled={!respuesta.trim() || enviando} onClick={enviarRespuesta}>
            {enviando ? 'Enviando...' : 'Enviar respuesta'}
          </button>
        </div>
      )}
    </main>
  );
}
