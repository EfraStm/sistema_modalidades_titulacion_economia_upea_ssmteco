// ============================================================================
// Mensajes de estado que ve el estudiante, por modalidad.
//
// Cada estado del trámite se traduce a tres piezas:
//   - actual:    el paso en el que se encuentra el trámite.
//   - detalle:   si está pendiente, aprobado u observado.
//   - siguiente: el paso que le corresponde a continuación.
//
// Ningún texto nombra a quien ejecuta el cambio (Kardex, Secretaría, HCC):
// el estudiante solo ve el paso donde está y el paso que sigue. El campo
// `accion` indica de quién depende el paso siguiente y solo sirve para el
// ícono y el tono del aviso; no se muestra.
//
// Los estados siguen las transiciones de `TramiteStateService` (backend). Una
// entrada puede ser una función del trámite cuando el texto usa fechas o plazos.
// ============================================================================
import { reoptarInfo } from './flujo';
import { configDe } from './flujoTitulacion';

export const ACCION_ESTUDIANTE = 'estudiante';
export const ACCION_KARDEX = 'kardex';
export const SIN_ACCION = 'ninguna';

/** Fecha corta legible (YYYY-MM-DD). */
function fechaCorta(iso) {
  if (!iso) return '';
  const fecha = new Date(`${String(iso).slice(0, 10)}T00:00:00`);
  if (Number.isNaN(fecha.getTime())) return '';
  return fecha.toLocaleDateString('es-BO', { day: '2-digit', month: 'short', year: 'numeric' });
}

function mensaje(actual, detalle, accion, siguiente) {
  return { actual, detalle, siguiente: { accion, texto: siguiente } };
}

const ROLES_TRIBUNAL = ['presidente', 'vocal', 'secretario'];

/**
 * Mensaje del tribunal designado mientras falten notas de suficiencia de sus
 * miembros. Devuelve null cuando las tres notas ya están registradas.
 */
function mensajeNotasPendientes(tramite) {
  const tribunal = tramite?.hitos?.modulos?.tribunal_revisor?.tribunal || [];
  const conNota = ROLES_TRIBUNAL.filter((rol) => {
    const miembro = tribunal.find((m) => m.rol === rol);
    return Boolean(miembro?.nota_suficiencia?.nombre || miembro?.nota_suficiencia_entregada);
  }).length;

  if (conNota >= ROLES_TRIBUNAL.length) return null;

  return mensaje(
    'Tribunal revisor designado',
    `Tu tribunal revisor fue designado. Notas de suficiencia registradas: ${conNota} de ${ROLES_TRIBUNAL.length}.`,
    ACCION_KARDEX,
    'Notas de suficiencia de los miembros del tribunal',
  );
}

/** Mensajes de Tesis de Grado y Trabajo Dirigido (mismo flujo en el backend). */
function mensajesTitulacion(config) {
  const t = config.etiquetaTitulo;
  const p = config.etiquetaPerfilCorto;

  return {
    solicitud_presentada: mensaje(
      'Verificación de documentos y título',
      'Tu solicitud está en revisión. Puedes corregir el título y los PDF mientras tanto.',
      ACCION_KARDEX,
      'Remisión del perfil al HCC',
    ),
    pendiente_concejo_universitario: mensaje(
      'Perfil remitido al HCC',
      `Tu ${p} está pendiente de la resolución del HCC.`,
      ACCION_KARDEX,
      'Resolución del HCC y designación del tutor',
    ),
    perfil_rechazado: mensaje(
      'Perfil observado',
      `Tu ${p} fue observado. El motivo está en las observaciones del historial.`,
      ACCION_ESTUDIANTE,
      `Corregir y volver a presentar tu ${p} con un título de ${t} distinto al observado`,
    ),
    perfil_aprobado: mensaje(
      'Perfil aprobado por el HCC',
      `Tu ${p} fue aprobado.`,
      ACCION_KARDEX,
      'Designación del tutor y aprobación del tema',
    ),
    tutor_asignado: mensaje(
      'Tema aprobado y tutor designado',
      'El tema fue aprobado con la Resolución del HCC y se designó tu tutor.',
      ACCION_KARDEX,
      'Nota de suficiencia del tutor',
    ),
    tema_aprobado: mensaje(
      'Tema y tutor completados',
      'Se registró la nota de suficiencia del tutor.',
      ACCION_KARDEX,
      `Designación del tribunal revisor de tu ${t}`,
    ),
    investigacion_en_desarrollo: mensaje(
      'Investigación en desarrollo',
      'Desarrollas tu investigación con tu tutor dentro del plazo establecido.',
      ACCION_ESTUDIANTE,
      `Presentación del documento final de tu ${t}`,
    ),
    documento_final_presentado: mensaje(
      'Documento final presentado',
      'Tu documento final fue recibido.',
      ACCION_KARDEX,
      'Revisión del tribunal',
    ),
    comision_revisora: mensaje(
      'Revisión del tribunal',
      `Tu ${t} está en evaluación por el tribunal revisor.`,
      ACCION_KARDEX,
      'Resultado de la evaluación',
    ),
    tribunal_asignado: (tramite) => mensajeNotasPendientes(tramite) || mensaje(
      'Tribunal revisor designado',
      'Tu tribunal revisor fue designado y sus notas de suficiencia están registradas.',
      ACCION_KARDEX,
      'Fecha de defensa',
    ),
    insuficiente: mensaje(
      'Documento observado por el tribunal',
      'El tribunal calificó tu documento como insuficiente. Revisa las observaciones registradas.',
      ACCION_ESTUDIANTE,
      'Reenvío del documento corregido',
    ),
    suficiente: mensaje(
      'Documento aprobado por el tribunal',
      `El tribunal revisor aprobó tu ${t}.`,
      ACCION_ESTUDIANTE,
      'Solicitud de fecha de defensa',
    ),
    correcciones_90_dias: (tramite) => {
      const limite = tramite?.hitos?.limite_correccion;
      return mensaje(
        'Defensa no aprobada: plazo de corrección',
        `Tienes 90 días para corregir tu ${t}${limite ? ` (hasta el ${fechaCorta(limite)})` : ''}.`,
        ACCION_ESTUDIANTE,
        'Nueva solicitud de fecha de defensa',
      );
    },
    solicitud_fecha_defensa: (tramite) => {
      const solicitada = tramite?.hitos?.fecha_defensa_solicitada;
      return mensaje(
        'Fecha de defensa solicitada',
        solicitada ? `Solicitaste la fecha el ${fechaCorta(solicitada)}.` : 'Tu solicitud está registrada.',
        ACCION_KARDEX,
        'Programación de la defensa',
      );
    },
    defensa_programada: (tramite) => {
      const fecha = tramite?.hitos?.fecha_defensa;
      return mensaje(
        'Defensa programada',
        fecha ? `Tu defensa está programada para el ${fechaCorta(fecha)}.` : 'Tu defensa está programada.',
        ACCION_ESTUDIANTE,
        'Defensa',
      );
    },
    defensa_en_curso: mensaje(
      'Defensa en curso',
      'Tu defensa se está realizando.',
      ACCION_KARDEX,
      'Resultado de la defensa',
    ),
    defensa_aprobada: mensaje(
      'Defensa aprobada',
      'Aprobaste tu defensa.',
      ACCION_KARDEX,
      'Titulación',
    ),
    titulado: mensaje(
      'Titulación concluida',
      '¡Felicidades! Tu trámite de titulación concluyó.',
      SIN_ACCION,
      'Ninguno. Tu trámite está concluido.',
    ),
    aprobado: mensaje(
      'Trámite aprobado',
      `Tu ${t} fue aprobada.`,
      SIN_ACCION,
      'Ninguno. Tu trámite está concluido.',
    ),
    reprobado: (tramite) => {
      const { puede, fechaHabilitacion } = reoptarInfo(tramite);
      let siguiente = `Nueva solicitud de ${t} cuando se cumplan los plazos reglamentarios`;
      if (puede) siguiente = `Nueva solicitud de ${t}`;
      else if (fechaHabilitacion) siguiente = `Nueva solicitud de ${t} a partir del ${fechaCorta(fechaHabilitacion)}`;

      return mensaje(
        'Defensa no aprobada',
        'La nota final quedó por debajo del mínimo de aprobación y el trámite se cerró.',
        ACCION_ESTUDIANTE,
        siguiente,
      );
    },
    rechazado: mensaje(
      'Solicitud rechazada',
      'Tu solicitud fue rechazada.',
      ACCION_ESTUDIANTE,
      'Alternativas para volver a presentar la modalidad',
    ),
  };
}

/**
 * Mensajes propios de Tesis de Grado, según los módulos del flujo: Tema y Tutor
 * en dos etapas, Tribunal Revisor y la defensa en tres pasos.
 */
function mensajesTesis() {
  return {
    pendiente_concejo_universitario: mensaje(
      'Perfil remitido al HCC',
      'Tu perfil de tesis está pendiente de la resolución del HCC.',
      ACCION_KARDEX,
      'Resolución del HCC y designación del tutor',
    ),
    tutor_asignado: mensaje(
      'Tema aprobado y tutor designado',
      'El tema fue aprobado con la Resolución del HCC y se designó tu tutor.',
      ACCION_KARDEX,
      'Nota de suficiencia del tutor',
    ),
    tema_aprobado: mensaje(
      'Tema y tutor completados',
      'Se registró la nota de suficiencia del tutor.',
      ACCION_KARDEX,
      'Designación del tribunal revisor',
    ),
    tribunal_asignado: (tramite) => {
      const pendiente = mensajeNotasPendientes(tramite);
      if (pendiente) return pendiente;

      const defensa = tramite?.hitos?.modulos?.defensa || {};
      const empastadosEntregados = Boolean(defensa.empastados_cd_entregados);
      const partes = ['Tu tribunal revisor fue designado.'];

      if (defensa.numero_resolucion) {
        partes.push(`Resolución de aprobación de la defensa N.º ${defensa.numero_resolucion} registrada.`);
      }
      partes.push(empastadosEntregados ? 'Empastados y CD entregados.' : 'Empastados y CD pendientes de entrega.');
      if (defensa.fecha_defensa) partes.push(`Fecha de defensa: ${fechaCorta(defensa.fecha_defensa)}.`);

      if (!empastadosEntregados) {
        return mensaje(
          'Tribunal revisor designado',
          partes.join(' '),
          ACCION_ESTUDIANTE,
          'Entrega de 8 empastados y el CD de tu tesis',
        );
      }

      if (defensa.fecha_defensa) {
        return mensaje(
          'Tribunal revisor designado',
          partes.join(' '),
          ACCION_ESTUDIANTE,
          'Defensa en la fecha indicada',
        );
      }

      return mensaje(
        'Tribunal revisor designado',
        partes.join(' '),
        ACCION_KARDEX,
        'Fecha de defensa',
      );
    },
    titulado: (tramite) => {
      const nota = tramite?.hitos?.modulos?.defensa?.nota_final;
      return mensaje(
        'Titulación concluida',
        nota !== undefined && nota !== null && nota !== ''
          ? `Aprobaste la defensa con nota final ${nota}. Tu trámite de titulación concluyó.`
          : '¡Felicidades! Tu trámite de titulación concluyó.',
        SIN_ACCION,
        'Ninguno. Tu trámite está concluido.',
      );
    },
  };
}

/** Mensajes de Excelencia Académica (flujo por tribunal y acta). */
const MENSAJES_EXCELENCIA = {
  solicitud_presentada: mensaje(
    'Verificación de documentos',
    'Tus documentos están en revisión.',
    ACCION_KARDEX,
    'Designación del Tribunal de Evaluación',
  ),
  tribunal_designado: mensaje(
    'Tribunal de Evaluación designado',
    'Se registró la resolución de designación de tu tribunal.',
    ACCION_KARDEX,
    'Informe de evaluación del tribunal',
  ),
  informe_tribunal_registrado: mensaje(
    'Informe de evaluación registrado',
    'El tribunal emitió su informe.',
    ACCION_KARDEX,
    'Calificación por áreas',
  ),
  resolucion_hcc_registrada: mensaje(
    'Calificación registrada',
    'Tus calificaciones fueron registradas.',
    ACCION_KARDEX,
    'Generación y lectura del acta',
  ),
  acta_lectura_registrada: mensaje(
    'Acta de titulación leída',
    'Se registró la lectura del acta.',
    ACCION_KARDEX,
    'Reporte final de titulación',
  ),
  titulado: mensaje(
    'Titulación concluida',
    '¡Felicidades! Concluiste tu titulación por Excelencia Académica.',
    SIN_ACCION,
    'Ninguno. Tu trámite está concluido.',
  ),
  rechazado: mensaje(
    'Solicitud rechazada',
    'Tu solicitud fue rechazada.',
    ACCION_ESTUDIANTE,
    'Alternativas para volver a presentar la modalidad',
  ),
};

/** Tabla de mensajes de una modalidad, o null si no tiene mensajes propios. */
function mensajesDeModalidad(modalidad) {
  if (modalidad === 'Excelencia Académica') return MENSAJES_EXCELENCIA;

  const config = configDe(modalidad);
  if (!config) return null;

  const base = mensajesTitulacion(config);
  return modalidad === 'Tesis de Grado' ? { ...base, ...mensajesTesis() } : base;
}

/**
 * Mensaje que corresponde al estado actual del trámite.
 *
 * @param {Object|null} tramite Trámite con `modalidad.nombre`, `estado_actual` y `hitos`.
 * @returns {{actual: string, detalle: string, siguiente: {accion: string, texto: string}}|null}
 *          Mensaje del estado o null si la modalidad o el estado no tienen mensaje.
 */
export function mensajeDeEstado(tramite) {
  const entrada = mensajesDeModalidad(tramite?.modalidad?.nombre)?.[tramite?.estado_actual];
  if (!entrada) return null;
  return typeof entrada === 'function' ? entrada(tramite) : entrada;
}
