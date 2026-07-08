import { ScoringConfigService } from './scoring-config.service';
import { MetricaEjecucion } from './entities/peso-metrica-ejecucion.entity';

function fakeRepo<T extends { id?: string; vigenteHasta?: Date | null }>() {
  const store = new Map<string, T>();
  let counter = 0;
  return {
    store,
    create: jest.fn((data: Partial<T>) => ({ ...data }) as T),
    save: jest.fn(async (entities: T | T[]) => {
      const list = Array.isArray(entities) ? entities : [entities];
      const saved = list.map((entity) => {
        const id = entity.id ?? `id-${++counter}`;
        const value = { ...entity, id } as T;
        store.set(id, value);
        return value;
      });
      return Array.isArray(entities) ? saved : saved[0];
    }),
    find: jest.fn(async ({ where }: { where: { vigenteHasta: null } }) =>
      [...store.values()].filter((item) => item.vigenteHasta === null || item.vigenteHasta === undefined),
    ),
    count: jest.fn(async () => store.size),
    update: jest.fn(async (_criteria: unknown, partial: Partial<T>) => {
      for (const [key, value] of store) {
        if (value.vigenteHasta === null || value.vigenteHasta === undefined) {
          store.set(key, { ...value, ...partial });
        }
      }
    }),
  };
}

describe('ScoringConfigService', () => {
  let criterios: ReturnType<typeof fakeRepo>;
  let pesos: ReturnType<typeof fakeRepo>;
  let service: ScoringConfigService;

  beforeEach(() => {
    criterios = fakeRepo();
    pesos = fakeRepo();
    service = new ScoringConfigService(criterios as any, pesos as any);
  });

  it('crea la rubrica base solo si no existe ninguna configuracion', async () => {
    await service.asegurarSeedInicial();
    expect(criterios.store.size).toBe(6);
    expect(pesos.store.size).toBe(4);

    await service.asegurarSeedInicial();
    expect(criterios.store.size).toBe(6); // no duplica
  });

  it('al publicar una nueva version, cierra la version vigente y activa la nueva', async () => {
    await service.asegurarSeedInicial();
    const vigenteAntes = await service.obtenerVigente();
    expect(vigenteAntes.criterios).toHaveLength(6);

    const nueva = await service.publicarNuevaVersion({
      criterios: [{ codigo: 'C1', nombre: 'Nuevo criterio', descripcion: 'x', pesoMax: 5 }],
      pesos: [{ metrica: MetricaEjecucion.SEQ, peso: 1 }],
    });

    expect(nueva.version).not.toBe(vigenteAntes.version);

    const antiguosCerrados = [...criterios.store.values()].filter((c: any) => c.version === vigenteAntes.version);
    expect(antiguosCerrados.every((c: any) => c.vigenteHasta !== null && c.vigenteHasta !== undefined)).toBe(true);

    const vigenteDespues = await service.obtenerVigente();
    expect(vigenteDespues.version).toBe(nueva.version);
    expect(vigenteDespues.criterios).toHaveLength(1);
  });
});
