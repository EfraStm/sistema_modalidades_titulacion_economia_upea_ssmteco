<template>
  <FlujoKardex
    v-if="actualizaciones.length"
    :actualizaciones="actualizaciones"
    :avisos="avisos"
    icon="clipboard"
  />
</template>

<script setup>
// Adaptador de Examen de Grado sobre la tarjeta compartida de Kardex.
import { computed } from 'vue';
import FlujoKardex from '@/modules/tramites/components/FlujoKardex.vue';
import { actualizacionesExamen } from '../utils/flujoExamen';
import { avisosDe } from '@/modules/estudiantes/utils/avisosEstudiante';

const props = defineProps({
  tramite: { type: Object, default: null },
});

const actualizaciones = computed(() => actualizacionesExamen(props.tramite));
const avisos = computed(() => avisosDe(props.tramite, actualizaciones.value));
</script>
