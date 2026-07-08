export interface EventoInteraccion {
  tipo: 'click' | 'navegacion';
  timestampMs: number;
  detalle: Record<string, unknown>;
}

/**
 * Registro de eventos sobre el prototipo embebido. El detalle exacto que se puede
 * capturar depende del resultado del spike T005 (ver plan.md): si el proveedor de
 * prototipado no expone coordenadas de click dentro del iframe, esta funcion solo
 * podra registrar eventos de navegacion entre pantallas, no clicks pixel-precisos.
 */
export function crearRegistradorDeEventos() {
  const eventos: EventoInteraccion[] = [];

  return {
    eventos,
    registrarNavegacion(detalle: Record<string, unknown>) {
      eventos.push({ tipo: 'navegacion', timestampMs: Date.now(), detalle });
    },
    registrarClick(detalle: Record<string, unknown>) {
      eventos.push({ tipo: 'click', timestampMs: Date.now(), detalle });
    },
    exportar() {
      return [...eventos];
    },
  };
}
