import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RegistroAuditoria } from './entities/registro-auditoria.entity';

@Injectable()
export class AuditoriaService {
  constructor(
    @InjectRepository(RegistroAuditoria) private readonly registros: Repository<RegistroAuditoria>,
  ) {}

  async registrar(usuarioId: string, participanteId: string, accion: string, detalle?: string): Promise<void> {
    await this.registros.save(
      this.registros.create({ usuarioId, participanteId, accion, detalle: detalle ?? null }),
    );
  }

  async buscarPorParticipante(participanteId?: string): Promise<RegistroAuditoria[]> {
    if (!participanteId) {
      return this.registros.find({ order: { timestamp: 'DESC' } });
    }
    return this.registros.find({ where: { participanteId }, order: { timestamp: 'DESC' } });
  }
}
