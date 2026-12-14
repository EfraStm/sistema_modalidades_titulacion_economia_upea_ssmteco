<template>
  <AppShell
    title="Vista previa · Seguimiento"
    subtitle="Diseño de la vista de titulación con datos de ejemplo"
    theme="light"
  >
    <div class="mx-auto max-w-4xl space-y-5">
      <div class="card p-4 sm:p-5">
        <p class="text-xs font-bold uppercase tracking-wider text-slate-400">
          Datos de ejemplo · no afecta ningún trámite
        </p>
        <p class="mt-1 text-sm text-slate-400">
          Esta pantalla solo existe en desarrollo para revisar la cabecera, la
          línea de tiempo y los avisos de las cuatro modalidades.
        </p>

        <div class="mt-4 flex flex-wrap gap-2">
          <button
            v-for="caso in casos"
            :key="caso.id"
            type="button"
            class="rounded-xl border px-3 py-2 text-left text-xs font-bold transition"
            :class="caso.id === activoId
              ? 'border-orange-500 bg-orange-500/10 text-orange-200'
              : 'border-white/10 bg-white/5 text-slate-300 hover:border-white/20'"
            :aria-pressed="caso.id === activoId"
            @click="activoId = caso.id"
          >
            {{ caso.etiqueta }}
            <span class="mt-0.5 block text-[11px] font-medium text-slate-400">
              {{ caso.descripcion }}
            </span>
          </button>
        </div>
      </div>

      <SeguimientoTitulacion :resumen="resumenActivo" />
    </div>
  </AppShell>
</template>

<script setup>
// Vista previa (solo desarrollo) de `SeguimientoTitulacion.vue`.
//
// No consulta la API: usa los trámites de ejemplo de `data/mockSeguimiento.js`
// y el mismo normalizador que el portal del estudiante.
import { computed, ref } from 'vue';
import { AppShell } from '@/modules/layout';
import SeguimientoTitulacion from '../components/SeguimientoTitulacion.vue';
import { resumenSeguimiento } from '../utils/seguimientoTitulacion';
import { casosSeguimiento } from '../data/mockSeguimiento';

const casos = casosSeguimiento;
const activoId = ref(casos[0].id);

const activo = computed(() => casos.find((caso) => caso.id === activoId.value) || casos[0]);
const resumenActivo = computed(() => resumenSeguimiento(activo.value.tramite));
</script>
