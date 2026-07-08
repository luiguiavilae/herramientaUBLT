import { ScoringService } from './scoring.service';
import { CRITERIOS_CONSTRUCCION_BASE, PESOS_EJECUCION_BASE, VERSION_BASE } from './seed/rubrica-base.seed';

describe('ScoringService', () => {
  it('calcula y persiste los 3 scores, trazando la version de configuracion usada', async () => {
    const estudioGuardado = {
      id: 'e1',
      scoreConstruccion: null,
      scoreEjecucion: null,
      scoreGeneral: null,
      rubricaVersionId: null,
      ponderacionVersionId: null,
    };
    const estudios = {
      findOneByOrFail: jest.fn(async () => estudioGuardado),
      save: jest.fn(async (e: any) => e),
    };
    const scoringConfig = {
      obtenerVigente: jest.fn(async () => ({
        version: VERSION_BASE,
        criterios: CRITERIOS_CONSTRUCCION_BASE.map((c) => ({ ...c, id: c.codigo, version: VERSION_BASE, vigenteDesde: new Date(), vigenteHasta: null })),
        pesos: PESOS_EJECUCION_BASE.map((p) => ({ ...p, id: p.metrica, version: VERSION_BASE, vigenteDesde: new Date(), vigenteHasta: null })),
      })),
    };

    const service = new ScoringService(estudios as any, scoringConfig as any);
    const resultado = await service.calcularYGuardar('e1', {
      puntajesConstruccion: CRITERIOS_CONSTRUCCION_BASE.map((c) => ({ codigo: c.codigo, puntaje: c.pesoMax })),
      metricas: {
        tasaFinalizacionPct: 100,
        tiempoObjetivoSeg: 60,
        tiempoRealPromedioSeg: 60,
        umux: 100,
        umuxLite: 100,
        seqPromedio: 7,
      },
    });

    expect(resultado.scoreConstruccion).toBe(100);
    expect(resultado.scoreEjecucion).toBeCloseTo(100, 5);
    expect(resultado.scoreGeneral).toBeCloseTo(100, 5);
    expect(resultado.rubricaVersionId).toBe(VERSION_BASE);
    expect(resultado.ponderacionVersionId).toBe(VERSION_BASE);
  });
});
