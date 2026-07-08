import { Injectable } from '@nestjs/common';
import { ContentSafetyChecker, ContentSafetyResult } from './content-safety-checker.interface';

const PATRON_NUMERO_LARGO = /\b\d{8,}\b/;
const PALABRAS_BLOQUEADAS = ['contraseña', 'password', 'cvv', 'clave secreta'];

/**
 * Guardrail minimo para demo, SIN Azure AI Content Safety real: bloquea
 * numeros largos (posible cuenta/documento) y algunas palabras sensibles.
 * No reemplaza la clasificacion de contenido dañino/toxico que hace el
 * servicio real de Azure — ver plan.md, seccion "Modo demo vs. modo real".
 */
@Injectable()
export class BasicContentSafetyChecker implements ContentSafetyChecker {
  async verificar(texto: string): Promise<ContentSafetyResult> {
    if (PATRON_NUMERO_LARGO.test(texto)) {
      return { permitido: false, motivo: 'El mensaje parece contener un numero de cuenta o documento' };
    }
    const textoNormalizado = texto.toLowerCase();
    const palabraBloqueada = PALABRAS_BLOQUEADAS.find((p) => textoNormalizado.includes(p));
    if (palabraBloqueada) {
      return { permitido: false, motivo: `El mensaje menciona información sensible ("${palabraBloqueada}")` };
    }
    return { permitido: true };
  }
}
