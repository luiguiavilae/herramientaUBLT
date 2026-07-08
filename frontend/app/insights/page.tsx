'use client';

import { useState } from 'react';
import { apiRequest } from '@/lib/apiClient';

interface Tag {
  id: string;
  nombre: string;
}

interface Hallazgo {
  id: string;
  estudioId: string;
  entrevistaId: string | null;
  texto: string;
  creadoPor: string;
  tags: Tag[];
}

export default function InsightsPage() {
  const [query, setQuery] = useState('');
  const [tags, setTags] = useState('');
  const [resultados, setResultados] = useState<Hallazgo[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [buscando, setBuscando] = useState(false);

  async function buscar() {
    setBuscando(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (query) params.set('query', query);
      if (tags) params.set('tags', tags);
      const data = await apiRequest<Hallazgo[]>(`/insights?${params.toString()}`);
      setResultados(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo buscar');
    } finally {
      setBuscando(false);
    }
  }

  return (
    <main>
      <h1>Repositorio de insights</h1>
      <p>Búsqueda por texto y por etiqueta (búsqueda simple, no semántica — ver plan.md).</p>

      <label htmlFor="query">Buscar por texto</label>
      <input id="query" value={query} onChange={(e) => setQuery(e.target.value)} />

      <label htmlFor="tags">Filtrar por etiquetas (separadas por coma)</label>
      <input id="tags" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="onboarding, friccion" />

      <button type="button" onClick={buscar} disabled={buscando}>
        {buscando ? 'Buscando...' : 'Buscar'}
      </button>

      {error && <p role="alert">{error}</p>}

      {resultados && (
        <ul>
          {resultados.map((h) => (
            <li key={h.id}>
              <p>{h.texto}</p>
              <p>
                Etiquetas: {h.tags.map((t) => t.nombre).join(', ') || '(sin etiquetas)'} — estudio {h.estudioId}
                {h.entrevistaId && ` — entrevista ${h.entrevistaId}`}
              </p>
            </li>
          ))}
          {resultados.length === 0 && <li>Sin resultados.</li>}
        </ul>
      )}
    </main>
  );
}
