import { calcularScoreEjecucion } from './score-ejecucion.calculator';
import { PESOS_EJECUCION_BASE } from './seed/rubrica-base.seed';

describe('calcularScoreEjecucion', () => {
  it('devuelve 100 cuando todas las metricas estan en su mejor valor posible', () => {
    const score = calcularScoreEjecucion(
      {
        tasaFinalizacionPct: 100,
        tiempoObjetivoSeg: 60,
        tiempoRealPromedioSeg: 60,
        umux: 100,
        umuxLite: 100,
        seqPromedio: 7,
      },
      PESOS_EJECUCION_BASE as any,
    );
    expect(score).toBeCloseTo(100, 5);
  });

  it('devuelve 0 cuando todas las metricas estan en su peor valor posible', () => {
    const score = calcularScoreEjecucion(
      {
        tasaFinalizacionPct: 0,
        tiempoObjetivoSeg: 60,
        tiempoRealPromedioSeg: 999999,
        umux: 0,
        umuxLite: 0,
        seqPromedio: 1,
      },
      PESOS_EJECUCION_BASE as any,
    );
    expect(score).toBeCloseTo(0, 1);
  });

  it('topa en 100 el aporte de tiempo cuando el participante termina mas rapido que el objetivo', () => {
    const score = calcularScoreEjecucion(
      {
        tasaFinalizacionPct: 100,
        tiempoObjetivoSeg: 60,
        tiempoRealPromedioSeg: 10,
        umux: 100,
        umuxLite: 100,
        seqPromedio: 7,
      },
      PESOS_EJECUCION_BASE as any,
    );
    expect(score).toBeCloseTo(100, 5);
  });

  it('promedia UMUX y UMUX-Lite cuando ambos estan presentes', () => {
    const score = calcularScoreEjecucion(
      {
        tasaFinalizacionPct: 0,
        tiempoObjetivoSeg: 0,
        tiempoRealPromedioSeg: 999999,
        umux: 80,
        umuxLite: 40,
        seqPromedio: 1,
      },
      PESOS_EJECUCION_BASE as any,
    );
    // percepcion normalizada = (80+40)/2 = 60, peso 0.25 -> aporta 15; tiempo objetivo 0 anula ese termino
    expect(score).toBeCloseTo(15, 5);
  });

  it('usa solo UMUX-Lite si UMUX no fue aplicado en el estudio', () => {
    const score = calcularScoreEjecucion(
      {
        tasaFinalizacionPct: 0,
        tiempoObjetivoSeg: 0,
        tiempoRealPromedioSeg: 999999,
        umuxLite: 50,
        seqPromedio: 1,
      },
      PESOS_EJECUCION_BASE as any,
    );
    expect(score).toBeCloseTo(12.5, 5);
  });

  it('lanza un error si no se aplico ni UMUX ni UMUX-Lite', () => {
    expect(() =>
      calcularScoreEjecucion(
        { tasaFinalizacionPct: 100, tiempoObjetivoSeg: 60, tiempoRealPromedioSeg: 60, seqPromedio: 7 },
        PESOS_EJECUCION_BASE as any,
      ),
    ).toThrow();
  });

  it('lanza un error si falta el peso de alguna metrica requerida', () => {
    const pesosIncompletos = PESOS_EJECUCION_BASE.filter((p) => p.metrica !== 'seq');
    expect(() =>
      calcularScoreEjecucion(
        { tasaFinalizacionPct: 100, tiempoObjetivoSeg: 60, tiempoRealPromedioSeg: 60, umux: 100, seqPromedio: 7 },
        pesosIncompletos as any,
      ),
    ).toThrow();
  });
});
