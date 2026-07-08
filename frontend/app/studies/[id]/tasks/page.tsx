'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/apiClient';
import { Estudio, Tarea } from '@/lib/types';

export default function EditorTareasPage({ params }: { params: { id: string } }) {
  const estudioId = params.id;
  const [estudio, setEstudio] = useState<Estudio | null>(null);
  const [enunciado, setEnunciado] = useState('');
  const [criterioExito, setCriterioExito] = useState('');
  const [tiempoObjetivoSeg, setTiempoObjetivoSeg] = useState(60);
  const [error, setError] = useState<string | null>(null);

  async function cargarEstudio() {
    const data = await apiRequest<Estudio>(`/studies/${estudioId}`);
    setEstudio(data);
  }

  useEffect(() => {
    cargarEstudio().catch((err) => setError(err.message));
  }, [estudioId]);

  async function agregarTarea() {
    setError(null);
    try {
      const orden = estudio?.tareas?.length ?? 0;
      await apiRequest<Tarea>(`/studies/${estudioId}/tasks`, {
        method: 'POST',
        body: { enunciado, criterioExito, tiempoObjetivoSeg, orden },
      });
      setEnunciado('');
      setCriterioExito('');
      setTiempoObjetivoSeg(60);
      await cargarEstudio();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo agregar la tarea');
    }
  }

  async function publicar() {
    setError(null);
    try {
      await apiRequest<Estudio>(`/studies/${estudioId}/publish`, { method: 'POST' });
      await cargarEstudio();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo publicar el estudio');
    }
  }

  if (!estudio) {
    return <main>Cargando...</main>;
  }

  return (
    <main>
      <h1>{estudio.titulo}</h1>
      <p>Estado: {estudio.estado}</p>

      <section>
        <h2>Tareas</h2>
        <ul>
          {estudio.tareas?.map((tarea) => (
            <li key={tarea.id}>
              {tarea.enunciado} — éxito: {tarea.criterioExito} — objetivo: {tarea.tiempoObjetivoSeg}s
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2>Agregar tarea</h2>
        <label htmlFor="enunciado">Enunciado</label>
        <input id="enunciado" value={enunciado} onChange={(e) => setEnunciado(e.target.value)} />

        <label htmlFor="criterioExito">Criterio de éxito</label>
        <input id="criterioExito" value={criterioExito} onChange={(e) => setCriterioExito(e.target.value)} />

        <label htmlFor="tiempoObjetivo">Tiempo objetivo (segundos)</label>
        <input
          id="tiempoObjetivo"
          type="number"
          min={1}
          value={tiempoObjetivoSeg}
          onChange={(e) => setTiempoObjetivoSeg(Number(e.target.value))}
        />

        {error && <p role="alert">{error}</p>}

        <button type="button" disabled={!enunciado || !criterioExito} onClick={agregarTarea}>
          Agregar tarea
        </button>
      </section>

      <button type="button" onClick={publicar}>
        Publicar estudio
      </button>
    </main>
  );
}
