'use client';

import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/apiClient';
import { Scores } from '@/lib/types';

function formatScore(score: number | null): string {
  return score === null ? '—' : `${score.toFixed(1)} / 100`;
}

export default function ResultadosEstudioPage({ params }: { params: { id: string } }) {
  const estudioId = params.id;
  const [scores, setScores] = useState<Scores | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiRequest<Scores>(`/studies/${estudioId}/scores`)
      .then(setScores)
      .catch((err) => setError(err.message));
  }, [estudioId]);

  if (error) {
    return <main role="alert">{error}</main>;
  }
  if (!scores) {
    return <main>Cargando...</main>;
  }

  return (
    <main>
      <h1>Resultados del estudio</h1>
      <dl>
        <dt>Score de construcción</dt>
        <dd>{formatScore(scores.scoreConstruccion)}</dd>
        <dt>Score de ejecución</dt>
        <dd>{formatScore(scores.scoreEjecucion)}</dd>
        <dt>Score general</dt>
        <dd>{formatScore(scores.scoreGeneral)}</dd>
      </dl>
      <p>Rúbrica/ponderación usada: {scores.rubricaVersionId ?? 'aún no calculado'}</p>
    </main>
  );
}
