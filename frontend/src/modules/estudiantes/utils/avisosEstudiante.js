// ============================================================================
// Avisos del portal del estudiante.
//
// Una sola fuente de verdad: el trámite que entrega la API
// (`/estudiante/tramite-activo`). No hay estados paralelos ni caché propia:
// cada vez que la vista vuelve a consultar el trámite, `avisosDe` recalcula
// los avisos con los datos más recientes.
//
// Para Tesis de Grado y Trabajo Dirigido se muestra UN aviso por módulo:
//
//   1. Módulos ya completados: qué se registró y la fecha.
//   2. Módulo actual: estado, detalle y siguiente paso.
//
// Así se evita repetir el mismo evento y se reflejan los cambios que se
// guardan sin cambiar de estado (por ejemplo, las notas del tribunal).
// ============================================================================
import { ESTADOS_ERROR, formatoEstado } from '@/modules/tramites/utils/estados';
import {
  ACCION_ESTUDIANTE,
  ACCION_KARDEX,
  SIN_ACCION,
  mensajeDeEstado,
} from '@/modules/tramites/utils/mensajesEstado';
import {
  configDeTramite,
  moduloEnProgreso,
  modulosDe,
  proximoModuloPendiente as proximoTitulacion,
} from '@/modules/tramites/utils/flujoTitulacion';
import {
  esFlujoExamen,
  esReabrible,
  modulosExamen,
  proximoModuloPendiente as proximoExamen,
} from '@/modules/examen/utils/flujoExamen';
import {
  esFlujoExcelencia,
  modulosExcelencia,
  proximoModuloPendiente as proximoExcelencia,
} from '@/modules/excelencia/utils/flujoExcelencia';

const DESCRIPCIONES_EXAMEN = {
  verificacion_intentos: 'Verificación de tu documentación y de los intentos disponibles.',
  habilitacion_examen: 'Habilitación para rendir el examen mediante resolución.',
  sorteo_teorico: 'Sorteo del examen teórico: tema, fecha y modalidad.',
  resolucion_resultado_teorico: 'Resolución de aprobación del resultado teórico.',
  sorteo_especialidad: 'Sorteo del examen de especialidad: tema y fecha.',
  resolucion_asignacion_notas: 'Resolución que habilita la asignación de notas.',
  asignacion_notas: 'Asignación de las notas de ambos exámenes y resultado final.',
  reporte: 'Reporte final de tu Examen de Grado.',
};

/** Estilos visuales de cada tipo de aviso. */
export const ESTILOS_AVISO = {
  error: {
    clase: 'border-red-500/40 bg-red-900/30',
    iconoClase: 'bg-red-500/15 text-red-700 ring-red-500/30',
    tituloClase: 'text-red-900',
    textoClase: 'text-red-800',
    etiquetaClase: 'bg-red-500/15 text-red-700 ring-red-500/30',
  },
  warning: {
    clase: 'border-amber-500/40 bg-amber-500/10',
    iconoClase: 'bg-amber-500/15 text-amber-700 ring-amber-500/30',
    tituloClase: 'text-amber-900',
    textoClase: 'text-amber-900',
    etiquetaClase: 'bg-amber-500/15 text-amber-800 ring-amber-500/30',
  },
  info: {
    clase: 'border-white/10 bg-white/5',
    iconoClase: 'bg-orange-500/15 text-orange-700 ring-orange-500/30',
    tituloClase: 'text-slate-900',
    textoClase: 'text-slate-700',
    etiquetaClase: 'bg-orange-500/15 text-orange-700 ring-orange-500/30',
  },
  success: {
    clase: 'border-emerald-500/30 bg-emerald-500/10',
    iconoClase: 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/30',
    tituloClase: 'text-emerald-900',
    textoClase: 'text-emerald-800',
    etiquetaClase: 'bg-emerald-500/15 text-emerald-800 ring-emerald-500/30',
  },
};

/** Crea un aviso con los estilos de su tipo. */
function crearAviso(tipo, { id, titulo, descripcion, detalles = [], icon = 'info', etiqueta = '', modulo = '', siguiente = '' }) {
  return {
    id,
    // Tipo semántico del aviso (error, warning, info, success). Lo usa la
    // vista de seguimiento para elegir el tono sin depender del icono.
    tipo,
    titulo,
    descripcion,
    detalles: detalles.filter(Boolean),
    icon,
    etiqueta,
    modulo,
    siguiente,
    ...ESTILOS_AVISO[tipo],
  };
}

/** Presentación de cada tipo de siguiente paso. */
const PRESENTACION_SIGUIENTE = {
  [ACCION_ESTUDIANTE]: { tipo: 'warning', icon: 'alert-triangle', etiqueta: 'Acción tuya' },
  [ACCION_KARDEX]: { tipo: 'info', icon: 'clock', etiqueta: 'En curso' },
  [SIN_ACCION]: { tipo: 'success', icon: 'check-circle', etiqueta: 'Concluido' },
};

/** Fecha corta legible (YYYY-MM-DD) para el aviso de cambio. */
function fechaLegible(iso) {
  if (!iso) return '';
  const fecha = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' });
}

/** Normaliza un texto para comparar títulos y detalles sin tildes ni signos. */
function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Quita del historial los textos internos que no aportan nada al estudiante
 * (por ejemplo, "Módulo 'tribunal_revisor' del flujo de titulación completado.").
 */
function limpiarObservacion(texto) {
  return String(texto || '')
    .replace(/Módulo\s+'[^']+'\s+del flujo de titulación completado\.?/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/^[\s.,;:·-]+/, '')
    .trim();
}

/** Último registro de un estado en el historial del trámite. */
function ultimoEvento(tramite, estado) {
  return [...(tramite?.estados || [])]
    .filter((evento) => evento.nombre_estado === estado)
    .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')))
    .pop() || null;
}

/** Observación registrada para un estado, sin textos internos. */
function observacionDeEstado(tramite, estado) {
  return limpiarObservacion(ultimoEvento(tramite, estado)?.observaciones);
}

/** Detalle puntual del estado actual; si hay una observación, esa manda. */
function detalleDeEstado(info, tramite) {
  const estado = tramite?.estado_actual;
  const observacion = ESTADOS_ERROR.includes(estado)
    ? observacionDeEstado(tramite, estado)
    : '';
  const detalle = observacion || limpiarObservacion(info?.detalle);

  // Título y detalle no deben repetir la misma frase.
  if (detalle && normalizar(detalle) === normalizar(info?.actual)) return '';
  return detalle;
}

/** Convierte el estado actual del trámite en el aviso de "siguiente paso". */
function avisoSiguiente(info, modulo, tramite) {
  if (!info) return null;
  const presentacion = PRESENTACION_SIGUIENTE[info.siguiente.accion] || PRESENTACION_SIGUIENTE[ACCION_KARDEX];
  const esError = ESTADOS_ERROR.includes(tramite?.estado_actual);

  return crearAviso(esError ? 'error' : presentacion.tipo, {
    id: 'siguiente-paso',
    titulo: info.actual,
    descripcion: detalleDeEstado(info, tramite),
    siguiente: info.siguiente.texto,
    icon: esError ? 'alert-triangle' : presentacion.icon,
    etiqueta: esError ? 'Observado' : presentacion.etiqueta,
    detalles: info.paso ? [info.paso] : [],
    modulo,
  });
}

/** Id del módulo que representa la acción actual (o la última completada). */
function moduloActual(modulos, indice) {
  if (!modulos?.length) return '';
  if (indice <= 0) return modulos[0].id;
  return (modulos[indice - 1] || modulos[0]).id;
}

/** Módulo del flujo de Excelencia donde está el trámite según su estado. */
function moduloDeEstadoExcelencia(estado) {
  const modulo = {
    solicitud_presentada: 'inicio_tramite',
    tribunal_designado: 'designacion_tribunal',
    informe_tribunal_registrado: 'informe_tribunal',
    resolucion_hcc_registrada: 'resolucion_hcc',
    acta_lectura_registrada: 'acta_lectura',
    titulado: 'reporte',
  };

  return modulo[estado] || '';
}

/**
 * Acción del flujo en la que debe mostrarse el aviso.
 *
 * - Si el siguiente paso lo ejecuta KARDEX, el aviso se ancla al primer módulo
 *   pendiente: al guardar y continuar, el aviso pasa automáticamente al
 *   siguiente paso del flujo.
 * - Si el siguiente paso es del estudiante, se ancla a la última acción que
 *   KARDEX ejecutó (no hay un módulo propio para la acción del estudiante).
 * - Tesis y Excelencia describen el estado alcanzado, por lo que el aviso se
 *   ancla al módulo de ese estado y no al que queda pendiente.
 */
function moduloAviso(tramite, info) {
  let modulos;
  let indice;

  if (esFlujoExamen(tramite)) {
    modulos = modulosExamen(tramite);
    indice = proximoExamen(tramite);
  } else if (esFlujoExcelencia(tramite)) {
    modulos = modulosExcelencia(tramite);
    indice = proximoExcelencia(tramite);

    const moduloEstado = moduloDeEstadoExcelencia(tramite.estado_actual);
    if (moduloEstado && modulos.some((m) => m.id === moduloEstado)) return moduloEstado;
  } else {
    const config = configDeTramite(tramite);
    if (!config) return '';
    modulos = modulosDe(config);
    indice = proximoTitulacion(tramite);

    const moduloEstado = moduloEnProgreso(tramite);
    if (moduloEstado && modulos.some((m) => m.id === moduloEstado)) return moduloEstado;
  }

  if (!modulos?.length) return '';

  if (info?.siguiente?.accion === ACCION_KARDEX && indice >= 0 && modulos[indice]) {
    return modulos[indice].id;
  }

  return moduloActual(modulos, indice);
}

/**
 * Avisos de los eventos que registró KARDEX en las modalidades que no son del
 * flujo de titulación (Examen de Grado y Excelencia Académica).
 *
 * Se devuelve solo el último cambio, con un título corto y la fecha como
 * detalle. La lista se recalcula con el trámite recibido, sin caché.
 *
 * @param {Array} actualizaciones Acciones del "Flujo seguido por Kardex".
 */
function avisosCambios(actualizaciones) {
  if (!actualizaciones?.length) return [];
  const completadas = actualizaciones.filter((act) => act.completado);
  if (!completadas.length) return [];

  const act = completadas[completadas.length - 1];
  return [crearAviso('success', {
    id: `cambio-${act.id}`,
    titulo: act.badge || act.label || 'Paso completado',
    descripcion: act.fecha
      ? `Completado el ${fechaLegible(act.fecha)}`
      : 'Completado.',
    icon: 'check-circle',
    modulo: act.id,
  })];
}

// ----------------------------------------------------------------------------
// Tesis de Grado y Trabajo Dirigido: un aviso puntual por módulo.
// ----------------------------------------------------------------------------

/**
 * Un módulo del flujo solo se considera terminado cuando su estado objetivo
 * ya se alcanzó. En la defensa, guardar los pasos 1 o 2 no equivale a titularse.
 */
function moduloCompletado(act, tramite) {
  if (!act.completado) return false;
  if (act.id !== 'defensa') return true;
  return ['defensa_aprobada', 'titulado', 'aprobado'].includes(tramite?.estado_actual);
}

/** Aviso puntual de un módulo completado: título corto y fecha. */
function avisoModulo(act) {
  const titulo = act.badge || act.label || formatoEstado(act.id);
  return crearAviso('success', {
    id: `modulo-${act.id}`,
    titulo,
    descripcion: act.fecha
      ? `Completado el ${fechaLegible(act.fecha)}`
      : 'Completado.',
    icon: 'check-circle',
    modulo: act.id,
  });
}

/**
 * Avisos de Tesis de Grado y Trabajo Dirigido.
 *
 * Se construyen desde las actualizaciones del flujo (que se alimentan de
 * `hitos.modulos` y del historial) y desde el mensaje del estado actual. El
 * módulo actual reemplaza a su aviso de completado para no duplicar la misma
 * información. Si KARDEX guarda datos sin cambiar de estado, el mensaje del
 * estado actual se recalcula y el aviso cambia.
 *
 * @param {Object} tramite Trámite del flujo de titulación.
 * @param {Array} actualizaciones Acciones del "Flujo seguido por Kardex".
 * @param {Object|null} info Mensaje del estado actual (`mensajeDeEstado`).
 */
function avisosTitulacion(tramite, actualizaciones, info) {
  const estadoAviso = avisoSiguiente(info, moduloAviso(tramite, info), tramite);

  const avisos = actualizaciones
    .filter((act) => moduloCompletado(act, tramite))
    .filter((act) => act.id !== estadoAviso?.modulo)
    .map((act) => avisoModulo(act));

  if (estadoAviso) avisos.push(estadoAviso);

  return avisos;
}

/**
 * Avisos del trámite activo.
 *
 * Devuelve los avisos de los módulos completados y, al final, el estado actual
 * con su detalle y el siguiente paso. Todo se calcula con el `tramite`
 * recibido: es la misma fuente de verdad que usan las tarjetas del flujo.
 */
export function avisosDe(tramite, actualizaciones = []) {
  const estado = tramite?.estado_actual;
  if (!tramite || !estado) return [];

  let info = null;
  if (esFlujoExamen(tramite)) info = pasoExamen(tramite, estado);
  else info = mensajeDeEstado(tramite);

  // Tesis de Grado y Trabajo Dirigido comparten el flujo por módulos.
  if (configDeTramite(tramite)) {
    return avisosTitulacion(tramite, actualizaciones, info);
  }

  const lista = avisosCambios(actualizaciones);
  const siguiente = avisoSiguiente(info, moduloAviso(tramite, info), tramite);
  if (siguiente) lista.push(siguiente);

  return lista;
}

/** Próximo paso del flujo de Examen de Grado, con la forma de `mensajeDeEstado`. */
function pasoExamen(tramite, estado) {
  if (['aprobado', 'rechazado', 'titulado'].includes(estado)) return null;

  if (esReabrible(tramite)) {
    return {
      actual: 'Reapertura de tu examen',
      detalle: 'Reprobaste uno o ambos exámenes.',
      siguiente: { accion: ACCION_ESTUDIANTE, texto: 'Reapertura del examen para rendir un nuevo intento' },
    };
  }

  const modulos = modulosExamen(tramite);
  const indice = proximoExamen(tramite);
  if (indice < 0 || !modulos[indice]) return null;

  const modulo = modulos[indice];
  const siguienteModulo = modulos[indice + 1];
  const nombreModulo = (m) => (
    m?.id === 'resolucion_asignacion_notas'
      ? 'Resolución HCC del resultado del exámen de especialidad'
      : m?.label
  );
  return {
    actual: nombreModulo(modulo),
    detalle: DESCRIPCIONES_EXAMEN[modulo.id] || 'Este paso está en curso.',
    siguiente: { accion: ACCION_KARDEX, texto: nombreModulo(siguienteModulo) || 'Ninguno. Tu trámite está concluido.' },
    paso: `Paso ${indice + 1} de ${modulos.length}`,
  };
}
