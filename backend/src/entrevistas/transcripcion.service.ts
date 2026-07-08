import { Injectable } from '@nestjs/common';
import { MensajeEntrevista } from './entities/mensaje-entrevista.entity';

@Injectable()
export class TranscripcionService {
  generar(mensajes: MensajeEntrevista[]): string {
    return mensajes
      .map((m) => `[${m.timestamp.toISOString()}] ${m.rol === 'ia' ? 'Entrevistador' : 'Participante'}: ${m.texto}`)
      .join('\n');
  }
}
