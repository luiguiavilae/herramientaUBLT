import { Injectable, Logger } from '@nestjs/common';
import { ContentSafetyChecker, ContentSafetyResult } from './content-safety-checker.interface';

export interface AzureContentSafetyConfig {
  endpoint: string;
  apiKey: string;
  apiVersion: string;
  severidadMaximaPermitida: number;
}

interface AzureAnalyzeTextResponse {
  categoriesAnalysis: { category: string; severity: number }[];
}

/**
 * Proveedor real via Azure AI Content Safety. Requiere
 * AZURE_CONTENT_SAFETY_ENDPOINT y AZURE_CONTENT_SAFETY_API_KEY
 * (CONTENT_SAFETY_PROVIDER=azure). Ver plan.md, seccion "Modo demo vs. modo real".
 */
@Injectable()
export class AzureContentSafetyChecker implements ContentSafetyChecker {
  private readonly logger = new Logger(AzureContentSafetyChecker.name);

  constructor(private readonly config: AzureContentSafetyConfig) {}

  async verificar(texto: string): Promise<ContentSafetyResult> {
    const url = `${this.config.endpoint}/contentsafety/text:analyze?api-version=${this.config.apiVersion}`;
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Ocp-Apim-Subscription-Key': this.config.apiKey,
      },
      body: JSON.stringify({ text: texto }),
    });

    if (!response.ok) {
      this.logger.error(`Azure Content Safety respondio ${response.status}`);
      throw new Error('No se pudo verificar la seguridad del contenido');
    }

    const data = (await response.json()) as AzureAnalyzeTextResponse;
    const categoriaBloqueada = data.categoriesAnalysis.find(
      (c) => c.severity >= this.config.severidadMaximaPermitida,
    );
    if (categoriaBloqueada) {
      return { permitido: false, motivo: `Contenido bloqueado por categoria ${categoriaBloqueada.category}` };
    }
    return { permitido: true };
  }
}
