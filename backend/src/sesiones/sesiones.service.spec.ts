import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { SesionesService } from './sesiones.service';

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
    findOne: jest.fn(async ({ where }: { where: Record<string, unknown> }) => {
      const [key, value] = Object.entries(where)[0];
      return [...store.values()].find((item: any) => item[key] === value) ?? null;
    }),
  };
}

describe('SesionesService', () => {
  let sesiones: ReturnType<typeof fakeRepo>;
  let consentimientos: ReturnType<typeof fakeRepo>;
  let respuestasTarea: ReturnType<typeof fakeRepo>;
  let respuestasEncuesta: ReturnType<typeof fakeRepo>;
  let service: SesionesService;

  beforeEach(() => {
    sesiones = fakeRepo();
    consentimientos = fakeRepo();
    respuestasTarea = fakeRepo();
    respuestasEncuesta = fakeRepo();
    service = new SesionesService(sesiones as any, consentimientos as any, respuestasTarea as any, respuestasEncuesta as any);
  });

  it('crea una sesion con un token de acceso unico', async () => {
    const sesion = await service.crear({ estudioId: 'e1', participanteId: 'p1' });
    expect(sesion.tokenAcceso).toBeDefined();
    expect(sesion.consentimientoId).toBeNull();
  });

  it('lanza NotFoundException si el token no existe', async () => {
    await expect(service.obtenerPorToken('token-inexistente')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('rechaza registrar una respuesta de tarea sin consentimiento previo', async () => {
    const sesion = await service.crear({ estudioId: 'e1', participanteId: 'p1' });
    await expect(
      service.registrarRespuestaTarea(sesion.tokenAcceso, { tareaId: 't1', tiempoSeg: 30, exito: true }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('permite registrar respuestas de tarea despues de registrar el consentimiento', async () => {
    const sesion = await service.crear({ estudioId: 'e1', participanteId: 'p1' });
    await service.registrarConsentimiento(sesion.tokenAcceso, { versionTexto: 'v1' });
    const respuesta = await service.registrarRespuestaTarea(sesion.tokenAcceso, {
      tareaId: 't1',
      tiempoSeg: 30,
      exito: true,
    });
    expect(respuesta.exito).toBe(true);
  });

  it('rechaza registrar una respuesta de encuesta sin consentimiento previo', async () => {
    const sesion = await service.crear({ estudioId: 'e1', participanteId: 'p1' });
    await expect(
      service.registrarRespuestaEncuesta(sesion.tokenAcceso, { preguntaId: 'q1', valor: '5' }),
    ).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('obtenerSinIniciar encuentra la sesion por id sin marcar fechaInicio', async () => {
    const sesion = await service.crear({ estudioId: 'e1', participanteId: 'p1' });
    const encontrada = await service.obtenerSinIniciar(sesion.id!);
    expect(encontrada.fechaInicio).toBeNull();
  });

  it('obtenerSinIniciar lanza NotFoundException si el id no existe', async () => {
    await expect(service.obtenerSinIniciar('id-inexistente')).rejects.toBeInstanceOf(NotFoundException);
  });
});
