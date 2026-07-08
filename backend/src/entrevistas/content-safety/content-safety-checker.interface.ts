export interface ContentSafetyResult {
  permitido: boolean;
  motivo?: string;
}

export const CONTENT_SAFETY_CHECKER = 'CONTENT_SAFETY_CHECKER';

export interface ContentSafetyChecker {
  verificar(texto: string): Promise<ContentSafetyResult>;
}
