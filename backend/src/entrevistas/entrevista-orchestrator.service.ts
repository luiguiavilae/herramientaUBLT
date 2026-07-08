import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { EntrevistaIA, EstadoEntrevista } from './entities/entrevista-ia.entity';
import { MensajeEntrevista, RolMensaje } from './entities/mensaje-entrevista.entity';
import { INTERVIEW_LLM_PROVIDER, InterviewLlmProvider } from './llm/interview-llm-provider.interface';
import { CONTENT_SAFETY_CHECKER, ContentSafetyChecker } from './content-safety/content-safety-checker.interface';
import { TranscripcionService } from './transcripcion.service';
import { ResumenService } from './resumen.service';

const MENSAJE_CONTENIDO_NO_PERMITIDO_IA =
  'Prefiero no responder a eso. Continuemos con el siguiente tema de la entrevista.';

@Injectable()
export class EntrevistaOrchestratorService {
  constructor(
    @InjectRepository(EntrevistaIA) private readonly entrevistas: Repository<EntrevistaIA>,
    @InjectRepository(MensajeEntrevista) private readonly mensajes: Repository<MensajeEntrevista>,
    @Inject(INTERVIEW_LLM_PROVIDER) private readonly llmProvider: InterviewLlmProvider,
    @Inject(CONTENT_SAFETY_CHECKER) private readonly contentSafety: ContentSafetyChecker,
    private readonly transcripcionService: TranscripcionService,
    private readonly resumenService: ResumenService,
  ) {}

  async iniciarEntrevista(estudioId: string, sesionId: string, guiaTopicos: string) {
    let entrevista = await this.entrevistas.findOne({ where: { sesionId } });

    if (!entrevista) {
      entrevista = await this.entrevistas.save(
        this.entrevistas.create({ estudioId, sesionId, guiaTopicos, estado: EstadoEntrevista.EN_PROGRESO }),
      );
      const primerMensaje = await this.llmProvider.generarSiguienteMensaje({ guiaTopicos, historial: [] });
      await this.mensajes.save(
        this.mensajes.create({ entrevistaId: entrevista.id, rol: RolMensaje.IA, texto: primerMensaje.texto }),
      );
    }

    return this.obtenerConMensajes(entrevista.id);
  }

  async procesarMensajeParticipante(sesionId: string, texto: string) {
    const entrevista = await this.entrevistas.findOne({ where: { sesionId } });
    if (!entrevista) {
      throw new NotFoundException('No hay una entrevista iniciada para esta sesion');
    }
    if (entrevista.estado === EstadoEntrevista.FINALIZADA) {
      throw new BadRequestException('La entrevista ya finalizo');
    }

    const verificacionParticipante = await this.contentSafety.verificar(texto);
    if (!verificacionParticipante.permitido) {
      throw new BadRequestException(verificacionParticipante.motivo ?? 'Contenido no permitido');
    }

    await this.mensajes.save(
      this.mensajes.create({ entrevistaId: entrevista.id, rol: RolMensaje.PARTICIPANTE, texto }),
    );

    const historial = (await this.obtenerMensajes(entrevista.id)).map((m) => ({ rol: m.rol, texto: m.texto }));
    const siguiente = await this.llmProvider.generarSiguienteMensaje({
      guiaTopicos: entrevista.guiaTopicos,
      historial,
    });

    const verificacionIa = await this.contentSafety.verificar(siguiente.texto);
    const textoFinal = verificacionIa.permitido ? siguiente.texto : MENSAJE_CONTENIDO_NO_PERMITIDO_IA;

    await this.mensajes.save(
      this.mensajes.create({ entrevistaId: entrevista.id, rol: RolMensaje.IA, texto: textoFinal }),
    );

    if (siguiente.finalizada) {
      await this.finalizarEntrevista(entrevista);
    }

    return { texto: textoFinal, finalizada: siguiente.finalizada };
  }

  async obtenerConMensajes(entrevistaId: string) {
    const entrevista = await this.entrevistas.findOneOrFail({ where: { id: entrevistaId } });
    const mensajes = await this.obtenerMensajes(entrevistaId);
    return { ...entrevista, mensajes };
  }

  private async obtenerMensajes(entrevistaId: string): Promise<MensajeEntrevista[]> {
    return this.mensajes.find({ where: { entrevistaId }, order: { timestamp: 'ASC' } });
  }

  private async finalizarEntrevista(entrevista: EntrevistaIA): Promise<void> {
    const mensajes = await this.obtenerMensajes(entrevista.id);
    entrevista.transcripcionRef = this.transcripcionService.generar(mensajes);
    entrevista.estado = EstadoEntrevista.FINALIZADA;
    entrevista.resumenIa = await this.resumenService.generar(entrevista.guiaTopicos, mensajes);
    await this.entrevistas.save(entrevista);
  }
}
