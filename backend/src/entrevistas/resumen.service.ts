import { Inject, Injectable } from '@nestjs/common';
import { MensajeEntrevista } from './entities/mensaje-entrevista.entity';
import { INTERVIEW_LLM_PROVIDER, InterviewLlmProvider } from './llm/interview-llm-provider.interface';

@Injectable()
export class ResumenService {
  constructor(@Inject(INTERVIEW_LLM_PROVIDER) private readonly llmProvider: InterviewLlmProvider) {}

  async generar(guiaTopicos: string, mensajes: MensajeEntrevista[]): Promise<string> {
    const historial = mensajes.map((m) => ({ rol: m.rol, texto: m.texto }));
    return this.llmProvider.generarResumen({ guiaTopicos, historial });
  }
}
