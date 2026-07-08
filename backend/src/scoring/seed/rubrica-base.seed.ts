import { MetricaEjecucion } from '../entities/peso-metrica-ejecucion.entity';

export const VERSION_BASE = 'v1-base';

export const CRITERIOS_CONSTRUCCION_BASE = [
  { codigo: 'C1', nombre: 'Objetivo de la prueba definido', descripcion: 'La prueba declara que decision de diseno/producto busca validar.', pesoMax: 4 },
  { codigo: 'C2', nombre: 'Escenario y tareas sin sesgo', descripcion: 'Tareas redactadas en lenguaje del usuario, sin pistas que revelen la respuesta correcta.', pesoMax: 4 },
  { codigo: 'C3', nombre: 'Criterio de exito/fracaso por tarea', descripcion: 'Cada tarea tiene definido, antes de correr la prueba, que cuenta como completarla con exito.', pesoMax: 4 },
  { codigo: 'C4', nombre: 'Metricas coherentes con el objetivo', descripcion: 'Las metricas elegidas son adecuadas para lo que se quiere aprender.', pesoMax: 4 },
  { codigo: 'C5', nombre: 'Muestra y segmento adecuados', descripcion: 'Cantidad de participantes y perfil coherente con el objetivo del estudio.', pesoMax: 4 },
  { codigo: 'C6', nombre: 'Tiempo objetivo por tarea definido', descripcion: 'Se definio un tiempo esperado de referencia por tarea.', pesoMax: 4 },
] as const;

export const PESOS_EJECUCION_BASE = [
  { metrica: MetricaEjecucion.TASA_FINALIZACION, peso: 0.3 },
  { metrica: MetricaEjecucion.TIEMPO_TAREA, peso: 0.25 },
  { metrica: MetricaEjecucion.PERCEPCION_USABILIDAD, peso: 0.25 },
  { metrica: MetricaEjecucion.SEQ, peso: 0.2 },
] as const;
