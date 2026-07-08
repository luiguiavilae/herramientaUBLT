import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { CriterioConstruccion } from './entities/criterio-construccion.entity';
import { PesoMetricaEjecucion } from './entities/peso-metrica-ejecucion.entity';
import { CRITERIOS_CONSTRUCCION_BASE, PESOS_EJECUCION_BASE, VERSION_BASE } from './seed/rubrica-base.seed';
import { PublicarConfigDto } from './dto/publicar-config.dto';

export interface ConfigVigente {
  version: string;
  criterios: CriterioConstruccion[];
  pesos: PesoMetricaEjecucion[];
}

@Injectable()
export class ScoringConfigService implements OnModuleInit {
  constructor(
    @InjectRepository(CriterioConstruccion) private readonly criterios: Repository<CriterioConstruccion>,
    @InjectRepository(PesoMetricaEjecucion) private readonly pesos: Repository<PesoMetricaEjecucion>,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.asegurarSeedInicial();
  }

  async asegurarSeedInicial(): Promise<void> {
    const existentes = await this.criterios.count();
    if (existentes > 0) {
      return;
    }
    await this.criterios.save(
      CRITERIOS_CONSTRUCCION_BASE.map((c) => this.criterios.create({ ...c, version: VERSION_BASE })),
    );
    await this.pesos.save(PESOS_EJECUCION_BASE.map((p) => this.pesos.create({ ...p, version: VERSION_BASE })));
  }

  async obtenerVigente(): Promise<ConfigVigente> {
    const [criteriosVigentes, pesosVigentes] = await Promise.all([
      this.criterios.find({ where: { vigenteHasta: IsNull() } }),
      this.pesos.find({ where: { vigenteHasta: IsNull() } }),
    ]);
    const version = criteriosVigentes[0]?.version ?? pesosVigentes[0]?.version ?? VERSION_BASE;
    return { version, criterios: criteriosVigentes, pesos: pesosVigentes };
  }

  async publicarNuevaVersion(dto: PublicarConfigDto): Promise<ConfigVigente> {
    const ahora = new Date();
    const nuevaVersion = randomUUID();

    await this.criterios.update({ vigenteHasta: IsNull() }, { vigenteHasta: ahora });
    await this.pesos.update({ vigenteHasta: IsNull() }, { vigenteHasta: ahora });

    const criteriosNuevos = await this.criterios.save(
      dto.criterios.map((c) => this.criterios.create({ ...c, version: nuevaVersion, vigenteDesde: ahora, vigenteHasta: null })),
    );
    const pesosNuevos = await this.pesos.save(
      dto.pesos.map((p) => this.pesos.create({ ...p, version: nuevaVersion, vigenteDesde: ahora, vigenteHasta: null })),
    );

    return { version: nuevaVersion, criterios: criteriosNuevos, pesos: pesosNuevos };
  }
}
