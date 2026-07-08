import { Injectable, Logger } from '@nestjs/common';
import { AzureOpenAI } from 'openai';
import {
  GenerarResumenInput,
  GenerarSiguienteMensajeInput,
  InterviewLlmProvider,
  SiguienteMensaje,
} from './interview-llm-provider.interface';

export interface AzureOpenAiConfig {
  endpoint: string;
  apiKey: string;
  deployment: string;
  apiVersion: string;
}

function buildSystemPrompt(guiaTopicos: string): string {
  return [
    'Eres un entrevistador de investigacion de usuarios (UX) para BCP.',
    'Conduce la entrevista SOLO sobre los temas listados a continuacion, con preguntas de seguimiento adaptativas segun lo que responda el participante.',
    'No te desvies de estos temas ni pidas datos personales sensibles (numeros de cuenta, contrasenas, documentos de identidad).',
    'Cuando ya hayas cubierto todos los temas en profundidad, cierra la entrevista agradeciendo al participante y termina tu mensaje con la marca literal [FIN_ENTREVISTA].',
    '',
    'Temas a cubrir:',
    guiaTopicos,
  ].join('\n');
}

/**
 * Proveedor real via Azure OpenAI. Requiere AZURE_OPENAI_ENDPOINT,
 * AZURE_OPENAI_API_KEY, AZURE_OPENAI_DEPLOYMENT y AZURE_OPENAI_API_VERSION
 * configurados (LLM_PROVIDER=azure-openai). Ver plan.md, seccion
 * "Modo demo vs. modo real".
 */
@Injectable()
export class AzureOpenAiInterviewProvider implements InterviewLlmProvider {
  private readonly logger = new Logger(AzureOpenAiInterviewProvider.name);
  private readonly client: AzureOpenAI;

  constructor(private readonly config: AzureOpenAiConfig) {
    this.client = new AzureOpenAI({
      endpoint: config.endpoint,
      apiKey: config.apiKey,
      apiVersion: config.apiVersion,
      deployment: config.deployment,
    });
  }

  async generarSiguienteMensaje(input: GenerarSiguienteMensajeInput): Promise<SiguienteMensaje> {
    const messages = [
      { role: 'system' as const, content: buildSystemPrompt(input.guiaTopicos) },
      ...input.historial.map(
        (turno): { role: 'assistant' | 'user'; content: string } => ({
          role: turno.rol === 'ia' ? 'assistant' : 'user',
          content: turno.texto,
        }),
      ),
    ];

    const response = await this.client.chat.completions.create({
      model: this.config.deployment,
      messages,
      temperature: 0.7,
    });

    const texto = response.choices[0]?.message?.content?.trim() ?? '';
    const finalizada = /\[FIN_ENTREVISTA\]/i.test(texto);
    return { texto: texto.replace(/\[FIN_ENTREVISTA\]/gi, '').trim(), finalizada };
  }

  async generarResumen(input: GenerarResumenInput): Promise<string> {
    const transcripcion = input.historial.map((t) => `${t.rol === 'ia' ? 'Entrevistador' : 'Participante'}: ${t.texto}`).join('\n');
    const response = await this.client.chat.completions.create({
      model: this.config.deployment,
      messages: [
        {
          role: 'system',
          content: 'Resume los hallazgos clave de esta entrevista de investigacion de usuarios en viñetas concisas, en español.',
        },
        { role: 'user', content: `Temas cubiertos:\n${input.guiaTopicos}\n\nTranscripcion:\n${transcripcion}` },
      ],
      temperature: 0.3,
    });
    return response.choices[0]?.message?.content?.trim() ?? '';
  }
}
