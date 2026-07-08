'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiRequest } from '@/lib/apiClient';
import { Estudio, TipoEstudio } from '@/lib/types';

const TIPOS: { value: TipoEstudio; label: string }[] = [
  { value: 'prototype_test', label: 'Test de prototipo' },
  { value: 'five_second_test', label: 'Five-second test' },
];

export default function NuevoEstudioPage() {
  const router = useRouter();
  const [tipo, setTipo] = useState<TipoEstudio>('prototype_test');
  const [titulo, setTitulo] = useState('');
  const [objetivo, setObjetivo] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function crearEstudio() {
    setEnviando(true);
    setError(null);
    try {
      const estudio = await apiRequest<Estudio>('/studies', {
        method: 'POST',
        body: { tipo, titulo, objetivo: objetivo || undefined },
      });
      router.push(`/studies/${estudio.id}/tasks`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo crear el estudio');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main>
      <h1>Nuevo estudio</h1>
      <label htmlFor="tipo">Tipo de estudio</label>
      <select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value as TipoEstudio)}>
        {TIPOS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      <label htmlFor="titulo">Título</label>
      <input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={200} />

      <label htmlFor="objetivo">Objetivo (qué decisión busca validar)</label>
      <textarea id="objetivo" value={objetivo} onChange={(e) => setObjetivo(e.target.value)} maxLength={1000} />

      {error && <p role="alert">{error}</p>}

      <button type="button" disabled={!titulo || enviando} onClick={crearEstudio}>
        {enviando ? 'Creando...' : 'Crear estudio'}
      </button>
    </main>
  );
}
