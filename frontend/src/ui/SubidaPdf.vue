<template>
  <label
    class="group relative flex items-center gap-3 rounded-xl p-3 ring-1 cursor-pointer transition"
    :class="[
      seleccionado
        ? 'bg-emerald-500/5 ring-emerald-500/40'
        : 'bg-white/5 ring-white/10 hover:bg-white/10 hover:ring-orange-400/40',
      disabled ? 'opacity-60 cursor-not-allowed' : '',
    ]"
  >
    <span
      class="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
      :class="seleccionado ? 'bg-emerald-500/15 text-emerald-300' : 'bg-orange-500/10 text-orange-300'"
    >
      <AppIcon :name="seleccionado ? 'check' : icono" :size="20" />
    </span>

    <span class="min-w-0 flex-1">
      <span class="flex items-center gap-1.5">
        <span class="text-xs font-bold text-white truncate">{{ etiqueta }}</span>
        <span class="text-[9px] font-extrabold uppercase tracking-wider text-orange-300 bg-orange-500/10 border border-orange-500/30 rounded px-1.5 py-0.5 shrink-0">
          PDF
        </span>
        <span
          v-if="opcional"
          class="text-[9px] font-bold uppercase tracking-wider text-slate-400 bg-white/5 border border-white/10 rounded px-1.5 py-0.5 shrink-0"
        >
          Opcional
        </span>
      </span>
      <span
        class="mt-0.5 block text-[11px] truncate"
        :class="seleccionado ? 'text-emerald-300' : 'text-slate-400'"
      >
        {{ nombreMostrado }}
      </span>
    </span>

    <button
      v-if="seleccionado && !disabled"
      type="button"
      class="shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-slate-400 hover:bg-red-500/15 hover:text-red-300 transition"
      title="Quitar PDF"
      aria-label="Quitar PDF"
      @click.prevent.stop="quitar"
    >
      <AppIcon name="x" :size="15" />
    </button>
    <AppIcon
      v-else-if="!seleccionado"
      name="upload"
      :size="16"
      class="shrink-0 text-slate-400 transition group-hover:text-orange-300"
    />
    <input
      ref="input"
      type="file"
      accept=".pdf,application/pdf"
      class="hidden"
      :disabled="disabled"
      @change="seleccionar"
    >
  </label>
</template>

<script setup>
import { computed, ref, watch } from 'vue';
import AppIcon from './AppIcon.vue';
import { useToastStore } from '@/core/stores/toast';

const props = defineProps({
  // Archivo seleccionado (File) o null. Se usa con `v-model`.
  modelValue: { type: [Object, File], default: null },
  // Nombre visible del documento solicitado.
  etiqueta: { type: String, required: true },
  // Icono que identifica el documento en el catálogo de AppIcon.
  icono: { type: String, default: 'file-text' },
  // Nombre de un documento ya registrado (para el formulario de edición).
  nombreExistente: { type: String, default: '' },
  // Texto de ayuda cuando aún no hay archivo seleccionado.
  hint: { type: String, default: 'Haz clic para adjuntar el PDF' },
  // Indica si el documento es opcional.
  opcional: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
});

const emit = defineEmits(['update:modelValue']);
const toastStore = useToastStore();
const input = ref(null);

const seleccionado = computed(() => Boolean(props.modelValue));
const nombreMostrado = computed(
  () => props.modelValue?.name || props.nombreExistente || props.hint,
);

/**
 * Registra el PDF elegido y descarta cualquier archivo que no sea PDF,
 * avisando al usuario para que pueda corregirlo.
 *
 * @param {Event} event Evento `change` del input de archivo.
 */
function seleccionar(event) {
  const archivo = event.target.files?.[0] || null;

  if (!archivo) {
    emit('update:modelValue', null);
    return;
  }
  if (!(archivo.type === 'application/pdf' || archivo.name.toLowerCase().endsWith('.pdf'))) {
    toastStore.error('El documento debe ser un archivo PDF.');
    event.target.value = '';
    emit('update:modelValue', null);
    return;
  }

  emit('update:modelValue', archivo);
}

/** Quita el PDF seleccionado y deja el input listo para elegir otro. */
function quitar() {
  emit('update:modelValue', null);
  if (input.value) input.value.value = '';
}

// Si el formulario limpia la selección, también se vacía el input para poder
// volver a elegir el mismo archivo.
watch(() => props.modelValue, (valor) => {
  if (!valor && input.value) input.value.value = '';
});
</script>
