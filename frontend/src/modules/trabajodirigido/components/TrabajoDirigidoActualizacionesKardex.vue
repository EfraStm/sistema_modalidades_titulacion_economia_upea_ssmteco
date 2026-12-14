<template>
  <FlujoKardex v-if="actualizaciones.length" :actualizaciones="actualizaciones" :avisos="avisos" />
</template>

<script setup>
// Flujo seguido por Kardex (lado del estudiante) para Trabajo Dirigido.
import { computed } from 'vue';
import FlujoKardex from '@/modules/tramites/components/FlujoKardex.vue';
import { actualizacionesKardex } from '../utils/flujoTitulacion';
import { avisosDe } from '@/modules/estudiantes/utils/avisosEstudiante';

const props = defineProps({
  tramite: { type: Object, default: null },
});

const actualizaciones = computed(() => actualizacionesKardex(props.tramite));
const avisos = computed(() => avisosDe(props.tramite, actualizaciones.value));
</script>
