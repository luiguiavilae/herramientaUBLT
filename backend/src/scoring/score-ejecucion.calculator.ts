import { MetricaEjecucion } from './entities/peso-metrica-ejecucion.entity';

export interface MetricasEjecucionInput {
  tasaFinalizacionPct: number;
  tiempoObjetivoSeg: number;
  tiempoRealPromedioSeg: number;
  umux?: number;
  umuxLite?: number;
  seqPromedio: number;
}

export interface PesoVigente {
  metrica: MetricaEjecucion;
  peso: number;
}

function clamp(valor: number, min: number, max: number): number {
  return Math.max(min, Math.min(valor, max));
}

function normalizarTiempo(tiempoObjetivoSeg: number, tiempoRealPromedioSeg: number): number {
  if (tiempoRealPromedioSeg <= 0) {
    throw new Error('El tiempo real promedio debe ser mayor que cero');
  }
  return Math.min(100, (tiempoObjetivoSeg / tiempoRealPromedioSeg) * 100);
}

function normalizarPercepcionUsabilidad(umux?: number, umuxLite?: number): number {
  const valores = [umux, umuxLite].filter((v): v is number => v !== undefined);
  if (valores.length === 0) {
    throw new Error('Se requiere al menos un valor de UMUX o UMUX-Lite');
  }
  return valores.reduce((sum, v) => sum + v, 0) / valores.length;
}

function normalizarSeq(seqPromedio: number): number {
  return clamp(((seqPromedio - 1) / 6) * 100, 0, 100);
}

export function calcularScoreEjecucion(input: MetricasEjecucionInput, pesosVigentes: PesoVigente[]): number {
  const pesos = new Map(pesosVigentes.map((p) => [p.metrica, p.peso]));
  const requeridas = [
    MetricaEjecucion.TASA_FINALIZACION,
    MetricaEjecucion.TIEMPO_TAREA,
    MetricaEjecucion.PERCEPCION_USABILIDAD,
    MetricaEjecucion.SEQ,
  ];
  for (const metrica of requeridas) {
    if (!pesos.has(metrica)) {
      throw new Error(`Falta el peso vigente para la metrica ${metrica}`);
    }
  }

  const normalizados: Record<MetricaEjecucion, number> = {
    [MetricaEjecucion.TASA_FINALIZACION]: clamp(input.tasaFinalizacionPct, 0, 100),
    [MetricaEjecucion.TIEMPO_TAREA]: normalizarTiempo(input.tiempoObjetivoSeg, input.tiempoRealPromedioSeg),
    [MetricaEjecucion.PERCEPCION_USABILIDAD]: normalizarPercepcionUsabilidad(input.umux, input.umuxLite),
    [MetricaEjecucion.SEQ]: normalizarSeq(input.seqPromedio),
  };

  return requeridas.reduce((sum, metrica) => sum + normalizados[metrica] * (pesos.get(metrica) ?? 0), 0);
}
