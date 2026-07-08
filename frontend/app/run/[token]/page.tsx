'use client';

import { useEffect, useMemo, useState } from 'react';
import { apiRequest } from '@/lib/apiClient';
import { Tarea } from '@/lib/types';
import { crearRegistradorDeEventos } from './tracking';

interface EstudioParticipante {
  id: string;
  tipo: string;
  titulo: string;
  tareas: Tarea[];
}

export default function RunnerPage({ params }: { params: { token: string } }) {
  const { token } = params;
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

  async function aceptarConsentimiento() {
    try {
      await apiRequest(`/sessions/${token}/consent`, { method: 'POST', body: { versionTexto: 'v1' }, skipAuth: true });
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

  return (
    <main>
      <h1>{estudio.titulo}</h1>
      <p>{tarea.enunciado}</p>
      <div>
        {/* El embed real del prototipo (p. ej. Figma) se integra aqui; ver spike T005 sobre captura de eventos. */}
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
