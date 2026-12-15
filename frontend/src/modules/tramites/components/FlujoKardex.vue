<template>
  <div v-if="actualizaciones.length" class="card overflow-hidden">
    <div class="h-2 bg-orange"></div>
    <div class="p-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h3 class="font-bold text-white inline-flex items-center gap-2">
          <span class="w-8 h-8 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-300">
            <AppIcon :name="icon" :size="17" />
          </span>
          Flujo Modalidad Tésis de Grado
        </h3>
        <span class="text-[11px] font-semibold text-slate-400 inline-flex items-center gap-1.5">
          <AppIcon name="check-square" :size="12" />
          Se actualiza automáticamente
        </span>
      </div>
      <p class="text-sm text-slate-400 mt-1">
        {{ descripcion }}
      </p>

      <ol class="mt-5 space-y-3">
        <li
          v-for="act in actualizaciones"
          :key="act.id"
          class="rounded-xl ring-1 px-4 py-3.5"
          :class="claseTarjeta(act)"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <span
                class="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ring-1"
                :class="claseIcono(act)"
              >
                <AppIcon :name="act.completado ? act.icon : 'clock'" :size="16" />
              </span>
              <div class="min-w-0">
                <p class="text-sm font-bold truncate" :class="act.completado ? 'text-white' : 'text-slate-300'">{{ act.label }}</p>
                <p class="text-[11px] font-semibold uppercase tracking-wide" :class="act.completado || act.enProgreso ? 'text-orange-300' : 'text-slate-500'">
                  {{ act.completado ? act.badge : (act.enProgreso ? 'En curso' : 'Pendiente') }}
                </p>
              </div>
            </div>
            <span v-if="act.fecha" class="text-sm font-semibold text-slate-600 inline-flex items-center gap-1 shrink-0">
              <AppIcon name="calendar" :size="13" />
              {{ fechaLegible(act.fecha) }}
            </span>
          </div>

          <dl v-if="act.campos.length" class="mt-3 grid sm:grid-cols-2 gap-x-6 gap-y-2">
            <div v-for="(campo, index) in act.campos" :key="`${campo.etiqueta}-${index}`" class="min-w-0">
              <dt class="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                {{ campo.etiqueta }}
              </dt>
              <dd class="text-sm font-semibold text-slate-100 break-words">
                <a v-if="campo.ruta" :href="assetUrl(campo.ruta)" target="_blank" rel="noopener noreferrer"
                   class="inline-flex items-center gap-1.5 text-orange-300 hover:text-orange-200 hover:underline">
                  <AppIcon name="file-text" :size="13" />
                  {{ campo.valor }} · Ver PDF
                </a>
                <template v-else>{{ campo.valor }}</template>
              </dd>
            </div>
          </dl>
          <p v-else class="mt-2 text-sm font-medium text-slate-600">
            {{ act.completado ? 'Completado.' : (act.enProgreso ? 'En curso.' : 'Aún no registrado.') }}
          </p>

          <!-- Avisos del estudiante correspondientes a esta acción de KARDEX -->
          <div v-if="avisosDeAccion(act).length" class="mt-3 space-y-2 border-t border-white/10 pt-3">
            <div
              v-for="aviso in avisosDeAccion(act)"
              :key="aviso.id"
              class="rounded-xl border px-3.5 py-3 flex items-start gap-2.5"
              :class="aviso.clase"
            >
              <span
                class="shrink-0 w-8 h-8 rounded-lg flex items-center justify-center ring-1"
                :class="aviso.iconoClase"
              >
                <AppIcon :name="aviso.icon" :size="15" />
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
                <p v-if="aviso.descripcion" class="mt-1 text-sm font-medium leading-relaxed" :class="aviso.textoClase">
                  {{ aviso.descripcion }}
                </p>
                <p v-if="aviso.siguiente" class="mt-2 text-sm font-bold leading-relaxed" :class="aviso.tituloClase">
                  Siguiente paso: <span class="font-semibold" :class="aviso.textoClase">{{ aviso.siguiente }}</span>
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
            </div>
          </div>
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup>
// Tarjeta compartida "Flujo seguido por Kardex".
//
// Recibe la lista de actualizaciones ya traducida por cada modalidad y solo se
// encarga de la presentación: estado, fecha, detalle en dos columnas y enlaces
// a los PDF que Kardex registró. Así Tesis, Trabajo Dirigido, Examen de Grado
// y Excelencia Académica muestran exactamente el mismo bloque.
import { computed } from 'vue';
import { assetUrl } from '@/core/http/storage';
import { fechaLegible } from '@/modules/kardex/utils/formato';
import AppIcon from '@/ui/AppIcon.vue';

const props = defineProps({
  actualizaciones: { type: Array, default: () => [] },
  // Avisos del estudiante. Cada uno trae `modulo`, el id de la acción del flujo
  // debajo de la cual debe mostrarse.
  avisos: { type: Array, default: () => [] },
  icon: { type: String, default: 'clipboard' },
  descripcion: {
    type: String,
    default: 'Aquí se ven todos los registros de tu trámite.',
  },
});

/** Agrupa los avisos por la acción de KARDEX a la que pertenecen. */
const avisosPorModulo = computed(() => {
  const mapa = {};
  const ids = props.actualizaciones.map((act) => act.id);

  for (const aviso of props.avisos) {
    // Si el aviso no encuentra su módulo, se muestra bajo la primera acción.
    const clave = aviso.modulo && ids.includes(aviso.modulo) ? aviso.modulo : ids[0];
    if (!clave) continue;
    (mapa[clave] ||= []).push(aviso);
  }

  return mapa;
});

/** Avisos que corresponden a una acción concreta del flujo. */
function avisosDeAccion(act) {
  return avisosPorModulo.value[act.id] || [];
}

function esDestacado(act) {
  return act.destacado === true || act.id === 'publicacion';
}

function claseTarjeta(act) {
  if (act.enProgreso) return 'bg-orange-500/10 ring-orange-500/30';
  if (!act.completado) return 'bg-white/[0.03] ring-white/10 opacity-80';
  return esDestacado(act) ? 'bg-emerald-500/10 ring-emerald-500/30' : 'bg-white/5 ring-white/10';
}

function claseIcono(act) {
  if (act.enProgreso) return 'bg-orange-500/10 text-orange-300 ring-orange-500/30';
  if (!act.completado) return 'bg-slate-500/10 text-slate-400 ring-slate-500/30';
  return esDestacado(act)
    ? 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/40'
    : 'bg-orange-500/10 text-orange-300 ring-orange-500/30';
}
</script>
