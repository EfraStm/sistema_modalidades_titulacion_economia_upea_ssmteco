<template>
  <div v-if="avisos.length" class="card overflow-hidden">
    <div class="h-2 bg-orange"></div>
    <div class="p-5 sm:p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-base font-extrabold text-white inline-flex items-center gap-2">
          <AppIcon name="bell" :size="18" class="text-orange-300" />
          Avisos de tu trámite
        </h2>
        <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
          <span class="relative flex w-2 h-2">
            <span class="absolute inline-flex w-full h-full rounded-full bg-emerald-400 opacity-70 animate-ping"></span>
            <span class="relative inline-flex w-2 h-2 rounded-full bg-emerald-400"></span>
          </span>
          Actualización automática
        </span>
      </div>

      <ul class="mt-4 space-y-2.5">
        <li
          v-for="aviso in avisos"
          :key="aviso.id"
          class="rounded-xl border px-4 py-3 flex items-start gap-3"
          :class="aviso.clase"
        >
          <span
            class="shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ring-1"
            :class="aviso.iconoClase"
          >
            <AppIcon :name="aviso.icon" :size="17" />
          </span>

          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm font-bold" :class="aviso.tituloClase">{{ aviso.titulo }}</p>
              <span
                v-if="aviso.etiqueta"
                class="text-[10px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full ring-1"
                :class="aviso.etiquetaClase"
              >
                {{ aviso.etiqueta }}
              </span>
            </div>

            <p class="mt-0.5 text-xs sm:text-sm leading-relaxed" :class="aviso.textoClase">
              {{ aviso.descripcion }}
            </p>

            <ul v-if="aviso.detalles.length" class="mt-2 flex flex-wrap gap-1.5">
              <li
                v-for="detalle in aviso.detalles"
                :key="detalle"
                class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-white/10 text-slate-200"
              >
                {{ detalle }}
              </li>
            </ul>
          </div>
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
// Panel de AVISOS del portal del estudiante.
//
// Muestra, en estilo de notificaciones, todo lo que el estudiante debe saber
// sobre su trámite activo: el siguiente paso, los documentos que aún le faltan,
// el tutor pendiente, plazos y observaciones de KARDEX. Las vistas que lo usan
// refrescan el trámite periódicamente, por lo que los avisos desaparecen o
// cambian solos cuando KARDEX registra un avance.
import { computed } from 'vue';
import {
  configDeTramite,
  modulosDe,
  pctTitulacion,
  proximoModuloPendiente as proximoTitulacion,
  rechazoPerfil as rechazoPerfilDe,
} from '@/modules/tramites/utils/flujoTitulacion';
import {
  esFlujoExamen,
  esReabrible,
  modulosExamen,
  proximoModuloPendiente as proximoExamen,
  intentosRestantes,
  MAXIMO_INTENTOS,
  TIPOS_DOCUMENTO_EXAMEN,
} from '@/modules/examen/utils/flujoExamen';
import {
  esFlujoExcelencia,
  modulosExcelencia,
  proximoModuloPendiente as proximoExcelencia,
  TIPOS_DOCUMENTO_EXCELENCIA,
} from '@/modules/excelencia/utils/flujoExcelencia';
import AppIcon from '@/ui/AppIcon.vue';

const props = defineProps({
  tramite: { type: Object, required: true },
});

const DESCRIPCIONES_TITULACION = {
  perfil_tesis: 'KARDEX verifica la unicidad del título y aprueba tu perfil de tesis.',
  perfil_proyecto: 'KARDEX verifica la unicidad del título y aprueba tu perfil de proyecto.',
  aprobacion_tema: 'KARDEX registra la aprobación del tema y la designación de tu tutor.',
  tribunal_revisor: 'KARDEX designa al tribunal revisor que evaluará tu trabajo de grado.',
  defensa: 'Se registra la defensa y la publicación del documento final de tu trabajo.',
};

const DESCRIPCIONES_EXAMEN = {
  verificacion_intentos: 'KARDEX verifica tu documentación y el número de intentos disponibles.',
  habilitacion_examen: 'KARDEX registra la Resolución del HCC que te habilita para rendir el examen.',
  sorteo_teorico: 'KARDEX registra el sorteo del examen teórico: tema, fecha y modalidad.',
  resolucion_resultado_teorico: 'KARDEX registra la Resolución de aprobación del resultado teórico.',
  sorteo_especialidad: 'KARDEX registra el sorteo del examen de especialidad: tema y fecha.',
  resolucion_asignacion_notas: 'KARDEX registra la Resolución que habilita la asignación de notas.',
  asignacion_notas: 'KARDEX asigna las notas de ambos exámenes y define el resultado final.',
  reporte: 'KARDEX genera el reporte final de tu Examen de Grado.',
};

const DESCRIPCIONES_EXCELENCIA = {
  inicio_tramite: 'KARDEX recepciona y verifica los documentos de tu solicitud.',
  designacion_tribunal: 'KARDEX registra la Resolución del HCC que designa al Tribunal de Evaluación.',
  informe_tribunal: 'El Tribunal de Evaluación emite su informe y KARDEX lo registra.',
  resolucion_hcc: 'KARDEX registra las calificaciones por área y la calificación final.',
  acta_lectura: 'KARDEX genera el acta de titulación y registra la fecha de su lectura.',
  reporte: 'KARDEX genera el reporte final de tu Excelencia Académica.',
};

// Mensajes de la ETAPA ACTUAL: describen en qué punto del flujo está el
// estudiante, para que el panel no solo diga qué falta sino también dónde está.
// El estado terminal y los rechazos se omiten aquí: ya tienen su propio aviso.
const ETAPAS_TITULACION = {
  solicitud_presentada: {
    titulo: 'Solicitud presentada',
    descripcion: 'Tu solicitud fue registrada. KARDEX revisará tus documentos y remitirá tu perfil al Concejo Universitario.',
    icon: 'file-text',
  },
  pendiente_concejo_universitario: {
    titulo: 'Perfil en el Concejo Universitario',
    descripcion: 'KARDEX espera la Resolución de aprobación del tema para continuar con el flujo.',
    icon: 'clock',
  },
  perfil_aprobado: {
    titulo: 'Perfil aprobado',
    descripcion: 'Tu perfil fue aprobado. KARDEX registrará la aprobación del tema y la designación de tu tutor.',
    icon: 'check-circle',
    tipo: 'success',
  },
  tutor_asignado: {
    titulo: 'Tutor asignado',
    descripcion: 'Ya cuentas con tutor. Estás en proceso de investigación y desarrollo de tu trabajo.',
    icon: 'user',
    tipo: 'success',
  },
  tema_aprobado: {
    titulo: 'En proceso de investigación',
    descripcion: 'Tu tema y tutor están aprobados. Desarrolla tu trabajo y presenta el documento final para la revisión del tribunal.',
    icon: 'activity',
  },
  investigacion_en_desarrollo: {
    titulo: 'En proceso de investigación',
    descripcion: 'Desarrolla tu trabajo de grado con el acompañamiento de tu tutor. Cuando termines, presenta el documento final para la revisión del tribunal.',
    icon: 'activity',
  },
  documento_final_presentado: {
    titulo: 'Documento final presentado',
    descripcion: 'Tu documento final fue registrado. La Comisión Revisora evaluará tu trabajo.',
    icon: 'file-text',
  },
  comision_revisora: {
    titulo: 'Tu documento está en revisión',
    descripcion: 'La Comisión Revisora está evaluando tu documento final.',
    icon: 'clock',
  },
  correcciones_90_dias: {
    titulo: 'Plazo de correcciones',
    descripcion: 'Tienes 90 días para corregir las observaciones de la Comisión Revisora y volver a presentar tu documento.',
    icon: 'alert-triangle',
    tipo: 'warning',
  },
  suficiente: {
    titulo: 'Documento aprobado',
    descripcion: 'Tu documento fue aprobado. Solicita la fecha de tu defensa para continuar.',
    icon: 'check-circle',
    tipo: 'success',
  },
  solicitud_fecha_defensa: {
    titulo: 'Solicitud de defensa registrada',
    descripcion: 'KARDEX o Secretaría programarán la fecha de tu defensa.',
    icon: 'calendar',
  },
  defensa_programada: {
    titulo: 'Defensa programada',
    descripcion: (t) => {
      const fecha = t?.hitos?.fecha_defensa;
      return fecha
        ? `Tu defensa está programada para el ${formatoFechaLarga(fecha)}. Preséntate puntualmente con tu tribunal.`
        : 'Tu defensa ya tiene fecha programada. Preséntate puntualmente con tu tribunal.';
    },
    icon: 'calendar',
  },
  defensa_en_curso: {
    titulo: 'Defensa en curso',
    descripcion: 'Tu tribunal está evaluando la defensa. KARDEX registrará el resultado del acta.',
    icon: 'award',
  },
  defensa_aprobada: {
    titulo: 'Defensa aprobada',
    descripcion: 'Tu defensa fue aprobada. KARDEX publicará el documento final para cerrar el procedimiento.',
    icon: 'check-circle',
    tipo: 'success',
  },
  publicado: {
    titulo: 'Documento publicado',
    descripcion: 'Tu documento final ya está publicado. KARDEX generará el reporte final del trámite.',
    icon: 'book',
    tipo: 'success',
  },
  reporte_generado: {
    titulo: 'Reporte final generado',
    descripcion: 'Tu trámite está por concluir. Revisa el reporte final de tu titulación.',
    icon: 'file-text',
    tipo: 'success',
  },
};

const ETAPAS_EXAMEN = {
  solicitud_presentada: {
    titulo: 'Solicitud presentada',
    descripcion: 'Tu solicitud de Examen de Grado fue registrada. KARDEX verificará tus documentos e intentos.',
    icon: 'file-text',
  },
  intentos_verificados: {
    titulo: 'Intentos verificados',
    descripcion: 'KARDEX verificó tus intentos disponibles. Sigue la habilitación del examen.',
    icon: 'check-circle',
    tipo: 'success',
  },
  habilitado_examen: {
    titulo: 'Habilitado para rendir el examen',
    descripcion: 'KARDEX registró la Resolución que te habilita. A continuación se sortea el examen teórico.',
    icon: 'shield',
  },
  examen_teorico_sorteado: {
    titulo: 'Examen teórico sorteado',
    descripcion: 'Ya conoces el tema y la fecha de tu examen teórico. Prepárate para rendirlo.',
    icon: 'book',
  },
  examen_teorico_aprobado: {
    titulo: 'Examen teórico aprobado',
    descripcion: 'Continúa con el sorteo del examen de especialidad.',
    icon: 'check-circle',
    tipo: 'success',
  },
  examen_especialidad_sorteado: {
    titulo: 'Examen de especialidad sorteado',
    descripcion: 'Ya conoces el tema y la fecha de tu examen de especialidad. Prepárate para rendirlo.',
    icon: 'book',
  },
  notas_habilitadas: {
    titulo: 'Notas habilitadas',
    descripcion: 'KARDEX registró la Resolución que habilita la asignación de notas de tus exámenes.',
    icon: 'shield',
  },
  aprobado: {
    titulo: 'Examen de Grado aprobado',
    descripcion: 'KARDEX generará el reporte final para concluir tu trámite.',
    icon: 'award',
    tipo: 'success',
  },
  reporte_examen_generado: {
    titulo: 'Reporte final generado',
    descripcion: 'Tu Examen de Grado está por concluir.',
    icon: 'file-text',
    tipo: 'success',
  },
};

const ETAPAS_EXCELENCIA = {
  solicitud_presentada: {
    titulo: 'Solicitud presentada',
    descripcion: 'Tu solicitud de Excelencia Académica fue registrada. KARDEX verificará tus documentos y promedio.',
    icon: 'file-text',
  },
  tribunal_designado: {
    titulo: 'Tribunal designado',
    descripcion: 'KARDEX registró la Resolución que designa al Tribunal de Evaluación. El tribunal emitirá su informe.',
    icon: 'users',
    tipo: 'success',
  },
  informe_tribunal_registrado: {
    titulo: 'Informe del tribunal registrado',
    descripcion: 'El Tribunal de Evaluación emitió su informe. KARDEX registrará las calificaciones finales.',
    icon: 'clipboard',
    tipo: 'success',
  },
  resolucion_hcc_registrada: {
    titulo: 'Calificación registrada',
    descripcion: 'KARDEX registró tu calificación final. Falta la generación y lectura del acta.',
    icon: 'shield',
    tipo: 'success',
  },
  acta_lectura_registrada: {
    titulo: 'Acta registrada',
    descripcion: 'El acta de titulación fue registrada. KARDEX generará el reporte final.',
    icon: 'file-text',
    tipo: 'success',
  },
};

/** Estilos visuales de cada tipo de aviso. */
const ESTILOS = {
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
function crearAviso(tipo, { id, titulo, descripcion, detalles = [], icon = 'info', etiqueta = '' }) {
  return {
    id,
    titulo,
    descripcion,
    detalles: detalles.filter(Boolean),
    icon,
    etiqueta,
    ...ESTILOS[tipo],
  };
}

/** Convierte el siguiente paso en el primer aviso del panel. */
function avisoSiguiente(info) {
  if (!info) return null;
  return crearAviso(info.accion === 'estudiante' ? 'warning' : 'info', {
    id: 'siguiente-paso',
    titulo: `Siguiente paso: ${info.titulo}`,
    descripcion: info.descripcion,
    icon: info.icon,
    etiqueta: info.accion === 'estudiante' ? 'Acción tuya' : 'A cargo de KARDEX',
    detalles: info.paso ? [info.paso] : [],
  });
}

/**
 * Aviso de la etapa actual ("Estás aquí").
 *
 * Traduce el estado interno del trámite a un mensaje que explica en qué punto
 * del flujo se encuentra el estudiante (por ejemplo, "Estás en proceso de
 * investigación"). Devuelve `null` para estados terminales o de rechazo, que ya
 * cuentan con su propio aviso.
 */
function avisoEtapa(tramite, estado) {
  let etapas = null;
  if (esFlujoExamen(tramite)) etapas = ETAPAS_EXAMEN;
  else if (esFlujoExcelencia(tramite)) etapas = ETAPAS_EXCELENCIA;
  else if (configDeTramite(tramite)) etapas = ETAPAS_TITULACION;
  if (!etapas) return null;

  const etapa = etapas[estado];
  if (!etapa) return null;

  const descripcion = typeof etapa.descripcion === 'function'
    ? etapa.descripcion(tramite)
    : etapa.descripcion;
  if (!descripcion) return null;

  return crearAviso(etapa.tipo || 'info', {
    id: 'etapa-actual',
    titulo: `Estás aquí: ${etapa.titulo}`,
    descripcion,
    icon: etapa.icon || 'activity',
    etiqueta: 'Etapa actual',
  });
}

/** Aviso de documentos faltantes (o de documentación completa). */
function avisoDocumentos(tramite, catalogo, terminal) {
  if (terminal || !catalogo?.length) return null;

  const faltantes = catalogo.filter((doc) => !tieneDocumento(tramite, doc.tipo));
  if (!faltantes.length) {
    return crearAviso('success', {
      id: 'documentos-completos',
      titulo: 'Documentación completa',
      descripcion: 'Todos los documentos de tu solicitud fueron adjuntados.',
      icon: 'check-circle',
      etiqueta: 'Completado',
    });
  }

  return crearAviso('warning', {
    id: 'documentos-pendientes',
    titulo: `Te falta${faltantes.length === 1 ? '' : 'n'} ${faltantes.length} documento${faltantes.length === 1 ? '' : 's'}`,
    descripcion: 'Estos documentos aún no figuran entre los presentados en tu trámite. Si ya los entregaste, KARDEX los registrará al revisar tu solicitud.',
    detalles: faltantes.map((doc) => doc.etiqueta || doc.tipo),
    icon: 'file-text',
    etiqueta: 'Pendiente',
  });
}

/** Comprueba si el trámite ya tiene un documento de cierto tipo. */
function tieneDocumento(tramite, tipo) {
  return (tramite?.documentos || []).some((doc) => doc.tipo_documento === tipo);
}

/** Fecha en formato largo (YYYY-MM-DD) para los avisos. */
function formatoFechaLarga(iso) {
  if (!iso) return '';
  return new Date(`${String(iso).slice(0, 10)}T00:00:00`).toLocaleDateString('es-BO', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });
}

/** Lista de avisos del trámite activo. */
const avisos = computed(() => {
  const tramite = props.tramite;
  const estado = tramite?.estado_actual;
  if (!tramite || !estado) return [];

  if (esFlujoExamen(tramite)) return avisosExamen(tramite, estado);
  if (esFlujoExcelencia(tramite)) return avisosExcelencia(tramite, estado);
  if (configDeTramite(tramite)) return avisosTitulacion(tramite, estado);
  return [];
});

/** Avisos de Tesis de Grado / Trabajo Dirigido. */
function avisosTitulacion(tramite, estado) {
  const terminal = ['reprobado', 'rechazado', 'aprobado', 'titulado'].includes(estado);
  const lista = [];
  const etapa = avisoEtapa(tramite, estado);
  if (etapa) lista.push(etapa);

  const siguiente = avisoSiguiente(pasoTitulacion(tramite, estado));
  if (siguiente) lista.push(siguiente);

  const config = configDeTramite(tramite);
  const documentos = avisoDocumentos(tramite, config?.documentosPerfil, terminal);
  if (documentos) lista.push(documentos);

  if (estado === 'perfil_rechazado') {
    const rechazo = rechazoPerfilDe(tramite);
    lista.push(crearAviso('error', {
      id: 'perfil-rechazado',
      titulo: 'Observación de KARDEX',
      descripcion: rechazo?.observacion
        ? `KARDEX rechazó tu perfil con la siguiente observación: “${rechazo.observacion}”.`
        : 'KARDEX rechazó tu perfil. Corrige lo indicado y vuelve a presentarlo.',
      detalles: rechazo?.titulo ? [`Título: ${rechazo.titulo}`] : [],
      icon: 'alert-triangle',
      etiqueta: rechazo?.fecha ? `Rechazado el ${formatoFechaLarga(rechazo.fecha)}` : 'Rechazado',
    }));
  }

  // Tutor pendiente una vez aprobado el perfil (el paso "Tema y Tutor" lo asigna).
  if (
    !terminal
    && pctTitulacion(tramite) >= 20
    && !tramite?.tutor
    && !['perfil_rechazado', 'pendiente_concejo_universitario'].includes(estado)
  ) {
    lista.push(crearAviso('warning', {
      id: 'tutor-pendiente',
      titulo: 'Tutor aún no asignado',
      descripcion: 'KARDEX debe designar a tu tutor para que puedas continuar con el desarrollo de tu trabajo.',
      icon: 'user',
      etiqueta: 'Pendiente',
    }));
  }

  return lista;
}

/** Avisos de Examen de Grado. */
function avisosExamen(tramite, estado) {
  const terminal = ['rechazado', 'titulado'].includes(estado);
  const lista = [];
  const etapa = avisoEtapa(tramite, estado);
  if (etapa) lista.push(etapa);

  const siguiente = avisoSiguiente(pasoExamen(tramite, estado));
  if (siguiente) lista.push(siguiente);

  const documentos = avisoDocumentos(tramite, TIPOS_DOCUMENTO_EXAMEN, terminal);
  if (documentos) lista.push(documentos);

  const restantes = intentosRestantes(tramite);
  if (!terminal && restantes <= 0) {
    lista.push(crearAviso('error', {
      id: 'sin-intentos',
      titulo: 'Sin intentos disponibles',
      descripcion: `Agotaste los ${MAXIMO_INTENTOS} intentos permitidos. Debes optar por otra modalidad de titulación.`,
      icon: 'x-circle',
      etiqueta: 'Atención',
    }));
  } else if (!terminal && restantes === 1) {
    lista.push(crearAviso('warning', {
      id: 'ultimo-intento',
      titulo: 'Te queda 1 intento',
      descripcion: 'Si no apruebas tu próximo examen, deberás solicitar otra modalidad de titulación.',
      icon: 'alert-triangle',
      etiqueta: 'Último intento',
    }));
  }

  return lista;
}

/** Avisos de Excelencia Académica. */
function avisosExcelencia(tramite, estado) {
  const terminal = ['rechazado', 'titulado'].includes(estado);
  const lista = [];
  const etapa = avisoEtapa(tramite, estado);
  if (etapa) lista.push(etapa);

  const siguiente = avisoSiguiente(pasoExcelencia(tramite, estado));
  if (siguiente) lista.push(siguiente);

  const documentos = avisoDocumentos(tramite, TIPOS_DOCUMENTO_EXCELENCIA, terminal);
  if (documentos) lista.push(documentos);

  return lista;
}

/** Próximo paso del flujo de Tesis de Grado / Trabajo Dirigido. */
function pasoTitulacion(tramite, estado) {
  if (['reprobado', 'rechazado', 'aprobado', 'titulado'].includes(estado)) return null;

  if (estado === 'perfil_rechazado') {
    return {
      titulo: 'Corrige y vuelve a presentar tu perfil',
      descripcion: 'KARDEX rechazó tu perfil. Corrige lo indicado y preséntalo nuevamente con un título diferente para continuar.',
      icon: 'alert-triangle',
      accion: 'estudiante',
      paso: '',
    };
  }

  if (estado === 'insuficiente') {
    return {
      titulo: 'Corrige tu documento final',
      descripcion: 'La Comisión Revisora observó tu trabajo. Corrige las observaciones y coordina con KARDEX la presentación del documento corregido.',
      icon: 'alert-triangle',
      accion: 'estudiante',
      paso: '',
    };
  }

  if (estado === 'suficiente' || estado === 'correcciones_90_dias') {
    return {
      titulo: 'Solicita la fecha de tu defensa',
      descripcion: 'Tu trabajo está habilitado para defensa. Solicita una fecha para que KARDEX o Secretaría la programen.',
      icon: 'calendar',
      accion: 'estudiante',
      paso: '',
    };
  }

  if (estado === 'solicitud_fecha_defensa') {
    if (!tramite?.hitos?.fecha_defensa_solicitada) {
      return {
        titulo: 'Solicita la fecha de tu defensa',
        descripcion: 'Tu trabajo está habilitado para defensa. Envía tu solicitud de fecha para que KARDEX o Secretaría la programen.',
        icon: 'calendar',
        accion: 'estudiante',
        paso: '',
      };
    }
    return {
      titulo: 'Programación de tu defensa',
      descripcion: 'Ya registraste tu solicitud. KARDEX o Secretaría programarán la fecha de tu defensa.',
      icon: 'calendar',
      accion: 'kardex',
      paso: '',
    };
  }

  if (estado === 'defensa_en_curso') {
    return {
      titulo: 'Defensa en curso',
      descripcion: 'Tu tribunal está evaluando la defensa. KARDEX registrará el resultado del acta.',
      icon: 'award',
      accion: 'kardex',
      paso: '',
    };
  }

  if (estado === 'defensa_programada' && tramite?.hitos?.fecha_defensa) {
    return {
      titulo: 'Prepárate para tu defensa',
      descripcion: 'Revisa tu trabajo y preséntate puntualmente con tu tribunal y tu documentación.',
      icon: 'calendar',
      accion: 'estudiante',
      paso: '',
    };
  }

  if (estado === 'defensa_aprobada') {
    return {
      titulo: 'Publicación del documento final',
      descripcion: 'Tu defensa fue aprobada. KARDEX publicará el documento final para cerrar el procedimiento.',
      icon: 'book',
      accion: 'kardex',
      paso: '',
    };
  }

  if (estado === 'publicado') {
    return {
      titulo: 'Reporte final de titulación',
      descripcion: 'KARDEX genera el reporte final con el que concluye tu trámite de titulación.',
      icon: 'file-text',
      accion: 'kardex',
      paso: '',
    };
  }

  // Investigación en curso: el siguiente hito real es presentar el documento
  // final, no la designación del tribunal (que ocurre después de esa entrega).
  if (['tema_aprobado', 'tutor_asignado', 'investigacion_en_desarrollo'].includes(estado)) {
    return {
      titulo: 'Presenta tu documento final',
      descripcion: 'Desarrolla tu trabajo de grado con el acompañamiento de tu tutor y entrega el documento final a KARDEX. Después se designará al tribunal revisor.',
      icon: 'file-text',
      accion: 'estudiante',
      paso: '',
    };
  }

  const config = configDeTramite(tramite);
  const modulos = modulosDe(config);
  const indice = proximoTitulacion(tramite);
  if (indice < 0 || !modulos[indice]) return null;

  const modulo = modulos[indice];
  return {
    titulo: modulo.label,
    descripcion: DESCRIPCIONES_TITULACION[modulo.id] || 'KARDEX registra el avance de este paso.',
    icon: modulo.icon || 'file-text',
    accion: 'kardex',
    paso: `Paso ${indice + 1} de ${modulos.length}`,
  };
}

/** Próximo paso del flujo de Examen de Grado. */
function pasoExamen(tramite, estado) {
  if (['rechazado', 'titulado'].includes(estado)) return null;

  if (esReabrible(tramite)) {
    return {
      titulo: 'Coordina la reapertura de tu examen',
      descripcion: 'Reprobaste uno o ambos exámenes. Acude a KARDEX para registrar la reapertura y rendir un nuevo intento.',
      icon: 'alert-triangle',
      accion: 'estudiante',
      paso: '',
    };
  }

  const modulos = modulosExamen(tramite);
  const indice = proximoExamen(tramite);
  if (indice < 0 || !modulos[indice]) return null;

  const modulo = modulos[indice];
  return {
    titulo: modulo.label,
    descripcion: DESCRIPCIONES_EXAMEN[modulo.id] || 'KARDEX registra el avance de este paso.',
    icon: modulo.icon || 'file-text',
    accion: 'kardex',
    paso: `Paso ${indice + 1} de ${modulos.length}`,
  };
}

/** Próximo paso del flujo de Excelencia Académica. */
function pasoExcelencia(tramite, estado) {
  if (['rechazado', 'titulado'].includes(estado)) return null;

  const modulos = modulosExcelencia(tramite);
  const indice = proximoExcelencia(tramite);
  if (indice < 0 || !modulos[indice]) return null;

  const modulo = modulos[indice];
  return {
    titulo: modulo.label,
    descripcion: DESCRIPCIONES_EXCELENCIA[modulo.id] || 'KARDEX registra el avance de este paso.',
    icon: modulo.icon || 'file-text',
    accion: 'kardex',
    paso: `Paso ${indice + 1} de ${modulos.length}`,
  };
}
</script>
