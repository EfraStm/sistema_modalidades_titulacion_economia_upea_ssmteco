// ============================================================================
// Submódulos del flujo de titulación por módulos (Tesis de Grado y Trabajo
// Dirigido) tal como Kardex los guarda en `hitos.modulos`.
//
// Cada módulo se completa en uno o varios submódulos. El estudiante ve cada
// dato registrado como completado o pendiente, y el primer pendiente es el
// paso que sigue. El tribunal se registra en dos momentos: primero la
// designación de los miembros y después sus notas de suficiencia.
// ============================================================================
import { configDeTramite } from './flujoTitulacion';

// Orden de los estados del flujo. `reprobado` cierra después de la defensa.
const ORDEN_ESTADOS = [
  'solicitud_presentada',
  'pendiente_concejo_universitario',
  'perfil_aprobado',
  'tutor_asignado',
  'tema_aprobado',
  'investigacion_en_desarrollo',
  'documento_final_presentado',
  'comision_revisora',
  'insuficiente',
  'suficiente',
  'tribunal_asignado',
  'solicitud_fecha_defensa',
  'defensa_programada',
  'defensa_en_curso',
  'defensa_aprobada',
  'titulado',
];

const POSICION_ESTADO = {
  ...Object.fromEntries(ORDEN_ESTADOS.map((estado, indice) => [estado, indice])),
  reprobado: ORDEN_ESTADOS.length - 1,
};

const ROLES_TRIBUNAL = ['presidente', 'vocal', 'secretario'];

/** Indica si el trámite ya alcanzó (o superó) el estado indicado. */
function alcanzo(estado, minimo) {
  const posicion = POSICION_ESTADO[estado];
  return posicion !== undefined && posicion >= POSICION_ESTADO[minimo];
}

/** Cuántos miembros del tribunal tienen el dato indicado registrado. */
function miembrosCon(tribunal, dato) {
  const miembros = Array.isArray(tribunal) ? tribunal : [];
  return ROLES_TRIBUNAL.filter((rol) => {
    const miembro = miembros.find((m) => m.rol === rol);
    return dato(miembro);
  }).length;
}

const confirmado = (valor) => valor === true || valor === 1 || valor === '1';
const tieneNombre = (miembro) => Boolean(miembro?.nombre);
const tieneNota = (miembro) => Boolean(miembro?.nota_suficiencia?.nombre) || confirmado(miembro?.nota_suficiencia_entregada);

/**
 * Submódulos del flujo de titulación con su estado de avance.
 *
 * @param {Object|null} tramite Trámite de Tesis o Trabajo Dirigido.
 * @returns {Array<{id:string, modulo:string, moduloLabel:string, label:string, detalle:string, completado:boolean, actual:boolean}>}
 *          Submódulos en orden. `actual` marca el primero que falta.
 */
export function submodulosTitulacion(tramite) {
  const config = configDeTramite(tramite);
  if (!config) return [];

  const estado = tramite.estado_actual;
  const modulos = tramite.hitos?.modulos || {};
  const tema = modulos.aprobacion_tema || {};
  const tribunal = modulos.tribunal_revisor || {};
  const defensa = modulos.defensa || {};
  const cerrada = ['titulado', 'reprobado'].includes(estado);
  const miembros = tribunal.tribunal;
  const designados = miembrosCon(miembros, tieneNombre);
  const notas = miembrosCon(miembros, tieneNota);

  const lista = [
    {
      id: 'remision',
      modulo: config.moduloPerfil,
      moduloLabel: config.etiquetaPerfil,
      label: 'Perfil remitido al HCC',
      detalle: '',
      completado: alcanzo(estado, 'pendiente_concejo_universitario'),
    },
    {
      id: 'resolucion_tema',
      modulo: 'aprobacion_tema',
      moduloLabel: 'Tema y tutor',
      label: 'Resolución HCC que aprueba el perfil y el tema',
      detalle: '',
      completado: Boolean(tema.numero_resolucion && tema.fecha_resolucion),
    },
    {
      id: 'tutor',
      modulo: 'aprobacion_tema',
      moduloLabel: 'Tema y tutor',
      label: 'Tutor designado',
      detalle: '',
      completado: Boolean(
        (tema.tutor_id || tramite.tutor)
        && (config.nombre !== 'Trabajo Dirigido' || tema.tutor_externo_id || tramite.tutor_externo),
      ),
    },
    {
      id: 'investigacion',
      modulo: 'investigacion',
      moduloLabel: 'Investigación',
      label: 'Desarrollo de la investigación',
      detalle: '',
      completado: Boolean(tema.fecha_nota_suficiencia) || alcanzo(estado, 'documento_final_presentado'),
    },
    {
      id: 'nota_suficiencia',
      modulo: 'investigacion',
      moduloLabel: 'Investigación',
      label: 'Nota de suficiencia del tutor',
      detalle: '',
      // La nota del tutor cierra la investigación y habilita al tribunal.
      completado: Boolean(tema.fecha_nota_suficiencia),
    },
    {
      id: 'resolucion_tribunal',
      modulo: 'tribunal_revisor',
      moduloLabel: 'Tribunal revisor',
      label: 'Resolución de designación del tribunal',
      detalle: '',
      completado: Boolean(tribunal.numero_resolucion && tribunal.fecha_resolucion),
    },
    {
      id: 'miembros',
      modulo: 'tribunal_revisor',
      moduloLabel: 'Tribunal revisor',
      label: 'Miembros del tribunal designados',
      detalle: `${designados} de ${ROLES_TRIBUNAL.length}`,
      completado: designados === ROLES_TRIBUNAL.length,
    },
    {
      id: 'notas_suficiencia',
      modulo: 'tribunal_revisor',
      moduloLabel: 'Tribunal revisor',
      label: 'Notas de suficiencia de los miembros',
      detalle: `${notas} de ${ROLES_TRIBUNAL.length}`,
      completado: notas === ROLES_TRIBUNAL.length,
    },
    {
      id: 'resolucion_defensa',
      modulo: 'defensa',
      moduloLabel: 'Defensa',
      label: 'Resolución HCC de aprobación de la defensa',
      detalle: '',
      completado: Boolean(defensa.numero_resolucion && defensa.fecha_resolucion) || cerrada,
    },
    {
      id: 'empastados',
      modulo: 'defensa',
      moduloLabel: 'Defensa',
      label: 'Empastados y CD entregados',
      detalle: '',
      completado: Boolean(defensa.empastados_cd_entregados) || cerrada,
    },
    {
      id: 'fecha_nota',
      modulo: 'defensa',
      moduloLabel: 'Defensa',
      label: 'Fecha y nota final de la defensa',
      detalle: '',
      completado: cerrada,
    },
  ];

  const primerPendiente = lista.find((item) => !item.completado);

  return lista.map((item) => ({
    ...item,
    actual: item === primerPendiente,
  }));
}
