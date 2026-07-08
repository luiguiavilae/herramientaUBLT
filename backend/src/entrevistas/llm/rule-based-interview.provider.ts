import { Injectable } from '@nestjs/common';
import {
  GenerarResumenInput,
  GenerarSiguienteMensajeInput,
  InterviewLlmProvider,
  SiguienteMensaje,
} from './interview-llm-provider.interface';

const MENSAJE_CIERRE =
  'Gracias por tus respuestas, hemos cubierto todos los temas de esta entrevista. ¡Fin de la entrevista!';

export function parseTopicos(guiaTopicos: string): string[] {
  return guiaTopicos
    .split('\n')
    .map((linea) => linea.trim())
    .filter((linea) => linea.length > 0);
}

/**
 * Simulador de demo para probar el pipeline de la entrevista (orquestador,
 * endpoints, transcripcion, resumen) SIN necesitar credenciales de Azure
 * OpenAI. No hace preguntas de seguimiento adaptativas basadas en el
 * contenido de la respuesta (a diferencia del proveedor real) — solo avanza
 * de forma fija por la guia de topicos, una pregunta por linea nueva.
 */
@Injectable()
export class RuleBasedInterviewProvider implements InterviewLlmProvider {
  async generarSiguienteMensaje(input: GenerarSiguienteMensajeInput): Promise<SiguienteMensaje> {
    const topicos = parseTopicos(input.guiaTopicos);
    const preguntasHechas = input.historial.filter((t) => t.rol === 'ia').length;

    if (preguntasHechas >= topicos.length) {
      return { texto: MENSAJE_CIERRE, finalizada: true };
    }
    return { texto: topicos[preguntasHechas], finalizada: false };
  }

  async generarResumen(input: GenerarResumenInput): Promise<string> {
    const topicos = parseTopicos(input.guiaTopicos);
    const respuestas = input.historial.filter((t) => t.rol === 'participante').map((t) => t.texto);
    const lineas = topicos.map((topico, i) => `- ${topico}: ${respuestas[i] ?? '(sin respuesta)'}`);
    return `Resumen generado por el simulador de demo (no es una síntesis real de IA):\n${lineas.join('\n')}`;
  }
}
