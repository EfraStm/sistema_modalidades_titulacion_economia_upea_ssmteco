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
        </li>
      </ul>
    </div>
  </div>
</template>

<script setup>
// Panel de AVISOS del portal del estudiante.
//
// La lógica y los textos viven en `utils/avisosEstudiante.js` para poder
// reutilizarlos dentro del "Flujo seguido por Kardex". Este componente se usa
// en el portal principal, donde no hay una lista de acciones de KARDEX.
import { computed } from 'vue';
import AppIcon from '@/ui/AppIcon.vue';
import { avisosDe } from '../utils/avisosEstudiante';

const props = defineProps({
  tramite: { type: Object, required: true },
});

const avisos = computed(() => avisosDe(props.tramite));
</script>
