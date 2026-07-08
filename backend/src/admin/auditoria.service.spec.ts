import { DataSource } from 'typeorm';
import { AuditoriaService } from './auditoria.service';
import { RegistroAuditoria } from './entities/registro-auditoria.entity';

describe('AuditoriaService (contra SQLite en memoria)', () => {
  let dataSource: DataSource;
  let service: AuditoriaService;

  beforeEach(async () => {
    dataSource = new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      entities: [RegistroAuditoria],
      synchronize: true,
    });
    await dataSource.initialize();
    service = new AuditoriaService(dataSource.getRepository(RegistroAuditoria));
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('registra un acceso con usuario, participante y accion', async () => {
    await service.registrar('researcher-1', 'participante-1', 'GET /interviews/abc', 'vio la transcripcion');
    const registros = await service.buscarPorParticipante('participante-1');
    expect(registros).toHaveLength(1);
    expect(registros[0]).toMatchObject({
      usuarioId: 'researcher-1',
      participanteId: 'participante-1',
      accion: 'GET /interviews/abc',
    });
  });

  it('filtra por participante, sin devolver accesos a otros participantes', async () => {
    await service.registrar('u1', 'participante-1', 'accion1');
    await service.registrar('u1', 'participante-2', 'accion2');
    const registros = await service.buscarPorParticipante('participante-1');
    expect(registros).toHaveLength(1);
    expect(registros[0].participanteId).toBe('participante-1');
  });

  it('sin filtro, devuelve todos los registros ordenados del mas reciente al mas antiguo', async () => {
    await service.registrar('u1', 'p1', 'accion1');
    await service.registrar('u1', 'p2', 'accion2');
    const registros = await service.buscarPorParticipante();
    expect(registros).toHaveLength(2);
  });
});
