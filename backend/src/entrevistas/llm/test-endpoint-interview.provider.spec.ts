import { TestLlmEndpointProvider } from './test-endpoint-interview.provider';

function mockFetchOnce(status: number, body: string) {
  (global as any).fetch = jest.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    text: async () => body,
  });
}

describe('TestLlmEndpointProvider', () => {
  const config = { url: 'https://poc-test-llm.example/test/test-llm' };

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('envia el body en la forma {messages:[{role,content}]} esperada por el endpoint', async () => {
    mockFetchOnce(200, 'Respuesta de prueba');
    const provider = new TestLlmEndpointProvider(config);
    await provider.generarSiguienteMensaje({ guiaTopicos: 'Tema uno', historial: [] });

    expect(fetch).toHaveBeenCalledWith(
      config.url,
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      }),
    );
    const body = JSON.parse((fetch as jest.Mock).mock.calls[0][1].body);
    expect(body.messages[0]).toEqual({ role: 'system', content: expect.stringContaining('Tema uno') });
  });

  it('interpreta una respuesta de texto plano (no JSON) como el mensaje directamente', async () => {
    mockFetchOnce(200, 'El BCP es el banco más grande de Perú.');
    const provider = new TestLlmEndpointProvider(config);
    const resultado = await provider.generarSiguienteMensaje({ guiaTopicos: 'Tema uno', historial: [] });
    expect(resultado.texto).toBe('El BCP es el banco más grande de Perú.');
    expect(resultado.finalizada).toBe(false);
  });

  it('interpreta una respuesta JSON estilo OpenAI (choices[0].message.content)', async () => {
    mockFetchOnce(200, JSON.stringify({ choices: [{ message: { content: 'Hola, soy la IA' } }] }));
    const provider = new TestLlmEndpointProvider(config);
    const resultado = await provider.generarSiguienteMensaje({ guiaTopicos: 'Tema uno', historial: [] });
    expect(resultado.texto).toBe('Hola, soy la IA');
  });

  it('interpreta una respuesta JSON simple {content: "..."}', async () => {
    mockFetchOnce(200, JSON.stringify({ content: 'Respuesta simple' }));
    const provider = new TestLlmEndpointProvider(config);
    const resultado = await provider.generarSiguienteMensaje({ guiaTopicos: 'Tema uno', historial: [] });
    expect(resultado.texto).toBe('Respuesta simple');
  });

  it('detecta y quita la marca [FIN_ENTREVISTA]', async () => {
    mockFetchOnce(200, 'Gracias por participar. [FIN_ENTREVISTA]');
    const provider = new TestLlmEndpointProvider(config);
    const resultado = await provider.generarSiguienteMensaje({ guiaTopicos: 'Tema uno', historial: [] });
    expect(resultado.finalizada).toBe(true);
    expect(resultado.texto).toBe('Gracias por participar.');
  });

  it('lanza un error si el endpoint responde con un estado HTTP de error', async () => {
    mockFetchOnce(500, 'error interno');
    const provider = new TestLlmEndpointProvider(config);
    await expect(provider.generarSiguienteMensaje({ guiaTopicos: 'Tema uno', historial: [] })).rejects.toThrow();
  });
});
