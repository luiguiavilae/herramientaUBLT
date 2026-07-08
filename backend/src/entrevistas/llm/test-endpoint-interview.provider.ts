import { Injectable, Logger } from '@nestjs/common';
import {
  GenerarResumenInput,
  GenerarSiguienteMensajeInput,
  InterviewLlmProvider,
  SiguienteMensaje,
} from './interview-llm-provider.interface';

export interface TestLlmEndpointConfig {
  url: string;
}

interface MensajeApi {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

function buildSystemPrompt(guiaTopicos: string): string {
  return [
    'Eres un entrevistador de investigacion de usuarios (UX) para BCP.',
    'Conduce la entrevista SOLO sobre los temas listados a continuacion, con preguntas de seguimiento adaptativas segun lo que responda el participante.',
    'No pidas datos personales sensibles (numeros de cuenta, contrasenas, documentos de identidad).',
    'Cuando ya hayas cubierto todos los temas en profundidad, cierra la entrevista agradeciendo al participante y termina tu mensaje con la marca literal [FIN_ENTREVISTA].',
    '',
    'Temas a cubrir:',
    guiaTopicos,
  ].join('\n');
}

/**
 * Proveedor de PRUEBA para el endpoint POC "Test LLM" que compartio el
 * equipo (un wrapper propio, no el SDK oficial de Azure OpenAI). Sin API key
 * segun lo confirmado. No se pudo verificar en vivo desde este entorno: el
 * proxy de red del sandbox bloquea la salida a ese host por politica de la
 * organizacion (ver plan.md, seccion "Modo demo vs. modo real"). El formato
 * exacto de la respuesta no esta confirmado - por lo visto en una captura de
 * Postman, el cuerpo de la respuesta parece ser texto plano/markdown (no un
 * JSON envuelto), asi que este proveedor intenta primero interpretar JSON
 * con las formas mas comunes y, si falla, usa el cuerpo crudo como texto.
 */
@Injectable()
export class TestLlmEndpointProvider implements InterviewLlmProvider {
  private readonly logger = new Logger(TestLlmEndpointProvider.name);

  constructor(private readonly config: TestLlmEndpointConfig) {}

  async generarSiguienteMensaje(input: GenerarSiguienteMensajeInput): Promise<SiguienteMensaje> {
    const mensajes: MensajeApi[] = [
      { role: 'system', content: buildSystemPrompt(input.guiaTopicos) },
      ...input.historial.map((turno): MensajeApi => ({
        role: turno.rol === 'ia' ? 'assistant' : 'user',
        content: turno.texto,
      })),
    ];

    const texto = await this.llamar(mensajes);
    const finalizada = /\[FIN_ENTREVISTA\]/i.test(texto);
    return { texto: texto.replace(/\[FIN_ENTREVISTA\]/gi, '').trim(), finalizada };
  }

  async generarResumen(input: GenerarResumenInput): Promise<string> {
    const transcripcion = input.historial
      .map((t) => `${t.rol === 'ia' ? 'Entrevistador' : 'Participante'}: ${t.texto}`)
      .join('\n');
    const mensajes: MensajeApi[] = [
      {
        role: 'system',
        content: 'Resume los hallazgos clave de esta entrevista de investigacion de usuarios en viñetas concisas, en español.',
      },
      { role: 'user', content: `Temas cubiertos:\n${input.guiaTopicos}\n\nTranscripcion:\n${transcripcion}` },
    ];
    return this.llamar(mensajes);
  }

  private async llamar(messages: MensajeApi[]): Promise<string> {
    const response = await fetch(this.config.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages }),
    });

    if (!response.ok) {
      this.logger.error(`Test LLM endpoint respondio ${response.status}`);
      throw new Error(`El endpoint de prueba respondio con estado ${response.status}`);
    }

    const crudo = await response.text();
    return this.extraerTexto(crudo).trim();
  }

  private extraerTexto(crudo: string): string {
    try {
      const json = JSON.parse(crudo);
      const contenido =
        json?.choices?.[0]?.message?.content ??
        json?.message?.content ??
        json?.content ??
        json?.response ??
        json?.result;
      if (typeof contenido === 'string') {
        return contenido;
      }
    } catch {
      // No es JSON: se asume que el cuerpo crudo ya es el texto de respuesta.
    }
    return crudo;
  }
}
