import { DataSource } from 'typeorm';
import { InsightsService } from './insights.service';
import { Hallazgo } from './entities/hallazgo.entity';
import { Tag } from './entities/tag.entity';

describe('InsightsService (contra SQLite en memoria)', () => {
  let dataSource: DataSource;
  let service: InsightsService;

  beforeEach(async () => {
    dataSource = new DataSource({
      type: 'better-sqlite3',
      database: ':memory:',
      entities: [Hallazgo, Tag],
      synchronize: true,
    });
    await dataSource.initialize();
    service = new InsightsService(dataSource.getRepository(Hallazgo), dataSource.getRepository(Tag));
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('crea un hallazgo con tags nuevas, normalizando a minusculas', async () => {
    const hallazgo = await service.crear(
      { estudioId: 'e1', texto: 'El registro fue confuso', tags: ['Onboarding', 'FRICCION'] },
      'researcher-1',
    );
    expect(hallazgo.tags.map((t) => t.nombre).sort()).toEqual(['friccion', 'onboarding']);
  });

  it('reutiliza una tag existente en vez de duplicarla', async () => {
    await service.crear({ estudioId: 'e1', texto: 'Hallazgo 1', tags: ['onboarding'] }, 'u1');
    await service.crear({ estudioId: 'e1', texto: 'Hallazgo 2', tags: ['onboarding'] }, 'u1');
    const tagsRepo = dataSource.getRepository(Tag);
    const todas = await tagsRepo.find();
    expect(todas).toHaveLength(1);
  });

  it('busca por coincidencia de texto', async () => {
    await service.crear({ estudioId: 'e1', texto: 'El proceso de pago fue lento' }, 'u1');
    await service.crear({ estudioId: 'e1', texto: 'La navegación fue clara' }, 'u1');
    const resultado = await service.buscar('pago');
    expect(resultado).toHaveLength(1);
    expect(resultado[0].texto).toContain('pago');
  });

  it('filtra por entrevistaId, para listar solo los hallazgos de una entrevista puntual', async () => {
    await service.crear({ estudioId: 'e1', entrevistaId: 'entrevista-1', texto: 'Nota A' }, 'u1');
    await service.crear({ estudioId: 'e1', entrevistaId: 'entrevista-2', texto: 'Nota B' }, 'u1');
    const resultado = await service.buscar(undefined, undefined, 'entrevista-1');
    expect(resultado).toHaveLength(1);
    expect(resultado[0].texto).toBe('Nota A');
  });

  it('busca por etiqueta exacta, devolviendo todas las tags del hallazgo encontrado', async () => {
    await service.crear({ estudioId: 'e1', texto: 'Hallazgo A', tags: ['friccion', 'pago'] }, 'u1');
    await service.crear({ estudioId: 'e1', texto: 'Hallazgo B', tags: ['navegacion'] }, 'u1');

    const resultado = await service.buscar(undefined, 'friccion');
    expect(resultado).toHaveLength(1);
    expect(resultado[0].texto).toBe('Hallazgo A');
    expect(resultado[0].tags.map((t) => t.nombre).sort()).toEqual(['friccion', 'pago']);
  });

  it('combina busqueda por texto y por etiqueta', async () => {
    await service.crear({ estudioId: 'e1', texto: 'Pago lento', tags: ['friccion'] }, 'u1');
    await service.crear({ estudioId: 'e1', texto: 'Pago rapido', tags: ['positivo'] }, 'u1');

    const resultado = await service.buscar('pago', 'friccion');
    expect(resultado).toHaveLength(1);
    expect(resultado[0].texto).toBe('Pago lento');
  });

  it('agrega tags nuevas a un hallazgo existente sin duplicar las que ya tenia', async () => {
    const hallazgo = await service.crear({ estudioId: 'e1', texto: 'Hallazgo', tags: ['friccion'] }, 'u1');
    const actualizado = await service.agregarTags(hallazgo.id, ['friccion', 'onboarding']);
    expect(actualizado.tags.map((t) => t.nombre).sort()).toEqual(['friccion', 'onboarding']);
  });

  it('devuelve vacio si ninguna etiqueta buscada existe', async () => {
    await service.crear({ estudioId: 'e1', texto: 'Hallazgo', tags: ['friccion'] }, 'u1');
    const resultado = await service.buscar(undefined, 'inexistente');
    expect(resultado).toHaveLength(0);
  });
});
