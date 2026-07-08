import { BadRequestException, NotFoundException } from '@nestjs/common';
import { EstudiosService } from './estudios.service';
import { EstadoEstudio, TipoEstudio } from './entities/estudio.entity';

function fakeRepo<T extends { id?: string }>() {
  const store = new Map<string, T>();
  let counter = 0;
  return {
    store,
    create: jest.fn((data: Partial<T>) => ({ ...data }) as T),
    save: jest.fn(async (entity: T) => {
      const id = entity.id ?? `id-${++counter}`;
      const saved = { ...entity, id } as T;
      store.set(id, saved);
      return saved;
    }),
    findOne: jest.fn(async ({ where }: { where: { id: string } }) => store.get(where.id) ?? null),
  };
}

describe('EstudiosService', () => {
  let estudios: ReturnType<typeof fakeRepo<any>>;
  let tareas: ReturnType<typeof fakeRepo<any>>;
  let preguntas: ReturnType<typeof fakeRepo<any>>;
  let service: EstudiosService;

  beforeEach(() => {
    estudios = fakeRepo<any>();
    tareas = fakeRepo<any>();
    preguntas = fakeRepo<any>();
    service = new EstudiosService(estudios as any, tareas as any, preguntas as any);
  });

  it('crea un estudio en estado borrador', async () => {
    const estudio = await service.crear({ tipo: TipoEstudio.PROTOTYPE_TEST, titulo: 'Checkout nuevo' }, 'user-1');
    expect(estudio.estado).toBe(EstadoEstudio.BORRADOR);
    expect(estudio.creadoPor).toBe('user-1');
  });

  it('no permite publicar un estudio sin tareas', async () => {
    const estudio = await service.crear({ tipo: TipoEstudio.PROTOTYPE_TEST, titulo: 'Checkout nuevo' }, 'user-1');
    estudios.findOne.mockResolvedValueOnce({ ...estudio, tareas: [] });
    await expect(service.publicar(estudio.id!)).rejects.toBeInstanceOf(BadRequestException);
  });

  it('publica un estudio con titulo y al menos una tarea', async () => {
    const estudio = await service.crear({ tipo: TipoEstudio.PROTOTYPE_TEST, titulo: 'Checkout nuevo' }, 'user-1');
    estudios.findOne.mockResolvedValueOnce({
      ...estudio,
      tareas: [{ id: 't1', enunciado: 'Completa el pago', criterioExito: 'llega a la pantalla de exito', tiempoObjetivoSeg: 60, orden: 0 }],
    });
    const publicado = await service.publicar(estudio.id!);
    expect(publicado.estado).toBe(EstadoEstudio.PUBLICADO);
  });

  it('lanza NotFoundException si el estudio no existe', async () => {
    await expect(service.obtener('no-existe')).rejects.toBeInstanceOf(NotFoundException);
  });
});
