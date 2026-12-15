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
    const entregada = miembro?.nota_suficiencia_entregada;
    return Boolean(miembro?.nota_suficiencia?.nombre)
      || entregada === true || entregada === 1 || entregada === '1';
  }).length;

  if (conNota >= ROLES_TRIBUNAL.length) return null;

  return mensaje(
    'Revisión del tribunal',
    `Notas de suficiencia registradas: ${conNota} de ${ROLES_TRIBUNAL.length}.`,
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
      'Verificación de documentos',
      'Revisamos el título y los PDF de tu solicitud.',
      ACCION_KARDEX,
      'Revisión del perfil',
    ),
    pendiente_concejo_universitario: mensaje(
      'Perfil en revisión',
      'Falta la aprobación del tema.',
      ACCION_KARDEX,
      'Aprobación del tema y designación del tutor',
    ),
    perfil_rechazado: mensaje(
      'Perfil observado',
      `Corrige las observaciones y vuelve a presentar tu ${p}.`,
      ACCION_ESTUDIANTE,
      `Corregir y volver a presentar tu ${p} con un título de ${t} distinto al observado`,
    ),
    perfil_aprobado: mensaje(
      'Perfil aprobado',
      'Se asignará tu tutor.',
      ACCION_KARDEX,
      'Designación del tutor y aprobación del tema',
    ),
    tutor_asignado: mensaje(
      'Investigación en desarrollo',
      'El tema y el tutor ya están registrados. Falta la nota de suficiencia del tutor.',
      ACCION_KARDEX,
      'Nota de suficiencia del tutor y designación del tribunal revisor',
    ),
    tema_aprobado: mensaje(
      'Revisión del tribunal',
      'La nota de suficiencia del tutor ya está registrada.',
      ACCION_KARDEX,
      `Designación del tribunal revisor y revisión de tu ${t}`,
    ),
    investigacion_en_desarrollo: mensaje(
      'Investigación en desarrollo',
      'Tu tutor acompaña el desarrollo dentro del plazo establecido.',
      ACCION_KARDEX,
      'Nota de suficiencia del tutor y designación del tribunal revisor',
    ),
    documento_final_presentado: mensaje(
      'Documento final presentado',
      'Pasa a la revisión del tribunal.',
      ACCION_KARDEX,
      'Revisión del tribunal',
    ),
    comision_revisora: mensaje(
      'Revisión del tribunal',
      'El tribunal evaluará tu documento final.',
      ACCION_KARDEX,
      'Resultado de la evaluación',
    ),
    tribunal_asignado: (tramite) => mensajeNotasPendientes(tramite) || mensaje(
      'Pendiente la fecha de defensa',
      'Las notas de suficiencia del tribunal ya están registradas.',
      ACCION_KARDEX,
      'Programación de la fecha de defensa',
    ),
    insuficiente: mensaje(
      'Documento observado por el tribunal',
      'Revisa las observaciones y vuelve a presentarlo.',
      ACCION_ESTUDIANTE,
      'Reenvío del documento corregido',
    ),
    suficiente: mensaje(
      'Documento aprobado por el tribunal',
      'Ya puedes solicitar tu fecha de defensa.',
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
        fecha ? `Fecha prevista: ${fechaCorta(fecha)}.` : 'La fecha está confirmada.',
        ACCION_ESTUDIANTE,
        'Defensa',
      );
    },
    defensa_en_curso: mensaje(
      'Defensa en curso',
      'La comisión evalúa tu sustentación.',
      ACCION_KARDEX,
      'Resultado de la defensa',
    ),
    defensa_aprobada: mensaje(
      'Defensa aprobada',
      'Falta registrar tu titulación.',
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
      'Tu proceso de titulación concluyó.',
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
      'Revisa las observaciones registradas.',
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
    tribunal_asignado: (tramite) => {
      const pendiente = mensajeNotasPendientes(tramite);
      if (pendiente) return pendiente;

      const defensa = tramite?.hitos?.modulos?.defensa || {};
      const empastadosEntregados = Boolean(defensa.empastados_cd_entregados);
      const partes = [];

      if (defensa.numero_resolucion) {
        partes.push(`Resolución de aprobación de la defensa N.º ${defensa.numero_resolucion} registrada.`);
      }
      partes.push(empastadosEntregados ? 'Empastados y CD entregados.' : 'Empastados y CD pendientes de entrega.');
      if (defensa.fecha_defensa) partes.push(`Fecha de defensa: ${fechaCorta(defensa.fecha_defensa)}.`);

      if (!empastadosEntregados) {
        return mensaje(
          'Entrega de empastados y CD',
          partes.join(' '),
          ACCION_ESTUDIANTE,
          'Entrega de 8 empastados y el CD de tu tesis',
        );
      }

      if (defensa.fecha_defensa) {
        return mensaje(
          'Defensa programada',
          partes.join(' '),
          ACCION_ESTUDIANTE,
          'Defensa en la fecha indicada',
        );
      }

      return mensaje(
        'Pendiente la fecha de defensa',
        partes.join(' '),
        ACCION_KARDEX,
        'Programación de la fecha de defensa',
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
        'Procede con los trámites administrativos para tu titulación',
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
