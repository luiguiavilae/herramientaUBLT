import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hallazgo } from './entities/hallazgo.entity';
import { Tag } from './entities/tag.entity';
import { CreateHallazgoDto } from './dto/create-hallazgo.dto';

/**
 * Busqueda SQL simple (LIKE + join de tags) sobre las tablas Hallazgo/Tag.
 * Sustituye a Azure AI Search (busqueda full-text + semantica) mientras no
 * este aprovisionado — ver plan.md, seccion "Modo demo vs. modo real". No
 * hace busqueda semantica ni ranking por relevancia, solo coincidencia de
 * subcadena y filtro exacto por nombre de etiqueta.
 */
@Injectable()
export class InsightsService {
  constructor(
    @InjectRepository(Hallazgo) private readonly hallazgos: Repository<Hallazgo>,
    @InjectRepository(Tag) private readonly tagsRepo: Repository<Tag>,
  ) {}

  async crear(dto: CreateHallazgoDto, creadoPor: string): Promise<Hallazgo> {
    const tags = dto.tags ? await this.resolverTags(dto.tags) : [];
    const hallazgo = this.hallazgos.create({
      estudioId: dto.estudioId,
      entrevistaId: dto.entrevistaId ?? null,
      texto: dto.texto,
      creadoPor,
      tags,
    });
    return this.hallazgos.save(hallazgo);
  }

  async agregarTags(id: string, nombres: string[]): Promise<Hallazgo> {
    const hallazgo = await this.hallazgos.findOne({ where: { id }, relations: ['tags'] });
    if (!hallazgo) {
      throw new NotFoundException(`No existe un hallazgo con id ${id}`);
    }
    const nuevosTags = await this.resolverTags(nombres);
    const nombresExistentes = new Set(hallazgo.tags.map((t) => t.nombre));
    hallazgo.tags = [...hallazgo.tags, ...nuevosTags.filter((t) => !nombresExistentes.has(t.nombre))];
    return this.hallazgos.save(hallazgo);
  }

  async buscar(query?: string, tagsCsv?: string, entrevistaId?: string): Promise<Hallazgo[]> {
    const qb = this.hallazgos.createQueryBuilder('hallazgo').leftJoinAndSelect('hallazgo.tags', 'tag');

    if (query) {
      qb.andWhere('hallazgo.texto LIKE :query', { query: `%${query}%` });
    }

    if (entrevistaId) {
      qb.andWhere('hallazgo.entrevistaId = :entrevistaId', { entrevistaId });
    }

    const nombresTag = this.normalizarNombres((tagsCsv ?? '').split(','));
    if (nombresTag.length > 0) {
      const filas = await this.hallazgos
        .createQueryBuilder('h')
        .innerJoin('h.tags', 't')
        .where('t.nombre IN (:...nombresTag)', { nombresTag })
        .select('h.id', 'id')
        .getRawMany<{ id: string }>();
      const ids = filas.map((f) => f.id);
      if (ids.length === 0) {
        return [];
      }
      qb.andWhere('hallazgo.id IN (:...ids)', { ids });
    }

    return qb.getMany();
  }

  private async resolverTags(nombres: string[]): Promise<Tag[]> {
    const normalizados = this.normalizarNombres(nombres);
    const tags: Tag[] = [];
    for (const nombre of normalizados) {
      let tag = await this.tagsRepo.findOne({ where: { nombre } });
      if (!tag) {
        tag = await this.tagsRepo.save(this.tagsRepo.create({ nombre }));
      }
      tags.push(tag);
    }
    return tags;
  }

  private normalizarNombres(nombres: string[]): string[] {
    return [...new Set(nombres.map((n) => n.trim().toLowerCase()).filter((n) => n.length > 0))];
  }
}
