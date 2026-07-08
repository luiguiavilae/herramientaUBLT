'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/apiClient';
import { Tarea } from '@/lib/types';
import { crearRegistradorDeEventos } from './tracking';

interface Prototipo {
  id: string;
  proveedor: string;
  urlEmbed: string;
}

interface EstudioParticipante {
  id: string;
  tipo: string;
  titulo: string;
  tareas: Tarea[];
  prototipos: Prototipo[];
}

function urlEmbedFigma(urlPrototipo: string): string {
  return `https://www.figma.com/embed?embed_host=herramientaublt&url=${encodeURIComponent(urlPrototipo)}`;
}

export default function RunnerPage({ params }: { params: { token: string } }) {
  const { token } = params;
  const router = useRouter();
  const [estudio, setEstudio] = useState<EstudioParticipante | null>(null);
  const [consentimientoDado, setConsentimientoDado] = useState(false);
  const [tareaActual, setTareaActual] = useState(0);
  const [inicioTarea, setInicioTarea] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const registrador = useMemo(() => crearRegistradorDeEventos(), []);

  useEffect(() => {
    apiRequest<EstudioParticipante>(`/sessions/${token}/study`, { skipAuth: true })
      .then(setEstudio)
      .catch((err) => setError(err.message));
  }, [token]);

  // Captura los eventos que Figma Embed Kit 2.0 envia por postMessage (ver
  // spike T005 en plan.md): NEW_STATE es confiable para reconstruir la ruta
  // de navegacion; MOUSE_PRESS_OR_RELEASE es best-effort para el heatmap de
  // clicks. Por ahora se guardan en memoria (registrador) para inspeccion —
  // persistirlos en RespuestaTarea.eventosRef queda como trabajo futuro.
  useEffect(() => {
    function alRecibirMensaje(event: MessageEvent) {
      if (event.origin !== 'https://www.figma.com') return;
      const data = event.data as { type?: string; data?: Record<string, unknown> };
      if (data?.type === 'NEW_STATE') {
        registrador.registrarNavegacion({ tareaActual, ...(data.data ?? {}) });
      } else if (data?.type === 'MOUSE_PRESS_OR_RELEASE') {
        registrador.registrarClick({ tareaActual, ...(data.data ?? {}) });
      }
    }
    window.addEventListener('message', alRecibirMensaje);
    return () => window.removeEventListener('message', alRecibirMensaje);
  }, [registrador, tareaActual]);

  async function aceptarConsentimiento() {
    try {
      await apiRequest(`/sessions/${token}/consent`, { method: 'POST', body: { versionTexto: 'v1' }, skipAuth: true });
      if (estudio?.tipo === 'ai_interview') {
        router.push(`/run/${token}/interview`);
        return;
      }
      setConsentimientoDado(true);
      setInicioTarea(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar el consentimiento');
    }
  }

  async function completarTarea(exito: boolean) {
    const tarea = estudio?.tareas[tareaActual];
    if (!tarea || inicioTarea === null) return;
    const tiempoSeg = Math.round((Date.now() - inicioTarea) / 1000);
    registrador.registrarNavegacion({ tareaId: tarea.id, exito });
    try {
      await apiRequest(`/sessions/${token}/task-responses`, {
        method: 'POST',
        body: { tareaId: tarea.id, tiempoSeg, exito },
        skipAuth: true,
      });
      setTareaActual((i) => i + 1);
      setInicioTarea(Date.now());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo registrar la respuesta');
    }
  }

  if (error) {
    return <main role="alert">{error}</main>;
  }
  if (!estudio) {
    return <main>Cargando...</main>;
  }
  if (!consentimientoDado) {
    return (
      <main>
        <h1>{estudio.titulo}</h1>
        <p>Antes de comenzar necesitamos tu consentimiento para participar en este estudio.</p>
        <button type="button" onClick={aceptarConsentimiento}>
          Acepto participar
        </button>
      </main>
    );
  }

  const tarea = estudio.tareas[tareaActual];
  if (!tarea) {
    return <main>Gracias por participar, el estudio ha finalizado.</main>;
  }

  const prototipo = estudio.prototipos?.[0];

  return (
    <main>
      <h1>{estudio.titulo}</h1>
      <p>{tarea.enunciado}</p>
      <div>
        {prototipo ? (
          prototipo.proveedor === 'figma' ? (
            <iframe
              title="Prototipo"
              style={{ border: '1px solid #ccc', width: '100%', height: '600px' }}
              src={urlEmbedFigma(prototipo.urlEmbed)}
              allowFullScreen
            />
          ) : (
            <iframe
              title="Prototipo"
              style={{ border: '1px solid #ccc', width: '100%', height: '600px' }}
              src={prototipo.urlEmbed}
            />
          )
        ) : (
          <p>Este estudio no tiene un prototipo asociado todavía.</p>
        )}
      </div>
      <button type="button" onClick={() => completarTarea(true)}>
        Completé la tarea
      </button>
      <button type="button" onClick={() => completarTarea(false)}>
        No pude completarla
      </button>
    </main>
  );
}
