// ============================================================================
// Modelo de la vista de SEGUIMIENTO (solo lectura) del portal del estudiante.
//
// Toma el trámite activo tal como lo entrega la API y lo normaliza para las
// cuatro modalidades de titulación:
//
//   1. Tesis de Grado
//   2. Trabajo Dirigido
//   3. Excelencia Académica
//   4. Examen de Grado
//
// La normalización NO duplica la lógica de avance: reutiliza los módulos,
// porcentajes y mensajes que ya usan Kardex y las vistas de cada modalidad.
// Lo único que agrega es la lectura "de un vistazo":
//
//   - estado global (En proceso / Observado / Finalizado),
//   - paso actual, detalle y siguiente paso,
//   - una lista de pasos con estado, fecha y aviso breve.
//
// La vista que consume este modelo es `components/SeguimientoTitulacion.vue`.
// ============================================================================
import {
  ESTADOS_ERROR,
  esTerminal,
  formatoEstado,
  progresoEstado,
} from '@/modules/tramites/utils/estados';
import {
  ESTADOS_ERROR_TITULACION,
  actualizacionesKardex,
  configDeTramite,
  pctTitulacion,
} from '@/modules/tramites/utils/flujoTitulacion';
import { mensajeDeEstado } from '@/modules/tramites/utils/mensajesEstado';
import {
  actualizacionesExamen,
  esFlujoExamen,
  esReabrible,
  pctExamen,
} from '@/modules/examen/utils/flujoExamen';
import {
  actualizacionesExcelencia,
  esFlujoExcelencia,
  pctExcelencia,
} from '@/modules/excelencia/utils/flujoExcelencia';
import { avisosDe } from './avisosEstudiante';

/** Etiquetas de los estados de un paso. */
export const ETIQUETAS_ESTADO_PASO = {
  completado: 'Completado',
  actual: 'En curso',
  pendiente: 'Pendiente',
  observado: 'Observado',
};

/** Icono institucional de cada modalidad. */
const ICONO_MODALIDAD = {
  'Tesis de Grado': 'graduation',
  'Trabajo Dirigido': 'folder',
  'Excelencia Académica': 'award',
  'Examen de Grado': 'clipboard',
};

/**
 * Nombres de paso pensados para el estudiante. Se conserva el id interno del
 * módulo (el que usan Kardex y los avisos); solo cambia el texto visible.
 */
const ETIQUETAS_PASO = {
  perfil_tesis: 'Propuesta y perfil',
  perfil_proyecto: 'Inscripción y perfil',
  aprobacion_tema: 'Tema y tutor',
  tribunal_revisor: 'Revisión del tribunal',
  defensa: 'Defensa y titulación',

  verificacion_intentos: 'Inscripción y verificación',
  habilitacion_examen: 'Habilitación',
  sorteo_teorico: 'Examen teórico',
  resolucion_resultado_teorico: 'Resolución del teórico',
  sorteo_especialidad: 'Examen de especialidad',
  resolucion_asignacion_notas: 'Resolución de notas',
  asignacion_notas: 'Calificación final',
  reporte: 'Reporte y titulación',

  inicio_tramite: 'Verificación de requisitos',
  designacion_tribunal: 'Aprobación de modalidad',
  informe_tribunal: 'Informe de evaluación',
  resolucion_hcc: 'Calificación',
  acta_lectura: 'Acta de titulación',
};

/** Nombres propios de una modalidad cuando el genérico no encaja. */
const ETIQUETAS_POR_MODALIDAD = {
  'Trabajo Dirigido': {
    defensa: 'Entrega final y defensa',
  },
};

/**
 * Módulo donde está el trabajo PENDIENTE del trámite según su estado.
 *
 * No siempre coincide con el módulo del último registro: por ejemplo, cuando
 * el HCC ya aprobó el tema (`tema_aprobado`), el paso que sigue es el tribunal
 * revisor. El valor `'perfil'` se resuelve al id real del perfil de la
 * modalidad (`perfil_tesis` o `perfil_proyecto`).
 */
const MODULO_EN_CURSO_TITULACION = {
  solicitud_presentada: 'perfil',
  pendiente_concejo_universitario: 'perfil',
  perfil_rechazado: 'perfil',
  perfil_aprobado: 'aprobacion_tema',
  tutor_asignado: 'aprobacion_tema',
  tema_aprobado: 'tribunal_revisor',
  investigacion_en_desarrollo: 'aprobacion_tema',
  documento_final_presentado: 'tribunal_revisor',
  comision_revisora: 'tribunal_revisor',
  insuficiente: 'tribunal_revisor',
  suficiente: 'defensa',
  tribunal_asignado: 'tribunal_revisor',
  solicitud_fecha_defensa: 'defensa',
  defensa_programada: 'defensa',
  defensa_en_curso: 'defensa',
  defensa_aprobada: 'defensa',
  correcciones_90_dias: 'defensa',
  publicado: 'defensa',
  titulado: 'defensa',
  aprobado: 'defensa',
  reprobado: 'defensa',
  rechazado: 'perfil',
};

const MODULO_EN_CURSO = {
  'Tesis de Grado': MODULO_EN_CURSO_TITULACION,
  'Trabajo Dirigido': MODULO_EN_CURSO_TITULACION,
  'Examen de Grado': {
    solicitud_presentada: 'verificacion_intentos',
    intentos_verificados: 'habilitacion_examen',
    habilitado_examen: 'sorteo_teorico',
    examen_teorico_sorteado: 'resolucion_resultado_teorico',
    examen_teorico_aprobado: 'sorteo_especialidad',
    examen_especialidad_sorteado: 'resolucion_asignacion_notas',
    notas_habilitadas: 'asignacion_notas',
    notas_asignadas: 'reporte',
    aprobado: 'reporte',
    titulado: 'reporte',
    rechazado: 'verificacion_intentos',
    examen_teorico_reprobado: 'sorteo_teorico',
    examen_especialidad_reprobado: 'sorteo_especialidad',
    examen_ambos_reprobados: 'asignacion_notas',
  },
  'Excelencia Académica': {
    solicitud_presentada: 'inicio_tramite',
    tribunal_designado: 'informe_tribunal',
    informe_tribunal_registrado: 'resolucion_hcc',
    resolucion_hcc_registrada: 'acta_lectura',
    acta_lectura_registrada: 'reporte',
    titulado: 'reporte',
    rechazado: 'inicio_tramite',
  },
};

/** Paso que queda OBSERVADO cuando el trámite entra en un estado de error. */
const PASO_OBSERVADO_TITULACION = {
  perfil_rechazado: 'perfil',
  insuficiente: 'tribunal_revisor',
  reprobado: 'defensa',
  rechazado: 'perfil',
};

const PASO_OBSERVADO = {
  'Tesis de Grado': PASO_OBSERVADO_TITULACION,
  'Trabajo Dirigido': PASO_OBSERVADO_TITULACION,
  'Examen de Grado': {
    rechazado: 'verificacion_intentos',
    examen_teorico_reprobado: 'sorteo_teorico',
    examen_especialidad_reprobado: 'sorteo_especialidad',
    examen_ambos_reprobados: 'asignacion_notas',
  },
  'Excelencia Académica': {
    rechazado: 'inicio_tramite',
  },
};

/** Mensajes de respaldo cuando el flujo no tiene un aviso específico. */
const AVISOS_RESPALDO = {
  rechazado: {
    titulo: 'Solicitud rechazada',
    detalle: 'Tu solicitud fue rechazada. Revisa las observaciones registradas.',
    siguiente: 'Puedes volver a presentar tu solicitud cuando corresponda.',
    tipo: 'error',
    icon: 'x-circle',
  },
  reprobado: {
    titulo: 'Trámite no aprobado',
    detalle: 'El proceso de titulación concluyó sin aprobación.',
    siguiente: 'Revisa los plazos para volver a presentar tu solicitud.',
    tipo: 'error',
    icon: 'x-circle',
  },
  titulado: {
    titulo: 'Titulación concluida',
    detalle: '¡Felicidades! Tu proceso de titulación concluyó.',
    siguiente: '',
    tipo: 'success',
    icon: 'award',
  },
};

/** Nombre visible de la modalidad. */
function modalidadDe(tramite) {
  return tramite?.modalidad?.nombre || '';
}

/** Módulos del flujo que ya conoce cada modalidad. */
function actualizacionesDe(tramite) {
  if (esFlujoExamen(tramite)) return actualizacionesExamen(tramite);
  if (esFlujoExcelencia(tramite)) return actualizacionesExcelencia(tramite);
  return actualizacionesKardex(tramite);
}

/** Porcentaje de avance según la modalidad. */
function porcentajeDe(tramite) {
  if (esFlujoExamen(tramite)) return pctExamen(tramite);
  if (esFlujoExcelencia(tramite)) return pctExcelencia(tramite);
  if (configDeTramite(tramite)) return pctTitulacion(tramite);
  return progresoEstado(tramite);
}

/** true si el estado actual es un error u observación. */
function esObservado(estado) {
  return ESTADOS_ERROR.includes(estado) || ESTADOS_ERROR_TITULACION.includes(estado);
}

/** true si el trámite ya concluyó (aprobado o titulado). */
function esFinalizado(tramite) {
  const estado = tramite?.estado_actual;
  const modalidad = modalidadDe(tramite);
  if (!estado || esObservado(estado)) return false;
  if (estado === 'titulado') return true;
  // Estado legado de Excelencia: el acta registrada cierra el flujo.
  if (modalidad === 'Excelencia Académica' && estado === 'acta_lectura_registrada') return true;
  return esTerminal(estado, modalidad);
}

/** Resuelve el id real del módulo de perfil de la modalidad. */
function idPerfil(tramite) {
  return configDeTramite(tramite)?.moduloPerfil || null;
}

/** Resuelve el módulo del perfil cuando el mapa usa el alias `'perfil'`. */
function resolverModulo(tramite, modulo) {
  return modulo === 'perfil' ? idPerfil(tramite) : modulo;
}

/**
 * Módulo donde está el trabajo pendiente.
 *
 * En Tesis/Trabajo Dirigido el estado `tribunal_asignado` es especial: el
 * tribunal ya fue designado, pero el trámite sigue en ese módulo hasta que se
 * registren las tres notas de suficiencia. Cuando ya están todas, el trabajo
 * pendiente pasa a la defensa.
 */
function moduloEnCurso(tramite) {
  const modalidad = modalidadDe(tramite);
  const estado = tramite?.estado_actual;
  const mapa = MODULO_EN_CURSO[modalidad];
  if (!mapa) return null;

  if (estado === 'tribunal_asignado') {
    const info = mensajeDeEstado(tramite);
    const notas = /Notas de suficiencia registradas:\s*([0-3])\s*de\s*3/i.exec(info?.detalle || '');
    if (notas && notas[1] !== '3') return 'tribunal_revisor';
    return 'defensa';
  }

  return resolverModulo(tramite, mapa[estado] || null);
}

/** Paso que debe mostrarse como observado. */
function pasoObservado(tramite) {
  const modalidad = modalidadDe(tramite);
  const estado = tramite?.estado_actual;
  const mapa = PASO_OBSERVADO[modalidad] || {};
  return resolverModulo(tramite, mapa[estado] || moduloEnCurso(tramite));
}

/** Fecha corta y legible (dd mmm aaaa). */
function fechaCorta(iso) {
  if (!iso) return '';
  const fecha = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toLocaleDateString('es-BO', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** Último registro de un estado en el historial del trámite. */
function ultimoEvento(tramite, estado) {
  return [...(tramite?.estados || [])]
    .filter((evento) => evento.nombre_estado === estado)
    .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')))
    .pop() || null;
}

/** Fecha del último registro del estado actual (o del estado indicado). */
function fechaDeEstado(tramite, estado) {
  return ultimoEvento(tramite, estado)?.created_at || null;
}

/** Observación registrada para un estado de error. */
function observacionDeEstado(tramite, estado) {
  const evento = ultimoEvento(tramite, estado);
  return String(evento?.observaciones || '').trim();
}

/** Último registro del historial especializado de Examen de Grado. */
function ultimoRegistroExamen(tramite, etapa) {
  return [...(tramite?.historial_examen || [])]
    .filter((registro) => registro.etapa === etapa)
    .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')))
    .pop() || null;
}

/** Fecha de un paso de Examen de Grado. */
function fechaDePasoExamen(tramite, etapa) {
  const registro = ultimoRegistroExamen(tramite, etapa);
  if (!registro) return null;
  return registro.fecha_examen || registro.fecha_resolucion || registro.created_at || null;
}

/** Observación de un examen reprobado o de una inasistencia. */
function observacionDeExamen(tramite) {
  const registros = (tramite?.historial_examen || [])
    .filter((registro) => ['reprobado', 'no_asistio'].includes(registro.resultado))
    .sort((a, b) => String(a.created_at || '').localeCompare(String(b.created_at || '')));
  const ultimo = registros[registros.length - 1];
  return String(ultimo?.observaciones || '').trim();
}

/** Fecha de un paso según su estado y la modalidad. */
function fechaDePaso(tramite, act, estadoPaso) {
  if (estadoPaso === 'observado') {
    const fechaError = fechaDeEstado(tramite, tramite?.estado_actual);
    if (fechaError) return fechaError;
  }
  if (act?.fecha) return act.fecha;
  if (esFlujoExamen(tramite)) return fechaDePasoExamen(tramite, act?.id);
  return null;
}

/** Nombre visible de un paso. */
function nombrePaso(modalidad, act) {
  return ETIQUETAS_POR_MODALIDAD[modalidad]?.[act.id]
    || ETIQUETAS_PASO[act.id]
    || act.label
    || formatoEstado(act.id);
}

/** Recorta un texto largo para que el aviso del paso siga siendo breve. */
function recortar(texto, maximo = 160) {
  const limpio = String(texto || '').trim();
  if (limpio.length <= maximo) return limpio;
  return `${limpio.slice(0, maximo).trimEnd()}…`;
}

/** Aviso breve que se muestra dentro de cada paso. */
function avisoDePaso({ tramite, estadoPaso, act, fecha, aviso, observacion }) {
  if (estadoPaso === 'completado') {
    const etiqueta = act.badge || 'Paso completado';
    return fecha ? `${etiqueta} · ${fechaCorta(fecha)}` : etiqueta;
  }

  if (estadoPaso === 'observado') {
    // En Examen de Grado reprobar no se "subsana": se reabre el trámite para
    // consumir un nuevo intento.
    if (esFlujoExamen(tramite) && esReabrible(tramite)) {
      return 'No aprobaste este examen. Puedes reabrir tu trámite para rendir un nuevo intento.';
    }
    if (observacion) return `Debes subsanar: ${recortar(observacion)}`;
    if (aviso?.descripcion) return aviso.descripcion;
    return 'Debes subsanar las observaciones para continuar.';
  }

  if (estadoPaso === 'actual') {
    if (aviso?.modulo === act.id && aviso.descripcion) return aviso.descripcion;
    if (aviso?.siguiente) return `En curso: ${aviso.siguiente}`;
    return 'En curso.';
  }

  return 'Aún no inicia. Se habilitará cuando se complete el paso anterior.';
}

/** Aviso actual del trámite (el que genera `avisosDe`). */
function avisoActualDe(tramite, actualizaciones) {
  const avisos = avisosDe(tramite, actualizaciones);
  return avisos.find((aviso) => aviso.id === 'siguiente-paso') || null;
}

/** Estado global resumido del trámite. */
function estadoGlobalDe(tramite) {
  const estado = tramite?.estado_actual;
  if (esObservado(estado)) {
    return { clave: 'observado', label: 'Observado', icon: 'alert-triangle' };
  }
  if (esFinalizado(tramite)) {
    return { clave: 'finalizado', label: 'Finalizado', icon: 'award' };
  }
  return { clave: 'proceso', label: 'En proceso', icon: 'clock' };
}

/** Datos del estudiante para la cabecera. */
function estudianteDe(tramite) {
  const estudiante = tramite?.estudiante || {};
  const user = estudiante.user || {};

  return {
    nombres: user.nombres || estudiante.nombres || '',
    apellidos: user.apellidos || estudiante.apellidos || '',
    registro_universitario: estudiante.registro_universitario || '',
    ci: estudiante.ci || '',
  };
}

/**
 * Normaliza el trámite activo para la vista de seguimiento.
 *
 * @param {Object|null} tramite Trámite de cualquiera de las cuatro modalidades.
 * @returns {Object|null} Modelo listo para `SeguimientoTitulacion.vue`.
 */
export function resumenSeguimiento(tramite) {
  if (!tramite?.estado_actual) return null;

  const modalidad = modalidadDe(tramite);
  const actualizaciones = actualizacionesDe(tramite);
  if (!actualizaciones.length) return null;

  const finalizado = esFinalizado(tramite);
  const observado = esObservado(tramite.estado_actual);
  const aviso = avisoActualDe(tramite, actualizaciones);
  const moduloActualId = finalizado ? null : moduloEnCurso(tramite);
  const observadoId = observado ? pasoObservado(tramite) : null;

  const indiceActual = actualizaciones.findIndex((act) => act.id === moduloActualId);
  const indiceObservado = actualizaciones.findIndex((act) => act.id === observadoId);
  const total = actualizaciones.length;

  const pasos = actualizaciones.map((act, indice) => {
    let estadoPaso;

    if (finalizado) {
      estadoPaso = 'completado';
    } else if (observado) {
      if (indice < indiceObservado) estadoPaso = 'completado';
      else if (indice === indiceObservado) estadoPaso = 'observado';
      else estadoPaso = 'pendiente';
    } else if (indiceActual >= 0 && indice < indiceActual) {
      estadoPaso = 'completado';
    } else if (indiceActual >= 0 && indice === indiceActual) {
      estadoPaso = 'actual';
    } else if (act.completado) {
      estadoPaso = 'completado';
    } else {
      estadoPaso = 'pendiente';
    }

    const fecha = fechaDePaso(tramite, act, estadoPaso);
    const observacion = estadoPaso === 'observado'
      ? (observacionDeEstado(tramite, tramite.estado_actual)
        || (esFlujoExamen(tramite) ? observacionDeExamen(tramite) : ''))
      : '';

    return {
      id: act.id,
      nombre: nombrePaso(modalidad, act),
      estado: estadoPaso,
      estadoLabel: ETIQUETAS_ESTADO_PASO[estadoPaso],
      fecha: fecha ? fechaCorta(fecha) : '',
      fechaISO: fecha ? String(fecha).slice(0, 10) : '',
      aviso: avisoDePaso({ tramite, estadoPaso, act, fecha, aviso, observacion }),
      icon: act.icon || 'file-text',
      badge: act.badge || '',
    };
  });

  const pasoActualId = finalizado
    ? pasos[pasos.length - 1]?.id
    : (observado ? observadoId : moduloActualId);
  const indicePasoActual = pasos.findIndex((paso) => paso.id === pasoActualId);
  const pasoActual = pasos[indicePasoActual] || null;

  let resumen = aviso;
  if (!resumen && finalizado) {
    resumen = AVISOS_RESPALDO.titulado;
  }
  if (!resumen && observado) {
    resumen = AVISOS_RESPALDO[tramite.estado_actual] || AVISOS_RESPALDO.rechazado;
  }

  return {
    tramiteId: tramite.id_tramite || null,
    modalidad,
    modalidadIcono: ICONO_MODALIDAD[modalidad] || 'graduation',
    estudiante: estudianteDe(tramite),
    porcentaje: Math.min(Math.max(Math.round(porcentajeDe(tramite)), 0), 100),
    estadoGlobal: estadoGlobalDe(tramite),
    pasos,
    pasoActual: {
      id: pasoActualId,
      nombre: pasoActual?.nombre || '',
      titulo: resumen?.titulo || formatoEstado(tramite.estado_actual),
      detalle: resumen?.descripcion
        || (observado
          ? 'Tu trámite requiere que revises las observaciones registradas.'
          : 'Tu trámite está en proceso.'),
      siguiente: resumen?.siguiente || '',
      tipo: observado ? 'error' : (resumen?.tipo || (finalizado ? 'success' : 'info')),
      icon: observado ? 'alert-triangle' : (resumen?.icon || (finalizado ? 'award' : 'clock')),
      etiqueta: resumen?.etiqueta || '',
      indice: indicePasoActual >= 0 ? indicePasoActual + 1 : null,
      total,
    },
  };
}

/** true si el trámite puede reabrirse (Examen de Grado reprobado). */
export function esSeguimientoReabrible(tramite) {
  return esFlujoExamen(tramite) && esReabrible(tramite);
}
