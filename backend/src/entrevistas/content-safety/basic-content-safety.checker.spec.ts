import { BasicContentSafetyChecker } from './basic-content-safety.checker';

describe('BasicContentSafetyChecker', () => {
  const checker = new BasicContentSafetyChecker();

  it('permite un mensaje normal', async () => {
    await expect(checker.verificar('Me pareció fácil de usar')).resolves.toEqual({ permitido: true });
  });

  it('bloquea un mensaje con un numero largo (posible cuenta/documento)', async () => {
    const resultado = await checker.verificar('Mi cuenta es 12345678901');
    expect(resultado.permitido).toBe(false);
  });

  it('bloquea un mensaje que menciona una contraseña', async () => {
    const resultado = await checker.verificar('Mi contraseña es 1234');
    expect(resultado.permitido).toBe(false);
  });
});
