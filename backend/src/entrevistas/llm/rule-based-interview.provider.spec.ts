import { RuleBasedInterviewProvider } from './rule-based-interview.provider';

describe('RuleBasedInterviewProvider', () => {
  const provider = new RuleBasedInterviewProvider();
  const guiaTopicos = '¿Cómo describirías tu experiencia con la app?\n¿Qué mejorarías del proceso de pago?\n¿Recomendarías la app a un colega?';

  it('hace la primera pregunta de la guia cuando el historial esta vacio', async () => {
    const resultado = await provider.generarSiguienteMensaje({ guiaTopicos, historial: [] });
    expect(resultado).toEqual({ texto: '¿Cómo describirías tu experiencia con la app?', finalizada: false });
  });

  it('avanza al siguiente topico despues de una respuesta del participante', async () => {
    const resultado = await provider.generarSiguienteMensaje({
      guiaTopicos,
      historial: [
        { rol: 'ia', texto: '¿Cómo describirías tu experiencia con la app?' },
        { rol: 'participante', texto: 'Bastante buena' },
      ],
    });
    expect(resultado).toEqual({ texto: '¿Qué mejorarías del proceso de pago?', finalizada: false });
  });

  it('cierra la entrevista cuando ya se cubrieron todos los topicos', async () => {
    const historial = [
      { rol: 'ia' as const, texto: 't1' },
      { rol: 'participante' as const, texto: 'r1' },
      { rol: 'ia' as const, texto: 't2' },
      { rol: 'participante' as const, texto: 'r2' },
      { rol: 'ia' as const, texto: 't3' },
      { rol: 'participante' as const, texto: 'r3' },
    ];
    const resultado = await provider.generarSiguienteMensaje({ guiaTopicos, historial });
    expect(resultado.finalizada).toBe(true);
  });

  it('genera un resumen que referencia cada topico con su respuesta', async () => {
    const historial = [
      { rol: 'ia' as const, texto: 't1' },
      { rol: 'participante' as const, texto: 'Me encanta' },
      { rol: 'ia' as const, texto: 't2' },
      { rol: 'participante' as const, texto: 'El tiempo de carga' },
    ];
    const resumen = await provider.generarResumen({ guiaTopicos, historial });
    expect(resumen).toContain('Me encanta');
    expect(resumen).toContain('El tiempo de carga');
    expect(resumen).toContain('(sin respuesta)');
  });
});
