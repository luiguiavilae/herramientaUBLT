export interface TurnoConversacion {
  rol: 'participante' | 'ia';
  texto: string;
}

export interface GenerarSiguienteMensajeInput {
  guiaTopicos: string;
  historial: TurnoConversacion[];
}

export interface SiguienteMensaje {
  texto: string;
  finalizada: boolean;
}

export interface GenerarResumenInput {
  guiaTopicos: string;
  historial: TurnoConversacion[];
}

export const INTERVIEW_LLM_PROVIDER = 'INTERVIEW_LLM_PROVIDER';

export interface InterviewLlmProvider {
  generarSiguienteMensaje(input: GenerarSiguienteMensajeInput): Promise<SiguienteMensaje>;
  generarResumen(input: GenerarResumenInput): Promise<string>;
}
