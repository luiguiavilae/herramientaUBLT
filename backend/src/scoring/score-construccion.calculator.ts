export interface PuntajeCriterio {
  codigo: string;
  puntaje: number;
}

export interface CriterioVigente {
  codigo: string;
  pesoMax: number;
}

/**
 * Score de construccion = (suma de puntajes obtenidos / suma de pesoMax vigente) * 100.
 */
export function calcularScoreConstruccion(
  puntajes: PuntajeCriterio[],
  criteriosVigentes: CriterioVigente[],
): number {
  if (criteriosVigentes.length === 0) {
    throw new Error('No hay criterios de construccion vigentes para calcular el score');
  }

  const pesoMaxTotal = criteriosVigentes.reduce((sum, criterio) => sum + criterio.pesoMax, 0);
  const puntajesPorCodigo = new Map(puntajes.map((p) => [p.codigo, p.puntaje]));

  const puntajeTotal = criteriosVigentes.reduce((sum, criterio) => {
    const puntaje = puntajesPorCodigo.get(criterio.codigo) ?? 0;
    const puntajeAcotado = Math.max(0, Math.min(puntaje, criterio.pesoMax));
    return sum + puntajeAcotado;
  }, 0);

  return (puntajeTotal / pesoMaxTotal) * 100;
}
