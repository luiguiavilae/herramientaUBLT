import { BadRequestException } from '@nestjs/common';
import { EntrevistaOrchestratorService } from './entrevista-orchestrator.service';
import { EstadoEntrevista } from './entities/entrevista-ia.entity';
import { RuleBasedInterviewProvider } from './llm/rule-based-interview.provider';
import { BasicContentSafetyChecker } from './content-safety/basic-content-safety.checker';
import { TranscripcionService } from './transcripcion.service';
import { ResumenService } from './resumen.service';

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
    findOneOrFail: jest.fn(async ({ where }: { where: Record<string, unknown> }) => {
      const [key, value] = Object.entries(where)[0];
      const found = [...store.values()].find((item: any) => item[key] === value);
      if (!found) throw new Error('not found');
      return found;
    }),
    find: jest.fn(async ({ where }: { where: Record<string, unknown> }) => {
      const [key, value] = Object.entries(where)[0];
      return [...store.values()]
        .filter((item: any) => item[key] === value)
        .sort((a: any, b: any) => a.timestamp - b.timestamp);
    }),
  };
}

const GUIA = 'Tema uno\nTema dos';

describe('EntrevistaOrchestratorService', () => {
  let entrevistas: ReturnType<typeof fakeRepo>;
  let mensajes: ReturnType<typeof fakeRepo>;
  let service: EntrevistaOrchestratorService;
  let contadorTimestamp = 0;

  beforeEach(() => {
    entrevistas = fakeRepo();
    mensajes = fakeRepo();
    contadorTimestamp = 0;
    const mensajesOriginalCreate = mensajes.create;
    mensajes.create = jest.fn((data: any) => mensajesOriginalCreate({ ...data, timestamp: new Date(++contadorTimestamp) }));

    service = new EntrevistaOrchestratorService(
      entrevistas as any,
      mensajes as any,
      new RuleBasedInterviewProvider(),
      new BasicContentSafetyChecker(),
      new TranscripcionService(),
      new ResumenService(new RuleBasedInterviewProvider()),
    );
  });

  it('al iniciar, crea la entrevista y registra la primera pregunta de la IA', async () => {
    const resultado = await service.iniciarEntrevista('estudio-1', 'sesion-1', GUIA);
    expect(resultado.estado).toBe(EstadoEntrevista.EN_PROGRESO);
    expect(resultado.mensajes).toHaveLength(1);
    expect(resultado.mensajes[0].texto).toBe('Tema uno');
  });

  it('iniciar es idempotente: no duplica la entrevista si ya existe para la sesion', async () => {
    await service.iniciarEntrevista('estudio-1', 'sesion-1', GUIA);
    const segunda = await service.iniciarEntrevista('estudio-1', 'sesion-1', GUIA);
    expect(segunda.mensajes).toHaveLength(1);
    expect(entrevistas.store.size).toBe(1);
  });

  it('procesa la respuesta del participante y avanza al siguiente topico', async () => {
    await service.iniciarEntrevista('estudio-1', 'sesion-1', GUIA);
    const resultado = await service.procesarMensajeParticipante('sesion-1', 'Me gustó mucho');
    expect(resultado).toEqual({ texto: 'Tema dos', finalizada: false });
  });

  it('finaliza la entrevista, genera transcripcion y resumen tras el ultimo topico', async () => {
    await service.iniciarEntrevista('estudio-1', 'sesion-1', GUIA);
    await service.procesarMensajeParticipante('sesion-1', 'Respuesta 1');
    await service.procesarMensajeParticipante('sesion-1', 'Respuesta 2');

    const entrevista = await entrevistas.findOneOrFail({ where: { sesionId: 'sesion-1' } });
    expect((entrevista as any).estado).toBe(EstadoEntrevista.FINALIZADA);
    expect((entrevista as any).transcripcionRef).toContain('Entrevistador');
    expect((entrevista as any).resumenIa).toContain('Respuesta 1');
  });

  it('rechaza un mensaje del participante que contiene datos sensibles, sin llamar al proveedor de IA', async () => {
    await service.iniciarEntrevista('estudio-1', 'sesion-1', GUIA);
    await expect(service.procesarMensajeParticipante('sesion-1', 'mi cuenta es 12345678901')).rejects.toBeInstanceOf(
      BadRequestException,
    );
    const historial = await mensajes.find({ where: { entrevistaId: (await entrevistas.findOneOrFail({ where: { sesionId: 'sesion-1' } }) as any).id } });
    expect(historial).toHaveLength(1); // solo la pregunta inicial de la IA, no se guardo el mensaje bloqueado
  });

  it('rechaza continuar una entrevista ya finalizada', async () => {
    await service.iniciarEntrevista('estudio-1', 'sesion-1', GUIA);
    await service.procesarMensajeParticipante('sesion-1', 'Respuesta 1');
    await service.procesarMensajeParticipante('sesion-1', 'Respuesta 2');
    await expect(service.procesarMensajeParticipante('sesion-1', 'otra respuesta')).rejects.toBeInstanceOf(
      BadRequestException,
    );
  });
});
