import { calcularScoreConstruccion } from './score-construccion.calculator';
import { CRITERIOS_CONSTRUCCION_BASE } from './seed/rubrica-base.seed';

const criteriosVigentes = CRITERIOS_CONSTRUCCION_BASE.map((c) => ({ codigo: c.codigo, pesoMax: c.pesoMax }));

describe('calcularScoreConstruccion', () => {
  it('devuelve 100 cuando se obtiene el puntaje maximo en todos los criterios', () => {
    const puntajes = criteriosVigentes.map((c) => ({ codigo: c.codigo, puntaje: c.pesoMax }));
    expect(calcularScoreConstruccion(puntajes, criteriosVigentes)).toBe(100);
  });

  it('devuelve 0 cuando no se cumple ningun criterio', () => {
    const puntajes = criteriosVigentes.map((c) => ({ codigo: c.codigo, puntaje: 0 }));
    expect(calcularScoreConstruccion(puntajes, criteriosVigentes)).toBe(0);
  });

  it('calcula proporcionalmente un cumplimiento parcial', () => {
    // 6 criterios de peso 4 = 24 puntos totales; si se logran 12, el score es 50
    const puntajes = criteriosVigentes.map((c) => ({ codigo: c.codigo, puntaje: c.pesoMax / 2 }));
    expect(calcularScoreConstruccion(puntajes, criteriosVigentes)).toBe(50);
  });

  it('trata un criterio sin puntaje registrado como 0', () => {
    const puntajes = [{ codigo: 'C1', puntaje: 4 }];
    const score = calcularScoreConstruccion(puntajes, criteriosVigentes);
    expect(score).toBeCloseTo((4 / 24) * 100, 5);
  });

  it('acota un puntaje que excede el pesoMax del criterio', () => {
    const puntajes = criteriosVigentes.map((c) => ({ codigo: c.codigo, puntaje: c.pesoMax + 10 }));
    expect(calcularScoreConstruccion(puntajes, criteriosVigentes)).toBe(100);
  });

  it('lanza un error si no hay criterios vigentes', () => {
    expect(() => calcularScoreConstruccion([], [])).toThrow();
  });
});
