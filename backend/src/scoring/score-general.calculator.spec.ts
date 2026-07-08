import { calcularScoreGeneral } from './score-general.calculator';

describe('calcularScoreGeneral', () => {
  it('promedia el score de construccion y de ejecucion en partes iguales', () => {
    expect(calcularScoreGeneral(80, 60)).toBe(70);
  });

  it('devuelve 100 cuando ambos sub-scores son perfectos', () => {
    expect(calcularScoreGeneral(100, 100)).toBe(100);
  });

  it('devuelve 0 cuando ambos sub-scores son nulos', () => {
    expect(calcularScoreGeneral(0, 0)).toBe(0);
  });
});
