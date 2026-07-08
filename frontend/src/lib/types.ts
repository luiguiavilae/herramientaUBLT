export type TipoEstudio = 'prototype_test' | 'five_second_test' | 'ai_interview';

export interface Estudio {
  id: string;
  tipo: TipoEstudio;
  titulo: string;
  objetivo: string | null;
  estado: 'borrador' | 'publicado' | 'cerrado';
  tareas?: Tarea[];
  prototipos?: PrototipoRef[];
}

export interface PrototipoRef {
  id: string;
  estudioId: string;
  proveedor: string;
  urlEmbed: string;
}

export interface Tarea {
  id: string;
  estudioId: string;
  enunciado: string;
  criterioExito: string;
  tiempoObjetivoSeg: number;
  orden: number;
}

export interface Scores {
  scoreConstruccion: number | null;
  scoreEjecucion: number | null;
  scoreGeneral: number | null;
  rubricaVersionId: string | null;
  ponderacionVersionId: string | null;
}
