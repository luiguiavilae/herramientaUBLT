import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Estudio, EstadoEstudio } from './entities/estudio.entity';
import { Tarea } from './entities/tarea.entity';
import { PreguntaEncuesta } from './entities/pregunta-encuesta.entity';
import { PrototipoRef } from './entities/prototipo-ref.entity';
import { CreateEstudioDto } from './dto/create-estudio.dto';
import { CreateTareaDto } from './dto/create-tarea.dto';
import { UpdateTareaDto } from './dto/update-tarea.dto';
import { CreatePreguntaEncuestaDto } from './dto/create-pregunta-encuesta.dto';
import { CreatePrototipoRefDto } from './dto/create-prototipo-ref.dto';

@Injectable()
export class EstudiosService {
  constructor(
    @InjectRepository(Estudio) private readonly estudios: Repository<Estudio>,
    @InjectRepository(Tarea) private readonly tareas: Repository<Tarea>,
    @InjectRepository(PreguntaEncuesta) private readonly preguntas: Repository<PreguntaEncuesta>,
    @InjectRepository(PrototipoRef) private readonly prototipos: Repository<PrototipoRef>,
  ) {}

  async crear(dto: CreateEstudioDto, creadoPor: string): Promise<Estudio> {
    const estudio = this.estudios.create({ ...dto, creadoPor, estado: EstadoEstudio.BORRADOR });
    return this.estudios.save(estudio);
  }

  async obtener(id: string): Promise<Estudio> {
    const estudio = await this.estudios.findOne({
      where: { id },
      relations: ['tareas', 'prototipos', 'preguntasEncuesta'],
    });
    if (!estudio) {
      throw new NotFoundException(`No existe un estudio con id ${id}`);
    }
    return estudio;
  }

  async publicar(id: string): Promise<Estudio> {
    const estudio = await this.obtener(id);
    if (!estudio.titulo?.trim()) {
      throw new BadRequestException('El estudio necesita un titulo para publicarse');
    }
    if (!estudio.tareas || estudio.tareas.length === 0) {
      throw new BadRequestException('El estudio necesita al menos una tarea para publicarse');
    }
    estudio.estado = EstadoEstudio.PUBLICADO;
    return this.estudios.save(estudio);
  }

  async agregarTarea(estudioId: string, dto: CreateTareaDto): Promise<Tarea> {
    await this.obtener(estudioId);
    const tarea = this.tareas.create({ ...dto, estudioId });
    return this.tareas.save(tarea);
  }

  async actualizarTarea(tareaId: string, dto: UpdateTareaDto): Promise<Tarea> {
    const tarea = await this.tareas.findOne({ where: { id: tareaId } });
    if (!tarea) {
      throw new NotFoundException(`No existe una tarea con id ${tareaId}`);
    }
    Object.assign(tarea, dto);
    return this.tareas.save(tarea);
  }

  async agregarPreguntaEncuesta(estudioId: string, dto: CreatePreguntaEncuestaDto): Promise<PreguntaEncuesta> {
    await this.obtener(estudioId);
    const pregunta = this.preguntas.create({ ...dto, estudioId });
    return this.preguntas.save(pregunta);
  }

  async agregarPrototipo(estudioId: string, dto: CreatePrototipoRefDto): Promise<PrototipoRef> {
    await this.obtener(estudioId);
    const prototipo = this.prototipos.create({ ...dto, estudioId });
    return this.prototipos.save(prototipo);
  }
}
