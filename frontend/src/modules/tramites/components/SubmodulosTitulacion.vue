<template>
  <div v-if="grupos.length" class="card overflow-hidden">
    <div class="h-2 bg-orange"></div>
    <div class="p-5 sm:p-6">
      <h3 class="text-base font-extrabold text-white inline-flex items-center gap-2">
        <AppIcon name="clipboard" :size="18" class="text-orange-300" />
        Avance de tu trámite
      </h3>

      <p v-if="siguiente" class="mt-3 text-sm text-slate-300">
        Siguiente paso: <span class="font-semibold text-orange-200">{{ siguiente.label }}</span>
      </p>
      <p v-else class="mt-3 text-sm font-semibold text-emerald-300">
        Todos los pasos de tu trámite están registrados.
      </p>

      <div class="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <div v-for="grupo in grupos" :key="grupo.modulo" class="rounded-xl bg-white/5 ring-1 ring-white/10 p-3.5">
          <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{{ grupo.label }}</p>
          <ul class="mt-2 space-y-2">
            <li
              v-for="item in grupo.items"
              :key="item.id"
              class="flex items-start gap-2 text-sm"
              :class="item.completado ? 'text-emerald-300' : item.actual ? 'text-orange-200 font-semibold' : 'text-slate-400'"
            >
              <AppIcon :name="item.completado ? 'check-circle' : 'clock'" :size="15" class="mt-0.5 shrink-0" />
              <span>
                {{ item.label }}
                <span v-if="item.detalle" class="ml-1 text-xs font-bold text-slate-300">({{ item.detalle }})</span>
              </span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
// Avance del trámite por submódulos: cada dato que Kardex registra (resolución,
// tutor, miembros del tribunal, notas de suficiencia, empastados, fecha y nota)
// se muestra como completado o pendiente, junto con el paso que sigue.
import { computed } from 'vue';
import AppIcon from '@/ui/AppIcon.vue';
import { submodulosTitulacion } from '../utils/submodulos';

const props = defineProps({
  tramite: { type: Object, required: true },
});

const submodulos = computed(() => submodulosTitulacion(props.tramite));
const siguiente = computed(() => submodulos.value.find((item) => item.actual) || null);

const grupos = computed(() => {
  const mapa = new Map();
  for (const item of submodulos.value) {
    if (!mapa.has(item.modulo)) mapa.set(item.modulo, { modulo: item.modulo, label: item.moduloLabel, items: [] });
    mapa.get(item.modulo).items.push(item);
  }
  return [...mapa.values()];
});
</script>
