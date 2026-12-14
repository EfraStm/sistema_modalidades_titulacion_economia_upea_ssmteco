// ============================================================================
// Avisos del portal del estudiante dentro del "Flujo seguido por Kardex":
//
//   1. Los eventos que KARDEX registró. En Tesis de Grado se muestra un aviso
//      por CADA evento del historial del trámite (incluidos los pasos
//      intermedios); en las demás modalidades, el último cambio registrado.
//   2. El estado actual, su detalle y el siguiente paso del estudiante. Los
//      textos vienen de `tramites/utils/mensajesEstado`.
//
// Cada aviso incluye `modulo`, el id de la acción del flujo bajo la cual debe
// mostrarse.
// ============================================================================
import { crearDescripciones } from '@/modules/tramites/utils/flujo';
import { ESTADOS_ERROR, ESTADOS_OK, formatoEstado } from '@/modules/tramites/utils/estados';
import {
  ACCION_ESTUDIANTE,
  ACCION_KARDEX,
  SIN_ACCION,
  mensajeDeEstado,
} from '@/modules/tramites/utils/mensajesEstado';
import {
  configDeTramite,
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
    iconoClase: 'bg-red-500/15 text-red-300 ring-red-500/30',
    tituloClase: 'text-red-200',
    textoClase: 'text-red-100/80',
    etiquetaClase: 'bg-red-500/15 text-red-300 ring-red-500/30',
  },
  warning: {
    clase: 'border-amber-500/40 bg-amber-500/10',
    iconoClase: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    tituloClase: 'text-amber-100',
    textoClase: 'text-amber-100/80',
    etiquetaClase: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
  },
  info: {
    clase: 'border-white/10 bg-white/5',
    iconoClase: 'bg-orange-500/15 text-orange-300 ring-orange-500/30',
    tituloClase: 'text-white',
    textoClase: 'text-slate-300',
    etiquetaClase: 'bg-orange-500/15 text-orange-200 ring-orange-500/30',
  },
  success: {
    clase: 'border-emerald-500/30 bg-emerald-500/10',
    iconoClase: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
    tituloClase: 'text-emerald-200',
    textoClase: 'text-emerald-100/80',
    etiquetaClase: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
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

/** Convierte el estado actual del trámite en el aviso de "siguiente paso". */
function avisoSiguiente(info, modulo) {
  if (!info) return null;
  const presentacion = PRESENTACION_SIGUIENTE[info.siguiente.accion] || PRESENTACION_SIGUIENTE[ACCION_KARDEX];

  return crearAviso(presentacion.tipo, {
    id: 'siguiente-paso',
    titulo: info.actual,
    descripcion: info.detalle,
    siguiente: info.siguiente.texto,
    icon: presentacion.icon,
    etiqueta: presentacion.etiqueta,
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

/**
 * Módulo del flujo de titulación en el que está el trámite según su estado.
 * El tutor y la nota de suficiencia pertenecen a "Tema y tutor" aunque el
 * estado siguiente sea el tribunal.
 */
function moduloDeEstadoTitulacion(estado, config) {
  const modulo = {
    solicitud_presentada: config.moduloPerfil,
    pendiente_concejo_universitario: config.moduloPerfil,
    perfil_rechazado: config.moduloPerfil,
    perfil_aprobado: 'aprobacion_tema',
    tutor_asignado: 'aprobacion_tema',
    tema_aprobado: 'aprobacion_tema',
    investigacion_en_desarrollo: 'aprobacion_tema',
    documento_final_presentado: 'aprobacion_tema',
    tribunal_asignado: 'tribunal_revisor',
    comision_revisora: 'tribunal_revisor',
    suficiente: 'tribunal_revisor',
    insuficiente: 'tribunal_revisor',
    solicitud_fecha_defensa: 'defensa',
    defensa_programada: 'defensa',
    defensa_en_curso: 'defensa',
    defensa_aprobada: 'defensa',
    correcciones_90_dias: 'defensa',
    titulado: 'defensa',
    reprobado: 'defensa',
    aprobado: 'defensa',
  };

  return modulo[estado] || '';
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

    const moduloEstado = moduloDeEstadoTitulacion(tramite.estado_actual, config);
    if (moduloEstado && modulos.some((m) => m.id === moduloEstado)) return moduloEstado;
  }

  if (!modulos?.length) return '';

  if (info?.siguiente?.accion === ACCION_KARDEX && indice >= 0 && modulos[indice]) {
    return modulos[indice].id;
  }

  return moduloActual(modulos, indice);
}

/** Fecha corta legible (YYYY-MM-DD) para el aviso de cambio. */
function fechaLegible(iso) {
  if (!iso) return '';
  const fecha = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' });
}

/**
 * Avisos de los eventos que registró KARDEX en el flujo.
 *
 * En las modalidades que no son Tesis se devuelve solo el último cambio (o
 * todos, si `todos` es true). Tesis usa el historial de estados para mostrar
 * cada evento, incluidos los pasos intermedios de un mismo módulo.
 *
 * @param {Array} actualizaciones Acciones del "Flujo seguido por Kardex".
 * @param {boolean} [todos=false] Si se muestran todos los módulos o solo el último.
 */
function avisosCambios(actualizaciones, todos = false) {
  if (!actualizaciones?.length) return [];
  const completadas = actualizaciones.filter((act) => act.completado);
  if (!completadas.length) return [];

  const eventos = todos ? completadas : [completadas[completadas.length - 1]];
  return eventos.map((act) => crearAviso('success', {
    id: `cambio-${act.id}`,
    titulo: `Registrado: ${act.label}`,
    descripcion: act.fecha
      ? `Este evento quedó registrado el ${fechaLegible(act.fecha)}.`
      : 'Este evento quedó registrado en tu trámite.',
    icon: 'check-circle',
    etiqueta: act.badge || 'Completado',
    modulo: act.id,
  }));
}

// ----------------------------------------------------------------------------
// Tesis de Grado: un aviso por CADA evento del historial del trámite.
// ----------------------------------------------------------------------------

/** Descripciones amigables de cada estado del flujo de tesis. */
const DESCRIPCIONES_EVENTO_TESIS = crearDescripciones('tesis', 'perfil de tesis');

/** Título corto del evento que registró KARDEX. */
const ETIQUETAS_EVENTO_TESIS = {
  pendiente_concejo_universitario: 'Perfil remitido para revisión',
  perfil_aprobado: 'Perfil de Tesis aprobado',
  perfil_rechazado: 'Perfil de Tesis observado',
  tutor_asignado: 'Tema aprobado y tutor designado',
  tema_aprobado: 'Tema y tutor completados',
  investigacion_en_desarrollo: 'Investigación en desarrollo',
  documento_final_presentado: 'Documento final presentado',
  comision_revisora: 'Documento en revisión del Tribunal',
  tribunal_asignado: 'Tribunal Revisor designado',
  suficiente: 'Documento aprobado por el Tribunal',
  insuficiente: 'Documento observado por el Tribunal',
  solicitud_fecha_defensa: 'Fecha de defensa solicitada',
  defensa_programada: 'Defensa programada',
  defensa_en_curso: 'Defensa en curso',
  defensa_aprobada: 'Defensa aprobada',
  correcciones_90_dias: 'Plazo de correcciones (90 días)',
  publicado: 'Documento final publicado',
  titulado: 'Titulación registrada',
  aprobado: 'Tesis aprobada',
  reprobado: 'Tesis reprobada',
};

/** Acción del flujo bajo la que se muestra cada evento de tesis. */
const MODULO_EVENTO_TESIS = {
  pendiente_concejo_universitario: 'perfil_tesis',
  perfil_aprobado: 'perfil_tesis',
  perfil_rechazado: 'perfil_tesis',
  tutor_asignado: 'aprobacion_tema',
  tema_aprobado: 'aprobacion_tema',
  investigacion_en_desarrollo: 'aprobacion_tema',
  documento_final_presentado: 'aprobacion_tema',
  comision_revisora: 'tribunal_revisor',
  tribunal_asignado: 'tribunal_revisor',
  suficiente: 'tribunal_revisor',
  insuficiente: 'tribunal_revisor',
  solicitud_fecha_defensa: 'defensa',
  defensa_programada: 'defensa',
  defensa_en_curso: 'defensa',
  defensa_aprobada: 'defensa',
  correcciones_90_dias: 'defensa',
  aprobado: 'defensa',
  reprobado: 'defensa',
  publicado: 'publicacion',
  titulado: 'publicacion',
};

// Estados del historial que no son eventos de KARDEX (los genera el estudiante).
const EVENTOS_TESIS_OMITIDOS = ['solicitud_presentada'];

/** Tipo de aviso según el resultado del estado. */
function tipoEvento(estado) {
  if (ESTADOS_ERROR.includes(estado)) return 'error';
  if (ESTADOS_OK.includes(estado)) return 'success';
  return 'info';
}

/** Icono del aviso según el resultado del estado. */
function iconoEvento(estado) {
  if (ESTADOS_ERROR.includes(estado)) return 'alert-triangle';
  if (ESTADOS_OK.includes(estado)) return 'check-circle';
  return 'clock';
}

/** Módulo del flujo donde se ancla un evento (con respaldo si no existe). */
function moduloEventoTesis(estado, ids) {
  const modulo = MODULO_EVENTO_TESIS[estado];
  if (!modulo) return '';
  if (ids.includes(modulo)) return modulo;
  // La publicación solo aparece en el flujo cuando KARDEX la registró; si aún
  // no está, sus eventos se muestran bajo la defensa.
  if (modulo === 'publicacion' && ids.includes('defensa')) return 'defensa';
  return modulo;
}

/**
 * Avisos de cada evento que KARDEX registró en una Tesis de Grado.
 *
 * Se construyen a partir del historial (`tramite.estados`), por lo que se
 * incluyen los pasos intermedios de cada módulo (por ejemplo, "Tutor asignado"
 * y "Tema aprobado" dentro de Tema y Tutor). Si un módulo está completado pero
 * su evento no aparece en el historial, se agrega un aviso de respaldo.
 *
 * @param {Object} tramite Trámite de tesis con `estados`.
 * @param {Array} actualizaciones Acciones del "Flujo seguido por Kardex".
 * @returns {Array} Avisos anclados a cada acción del flujo.
 */
function avisosEventosTesis(tramite, actualizaciones = []) {
  const ids = actualizaciones.map((act) => act.id);
  const historial = [...(tramite?.estados || [])]
    .filter((evento) => !EVENTOS_TESIS_OMITIDOS.includes(evento.nombre_estado))
    .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));

  const modulosConEvento = new Set();
  const avisos = historial.map((evento, index) => {
    const estado = evento.nombre_estado;
    const modulo = moduloEventoTesis(estado, ids);
    if (modulo) modulosConEvento.add(modulo);

    const fecha = fechaLegible(evento.created_at);
    const descripcion = String(evento.observaciones || '').trim()
      || DESCRIPCIONES_EVENTO_TESIS[estado]
      || 'Evento registrado en tu trámite.';

    return crearAviso(tipoEvento(estado), {
      id: `evento-${index}-${estado}`,
      titulo: `Registrado: ${ETIQUETAS_EVENTO_TESIS[estado] || formatoEstado(estado)}`,
      descripcion: fecha ? `${descripcion} · ${fecha}` : descripcion,
      icon: iconoEvento(estado),
      modulo,
    });
  });

  // Respaldo: módulos completados cuyo evento no vino en el historial.
  const faltantes = actualizaciones.filter(
    (act) => act.completado && !modulosConEvento.has(act.id),
  );
  for (const act of faltantes) {
    avisos.push(crearAviso('success', {
      id: `cambio-${act.id}`,
      titulo: `Registrado: ${act.label}`,
      descripcion: act.fecha
        ? `Este evento quedó registrado el ${fechaLegible(act.fecha)}.`
        : 'Este evento quedó registrado en tu trámite.',
      icon: 'check-circle',
      etiqueta: act.badge || 'Completado',
      modulo: act.id,
    }));
  }

  return avisos;
}

/**
 * Avisos del trámite activo.
 *
 * Devuelve los eventos registrados por KARDEX y, después, el estado actual con
 * su detalle y el siguiente paso. En Tesis de Grado se incluye un aviso por
 * cada evento del historial.
 */
export function avisosDe(tramite, actualizaciones = []) {
  const estado = tramite?.estado_actual;
  if (!tramite || !estado) return [];

  const config = configDeTramite(tramite);
  const esTesis = config?.nombre === 'Tesis de Grado';

  const lista = esTesis
    ? avisosEventosTesis(tramite, actualizaciones)
    : avisosCambios(actualizaciones);

  let info = null;
  if (esFlujoExamen(tramite)) info = pasoExamen(tramite, estado);
  else info = mensajeDeEstado(tramite);

  const siguiente = avisoSiguiente(info, moduloAviso(tramite, info));
  if (siguiente) lista.push(siguiente);

  return lista;
}

/** Próximo paso del flujo de Examen de Grado, con la forma de `mensajeDeEstado`. */
function pasoExamen(tramite, estado) {
  if (['rechazado', 'titulado'].includes(estado)) return null;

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
  return {
    actual: modulo.label,
    detalle: DESCRIPCIONES_EXAMEN[modulo.id] || 'Este paso está en curso.',
    siguiente: { accion: ACCION_KARDEX, texto: modulos[indice + 1]?.label || 'Ninguno. Tu trámite está concluido.' },
    paso: `Paso ${indice + 1} de ${modulos.length}`,
  };
}
