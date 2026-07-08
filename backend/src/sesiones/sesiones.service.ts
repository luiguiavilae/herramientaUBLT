import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Sesion } from './entities/sesion.entity';
import { Consentimiento } from './entities/consentimiento.entity';
import { RespuestaTarea } from './entities/respuesta-tarea.entity';
import { RespuestaEncuesta } from './entities/respuesta-encuesta.entity';
import { CreateSesionDto } from './dto/create-sesion.dto';
import { RegistrarConsentimientoDto } from './dto/registrar-consentimiento.dto';
import { RegistrarRespuestaTareaDto } from './dto/registrar-respuesta-tarea.dto';
import { RegistrarRespuestaEncuestaDto } from './dto/registrar-respuesta-encuesta.dto';

@Injectable()
export class SesionesService {
  constructor(
    @InjectRepository(Sesion) private readonly sesiones: Repository<Sesion>,
    @InjectRepository(Consentimiento) private readonly consentimientos: Repository<Consentimiento>,
    @InjectRepository(RespuestaTarea) private readonly respuestasTarea: Repository<RespuestaTarea>,
    @InjectRepository(RespuestaEncuesta) private readonly respuestasEncuesta: Repository<RespuestaEncuesta>,
  ) {}

  async crear(dto: CreateSesionDto): Promise<Sesion> {
    const sesion = this.sesiones.create({
      ...dto,
      tokenAcceso: randomUUID(),
      consentimientoId: null,
      fechaInicio: null,
      fechaFin: null,
    });
    return this.sesiones.save(sesion);
  }

  async obtenerPorToken(token: string): Promise<Sesion> {
    const sesion = await this.sesiones.findOne({ where: { tokenAcceso: token } });
    if (!sesion) {
      throw new NotFoundException('El enlace de acceso no es valido');
    }
    if (!sesion.fechaInicio) {
      sesion.fechaInicio = new Date();
      await this.sesiones.save(sesion);
    }
    return sesion;
  }

  async obtenerSinIniciar(id: string): Promise<Sesion> {
    const sesion = await this.sesiones.findOne({ where: { id } });
    if (!sesion) {
      throw new NotFoundException(`No existe una sesion con id ${id}`);
    }
    return sesion;
  }

  async registrarConsentimiento(token: string, dto: RegistrarConsentimientoDto): Promise<Consentimiento> {
    const sesion = await this.obtenerPorToken(token);
    const consentimiento = await this.consentimientos.save(
      this.consentimientos.create({
        participanteId: sesion.participanteId,
        estudioId: sesion.estudioId,
        versionTexto: dto.versionTexto,
      }),
    );
    sesion.consentimientoId = consentimiento.id;
    await this.sesiones.save(sesion);
    return consentimiento;
  }

  async registrarRespuestaTarea(token: string, dto: RegistrarRespuestaTareaDto): Promise<RespuestaTarea> {
    const sesion = await this.exigirConsentimiento(token);
    return this.respuestasTarea.save(
      this.respuestasTarea.create({ sesionId: sesion.id, ...dto }),
    );
  }

  async registrarRespuestaEncuesta(token: string, dto: RegistrarRespuestaEncuestaDto): Promise<RespuestaEncuesta> {
    const sesion = await this.exigirConsentimiento(token);
    return this.respuestasEncuesta.save(
      this.respuestasEncuesta.create({ sesionId: sesion.id, ...dto }),
    );
  }

  private async exigirConsentimiento(token: string): Promise<Sesion> {
    const sesion = await this.obtenerPorToken(token);
    if (!sesion.consentimientoId) {
      throw new ForbiddenException('La sesion no tiene un consentimiento registrado');
    }
    return sesion;
  }
}
