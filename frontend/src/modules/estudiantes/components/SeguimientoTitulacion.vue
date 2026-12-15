<template>
  <section
    v-if="resumen"
    class="card overflow-hidden"
    aria-labelledby="seguimiento-titulo"
  >
    <div class="h-2 bg-orange"></div>

    <div class="p-6 sm:p-8">
      <!-- Cabecera: estudiante, modalidad, avance y estado global. -->
      <header class="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div class="flex min-w-0 items-start gap-4">
          <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-orange-500/30 bg-orange-500/10 text-orange-300">
            <AppIcon :name="resumen.modalidadIcono" :size="26" />
          </div>

          <div class="min-w-0">
            <p class="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Seguimiento de titulación
            </p>
            <h2 id="seguimiento-titulo" class="mt-0.5 truncate text-xl font-extrabold text-white sm:text-2xl">
              {{ nombreEstudiante }}
            </h2>
            <p class="mt-0.5 text-sm text-slate-400">
              {{ resumen.modalidad }}
              <span v-if="resumen.estudiante.registro_universitario">
                · R.U. {{ resumen.estudiante.registro_universitario }}
              </span>
            </p>
          </div>
        </div>

        <div class="flex flex-wrap items-center gap-3 sm:justify-end">
          <span
            class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold"
            :class="global.chip"
          >
            <AppIcon :name="global.icon" :size="14" />
            {{ resumen.estadoGlobal.label }}
          </span>

          <router-link
            v-if="rutaDetalle"
            :to="rutaDetalle"
            class="inline-flex items-center gap-1.5 text-xs font-bold text-orange-300 transition-colors hover:text-orange-200"
          >
            Ver detalle del trámite
            <AppIcon name="chevron-right" :size="14" />
          </router-link>
        </div>
      </header>

      <!-- Avance global del trámite. -->
      <div class="mt-6">
        <div class="flex items-end justify-between gap-3">
          <p class="text-sm font-semibold text-white">Avance del trámite</p>
          <p class="text-sm font-extrabold text-white">{{ resumen.porcentaje }}%</p>
        </div>

        <div
          class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10"
          role="progressbar"
          :aria-valuenow="resumen.porcentaje"
          aria-valuemin="0"
          aria-valuemax="100"
          :aria-label="`Avance del trámite: ${resumen.porcentaje}%`"
        >
          <div
            class="h-full rounded-full bg-gradient-to-r from-orange-400 to-orange-600 transition-all duration-500"
            :style="{ width: `${resumen.porcentaje}%` }"
          ></div>
        </div>
      </div>

      <!-- Estado actual y siguiente paso (solo lectura). -->
      <div class="mt-6 flex items-start gap-3 rounded-xl border px-4 py-4" :class="resumenTono.caja">
        <span
          class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full ring-1"
          :class="resumenTono.icono"
        >
          <AppIcon :name="resumen.pasoActual.icon" :size="18" />
        </span>

        <div class="min-w-0">
          <p class="text-sm font-bold" :class="resumenTono.titulo">
            {{ resumen.pasoActual.titulo }}
          </p>
          <p v-if="resumen.pasoActual.detalle" class="mt-0.5 text-sm font-medium leading-relaxed" :class="resumenTono.texto">
            {{ resumen.pasoActual.detalle }}
          </p>
          <p v-if="resumen.pasoActual.siguiente" class="mt-2 text-sm font-bold" :class="resumenTono.texto">
            <span class="uppercase tracking-wider">Siguiente paso:</span>
            {{ resumen.pasoActual.siguiente }}
          </p>
        </div>
      </div>

      <!-- Historial de intentos del Examen de Grado: conserva los exámenes
           reprobados o no rendidos aunque el trámite se haya reabierto. -->
      <HistorialIntentosExamen
        v-if="resumen.intentos?.length"
        :intentos="resumen.intentos"
        class="mt-7"
      />

      <!-- Línea de tiempo con el estado de cada paso. -->
      <ol class="mt-7" aria-label="Pasos del trámite de titulación">
        <li
          v-for="(paso, indice) in pasos"
          :key="paso.id"
          class="relative flex gap-4 pb-6 last:pb-0"
          :aria-current="['actual', 'observado'].includes(paso.estado) ? 'step' : undefined"
        >
          <!-- Conector vertical entre pasos. -->
          <span
            v-if="indice < pasos.length - 1"
            class="absolute left-5 top-11 bottom-0 w-0.5 -translate-x-1/2"
            :class="presentacion(paso).linea"
            aria-hidden="true"
          ></span>

          <!-- Nodo con icono de estado (no depende solo del color). -->
          <span
            class="relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2"
            :class="presentacion(paso).node"
          >
            <AppIcon v-if="paso.estado !== 'pendiente'" :name="presentacion(paso).icon" :size="18" />
            <span
              v-else
              class="block h-2.5 w-2.5 rounded-full border-2 border-current"
              aria-hidden="true"
            ></span>
          </span>

          <div
            class="min-w-0 flex-1 rounded-xl border px-4 py-3"
            :class="presentacion(paso).tarjeta"
          >
            <div class="flex flex-wrap items-center justify-between gap-2">
              <h3 class="flex min-w-0 items-center gap-2 text-sm font-bold text-white">
                <AppIcon :name="paso.icon" :size="15" class="shrink-0 text-slate-400" />
                <span class="truncate">{{ paso.nombre }}</span>
              </h3>

              <span
                class="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold"
                :class="presentacion(paso).chip"
              >
                <AppIcon
                  v-if="paso.estado !== 'pendiente'"
                  :name="presentacion(paso).icon"
                  :size="12"
                />
                <span
                  v-else
                  class="block h-1.5 w-1.5 rounded-full border border-current"
                  aria-hidden="true"
                ></span>
                {{ paso.estadoLabel }}
              </span>
            </div>

            <p
              v-if="paso.fecha"
              class="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500"
            >
              <AppIcon name="calendar" :size="12" />
              {{ paso.fecha }}
            </p>

            <p class="mt-1.5 text-xs leading-relaxed" :class="presentacion(paso).aviso">
              {{ paso.aviso }}
            </p>

            <!-- Acciones del paso: verde con check si Kardex ya las registró,
                 rojo si aún están pendientes. El detalle se consulta en
                 "Ver detalle del trámite". -->
            <ul v-if="paso.acciones?.length" class="mt-3 flex flex-wrap gap-1.5">
              <li
                v-for="accion in paso.acciones"
                :key="accion.etiqueta"
                class="inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold"
                :class="accion.completado
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-red-500/30 bg-red-500/10 text-red-300'"
              >
                <AppIcon :name="accion.completado ? 'check' : 'clock'" :size="11" />
                {{ accion.etiqueta }}
              </li>
            </ul>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<script setup>
// Vista de seguimiento de titulación del estudiante (SOLO LECTURA).
//
// Pinta el modelo normalizado por `utils/seguimientoTitulacion.resumenSeguimiento`
// para las cuatro modalidades. No edita datos, no envía formularios y no expone
// acciones: solo estados, fechas y avisos breves.
import { computed } from 'vue';
import AppIcon from '@/ui/AppIcon.vue';
import HistorialIntentosExamen from './HistorialIntentosExamen.vue';

const props = defineProps({
  // Modelo devuelto por `resumenSeguimiento(tramite)`.
  resumen: { type: Object, default: null },
});

// Módulo dedicado de cada modalidad (se conserva la navegación existente).
const RUTA_DETALLE = {
  'Tesis de Grado': '/estudiante/tesis',
  'Trabajo Dirigido': '/estudiante/trabajo-dirigido',
  'Excelencia Académica': '/estudiante/excelencia',
  'Examen de Grado': '/estudiante/examen',
};

// Presentación de cada estado de paso: icono, chip y superficies.
// El color nunca es el único indicador: siempre lo acompaña un icono y texto.
const PRESENTACION_PASO = {
  completado: {
    icon: 'check',
    chip: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    node: 'bg-emerald-500 text-white border-emerald-500',
    linea: 'bg-emerald-500/40',
    tarjeta: 'border-emerald-500/30 bg-emerald-500/10',
    aviso: 'text-emerald-800',
  },
  actual: {
    icon: 'clock',
    chip: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    node: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    linea: 'bg-white/10',
    tarjeta: 'border-sky-500/30 bg-sky-500/10',
    aviso: 'text-sky-800',
  },
  pendiente: {
    icon: '',
    chip: 'bg-white/5 text-slate-400 border-white/15',
    node: 'bg-white/5 text-slate-400 border-white/20',
    linea: 'bg-white/10',
    tarjeta: 'border-white/10 bg-white/5',
    aviso: 'text-slate-600',
  },
  observado: {
    icon: 'alert-triangle',
    chip: 'bg-red-500/15 text-red-300 border-red-500/30',
    node: 'bg-red-500/15 text-red-300 border-red-500/30',
    linea: 'bg-white/10',
    tarjeta: 'border-red-500/30 bg-red-500/10',
    aviso: 'text-red-800',
  },
};

// Estado global del trámite: En proceso / Observado / Finalizado.
const PRESENTACION_GLOBAL = {
  proceso: {
    chip: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
    icon: 'clock',
  },
  observado: {
    chip: 'bg-red-500/15 text-red-300 border-red-500/30',
    icon: 'alert-triangle',
  },
  finalizado: {
    chip: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    icon: 'award',
  },
};

// Tono del bloque de estado actual.
const PRESENTACION_RESUMEN = {
  error: {
    caja: 'border-red-500/30 bg-red-500/10',
    titulo: 'text-red-900',
    texto: 'text-red-800',
    icono: 'bg-red-500/15 text-red-700 ring-red-500/30',
  },
  warning: {
    caja: 'border-amber-500/30 bg-amber-500/10',
    titulo: 'text-amber-900',
    texto: 'text-amber-900',
    icono: 'bg-amber-500/15 text-amber-700 ring-amber-500/30',
  },
  info: {
    caja: 'border-white/10 bg-white/5',
    titulo: 'text-slate-900',
    texto: 'text-slate-700',
    icono: 'bg-sky-500/10 text-sky-700 ring-sky-500/30',
  },
  success: {
    caja: 'border-emerald-500/30 bg-emerald-500/10',
    titulo: 'text-emerald-900',
    texto: 'text-emerald-800',
    icono: 'bg-emerald-500/15 text-emerald-700 ring-emerald-500/30',
  },
};

const pasos = computed(() => props.resumen?.pasos || []);
const rutaDetalle = computed(() => RUTA_DETALLE[props.resumen?.modalidad] || '');
const global = computed(
  () => PRESENTACION_GLOBAL[props.resumen?.estadoGlobal?.clave] || PRESENTACION_GLOBAL.proceso,
);
const resumenTono = computed(
  () => PRESENTACION_RESUMEN[props.resumen?.pasoActual?.tipo] || PRESENTACION_RESUMEN.info,
);

const nombreEstudiante = computed(() => {
  const nombres = props.resumen?.estudiante?.nombres || '';
  const apellidos = props.resumen?.estudiante?.apellidos || '';
  return [nombres, apellidos].filter(Boolean).join(' ') || 'Estudiante';
});

/** Presentación visual de un paso (con respaldo para estados desconocidos). */
function presentacion(paso) {
  return PRESENTACION_PASO[paso?.estado] || PRESENTACION_PASO.pendiente;
}
</script>
