// ============================================================================
// Adaptador del flujo oficial de la TESIS DE GRADO (lado del estudiante).
//
// Toda la lógica compartida vive en el núcleo (`@/modules/tramites/utils/
// flujo`). Aquí se declara la terminología de la modalidad y las fases que
// Kardex realmente recorre. La publicación del documento es un trámite aislado
// y no forma parte de las fases: la defensa titula directamente.
// ============================================================================
import {
  countdownDe as countdownBase,
  crearDescripciones,
  faseDe as faseDeBase,
} from '@/modules/tramites/utils/flujo';

/** Nombre de la modalidad a la que corresponde este adaptador. */
export const MODALIDAD = 'Tesis de Grado';

/** Fases del flujo de Tesis, en el orden de los módulos que guarda Kardex. */
export const FASES_TESIS = [
  { id: 'solicitud', label: 'Solicitud', icon: 'file-text', estados: ['solicitud_presentada'] },
  { id: 'consejo', label: 'Revisión', icon: 'shield', estados: ['pendiente_concejo_universitario', 'perfil_rechazado'] },
  { id: 'tema', label: 'Tema y Tutor', icon: 'book', estados: ['perfil_aprobado'] },
  { id: 'investigacion', label: 'Investigación', icon: 'search', estados: ['tutor_asignado', 'investigacion_en_desarrollo'] },
  { id: 'revision', label: 'Tribunal Revisor', icon: 'eye', estados: ['tema_aprobado', 'documento_final_presentado', 'comision_revisora', 'tribunal_asignado', 'suficiente', 'insuficiente'] },
  { id: 'defensa', label: 'Defensa', icon: 'award', estados: ['titulado', 'reprobado', 'solicitud_fecha_defensa', 'defensa_programada', 'defensa_en_curso', 'defensa_aprobada', 'correcciones_90_dias', 'aprobado'] },
];

/** Explicación amigable de cada estado para el seguimiento del estudiante. */
export const DESCRIPCION_ESTADO = crearDescripciones('tesis', 'perfil de tesis');

export {
  ESTADOS_SOLICITAR_DEFENSA,
  puedeSolicitarFechaDefensa,
  reoptarInfo,
} from '@/modules/tramites/utils/flujo';

/** Fase de Tesis a la que pertenece un estado. */
export function faseDe(estado) {
  return faseDeBase(estado, FASES_TESIS);
}

/**
 * Devuelve la fecha límite activa para mostrar la cuenta regresiva según el
 * estado actual de la tesis.
 *
 * @param {Object} tramite Trámite con `estado_actual` y `hitos`.
 * @returns {{titulo:string, fechaInicio:string, fechaLimite:string, descripcion:string}|null}
 *          Configuración del countdown o null si no aplica.
 */
export function countdownDe(tramite) {
  return countdownBase(tramite, 'tesis');
}
