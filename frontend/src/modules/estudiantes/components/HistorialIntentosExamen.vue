<template>
  <div v-if="intentos.length" class="card overflow-hidden">
    <div class="h-2 bg-gradient-to-r from-slate-500 to-slate-400"></div>
    <div class="p-5">
      <h3 class="text-base font-extrabold text-white inline-flex items-center gap-2">
        <AppIcon name="clipboard" :size="18" class="text-orange-300" />
        Historial de intentos
      </h3>

      <ol class="mt-4 space-y-3">
        <li
          v-for="it in intentos"
          :key="it.numero"
          class="rounded-xl bg-white/5 ring-1 ring-white/10 p-3.5"
          :class="{ 'ring-amber-500/40': it.enCurso }"
        >
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h4 class="font-bold text-white">Intento {{ it.orden }}</h4>
            <div class="flex items-center gap-2">
              <span
                v-if="it.enCurso"
                class="bg-orange-500/20 text-orange-200 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ring-1 ring-orange-500/30"
              >
                En curso
              </span>
              <span
                v-else
                class="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide ring-1"
                :class="it.resultadoFinal ? 'bg-emerald-500/20 text-emerald-300 ring-emerald-500/30' : 'bg-red-900/50 text-red-400 ring-red-500/30'"
              >
                {{ it.resultadoFinal ? 'Aprobado' : 'Reprobado' }}
              </span>
              <span v-if="it.fecha" class="text-[11px] text-slate-400">
                {{ fechaHora(it.fecha) }}
              </span>
            </div>
          </div>

          <p v-if="it.resolucion" class="mt-1.5 text-xs text-slate-400">
            Resolución HCC:
            <span class="font-semibold text-slate-200">{{ it.resolucion }}</span>
          </p>

          <dl class="mt-2.5 grid sm:grid-cols-2 gap-2 text-xs">
            <div class="rounded-lg bg-white/5 px-2.5 py-2">
              <dt class="dato-label">Examen teórico</dt>
              <dd class="mt-0.5 font-semibold text-white leading-snug">
                {{ it.teorico.tema || '—' }}
              </dd>
              <dd class="text-[10px] text-slate-400 mt-0.5">
                <template v-if="it.teorico.fecha">Fecha: {{ fechaCorta(it.teorico.fecha) }} · </template>
                <span :class="notaClase(it.teorico)">
                  {{ textoNota(it.teorico) }}
                </span>
              </dd>
            </div>
            <div class="rounded-lg bg-white/5 px-2.5 py-2">
              <dt class="dato-label">Examen de especialidad</dt>
              <dd class="mt-0.5 font-semibold text-white leading-snug">
                {{ it.especialidad.tema || '—' }}
              </dd>
              <dd class="text-[10px] text-slate-400 mt-0.5">
                <template v-if="it.especialidad.fecha">Fecha: {{ fechaCorta(it.especialidad.fecha) }} · </template>
                <span :class="notaClase(it.especialidad)">
                  {{ textoNota(it.especialidad) }}
                </span>
              </dd>
            </div>
          </dl>

          <p v-if="it.notaFinal !== null" class="mt-2 text-xs text-orange-200">
            Nota final (promedio): <strong>{{ it.notaFinal }}</strong> / 100
          </p>
        </li>
      </ol>
    </div>
  </div>
</template>

<script setup>
// Historial de intentos del Examen de Grado. Muestra también los intentos
// reprobados o con inasistencia a uno o ambos exámenes.
import AppIcon from '@/ui/AppIcon.vue';

defineProps({
  intentos: { type: Array, default: () => [] },
});

function textoNota(examen) {
  if (examen.sinRendir) return 'No asistió';
  if (examen.resultado === 'pendiente') return 'Nota pendiente';
  if (examen.resultado === 'conservado') return `Aprobado en intento anterior (Nota ${examen.nota})`;
  if (examen.nota === null) return examen.resultado === 'aprobado' ? 'Aprobado' : 'Reprobado';
  return `${examen.resultado === 'aprobado' ? 'Aprobado' : 'Reprobado'} — Nota ${examen.nota}`;
}

function notaClase(examen) {
  if (examen.resultado === 'aprobado' || examen.resultado === 'conservado') return 'text-emerald-300';
  if (examen.resultado === 'pendiente') return 'text-orange-300';
  return 'text-red-400';
}

function fechaHora(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleString('es-BO', {
    day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

function fechaCorta(iso) {
  if (!iso) return '—';
  return new Date(iso + 'T00:00:00').toLocaleDateString('es-BO', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}
</script>
