<template>
  <AppShell title="Registro de Tutores Externos" subtitle="Tutores externos no docentes para la modalidad de Trabajo Dirigido" theme="light">
    <BackToAdminButton class="mb-4" />

    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <StatCard variant="light" label="Total Tutores Externos" :value="tutoresExternos.length" icon="user-plus" tone="amber" />
      <StatCard variant="light" label="Con Cargo Registrado" :value="conCargo" icon="clipboard" tone="rose" />
      <StatCard variant="light" label="Primer Tutor" :value="tutoresExternos[0] ? tutoresExternos[0].nombre : '—'" icon="clock" tone="orange" />
      <StatCard variant="light" label="Registrados" :value="tutoresExternos.length" icon="users" tone="amber" />
    </div>

    <div class="card overflow-hidden">
      <div class="flex flex-wrap items-center gap-3 p-5 border-b border-white/10">
        <div>
          <h2 class="text-lg font-bold text-white">Tutores Externos Registrados</h2>
          <p class="text-sm text-slate-400">Registro independiente de tutores externos que no son docentes de la carrera.</p>
        </div>
        <div class="ml-auto w-full md:w-auto flex flex-wrap gap-3 items-center">
          <div class="relative flex-1 md:flex-none md:min-w-52">
            <span class="absolute inset-y-0 left-3 flex items-center text-slate-400">
              <AppIcon name="search" :size="17" />
            </span>
            <input v-model="buscar" class="input pl-9 md:w-52" placeholder="Buscar tutor externo..." />
          </div>
          <button class="btn-primary" @click="abrirCrear">
            <AppIcon name="plus" :size="16" />
            Nuevo Tutor Externo
          </button>
        </div>
      </div>

      <div v-if="cargando" class="flex items-center justify-center gap-2 py-16 text-slate-400">
        <AppIcon name="loader" :size="20" class="animate-spin" />
        Cargando tutores externos...
      </div>

      <template v-else>
        <div v-if="tutoresFiltrados.length === 0" class="p-6">
          <EmptyState icon="user-plus" title="Sin resultados" message="No se encontraron tutores externos con los criterios actuales.">
            <button class="btn-ghost" @click="buscar = ''">Limpiar filtros</button>
          </EmptyState>
        </div>

        <div v-else class="overflow-x-auto">
          <table class="w-full min-w-[640px] text-left">
            <thead class="bg-white/5 border-b border-white/10">
              <tr>
                <th class="th">Tutor Externo</th>
                <th class="th">CI</th>
                <th class="th">Contacto</th>
                <th class="th">Cargo o profesión</th>
                <th class="th text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-white/10">
              <tr v-for="tutor in tutoresFiltrados" :key="tutor.id_tutor_externo" class="hover:bg-orange-500/5 transition">
                <td class="td">
                  <div class="flex items-center gap-3">
                    <Avatar :nombres="tutor.nombre || ''" :apellidos="tutor.apellidos || ''" :size="10" />
                    <p class="font-semibold text-white">{{ tutor.nombre }} {{ tutor.apellidos }}</p>
                  </div>
                </td>
                <td class="td text-slate-300">{{ tutor.ci }}</td>
                <td class="td">
                  <span class="inline-flex items-center gap-1.5 text-slate-300">
                    <AppIcon name="mail" :size="14" class="text-slate-400" />
                    {{ tutor.email || '—' }}
                  </span>
                  <span v-if="tutor.telefono" class="text-xs text-slate-400 block mt-0.5">{{ tutor.telefono }}</span>
                </td>
                <td class="td">
                  <span v-if="tutor.cargo" class="inline-flex px-2.5 py-1 rounded-full bg-orange-500/15 border border-orange-500/30 text-orange-300 text-xs font-semibold">
                    {{ tutor.cargo }}
                  </span>
                  <span v-else class="text-slate-500">—</span>
                </td>
                <td class="td text-right">
                  <div class="flex items-center justify-end gap-2">
                    <button
                      class="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-300 hover:text-orange-200 transition px-2 py-1 rounded-lg hover:bg-orange-500/10"
                      @click="abrirEditar(tutor)"
                    >
                      <AppIcon name="pencil" :size="14" />
                      Editar
                    </button>
                    <button class="inline-flex items-center gap-1.5 text-xs font-semibold text-red-400 hover:text-red-300 transition px-2 py-1 rounded-lg hover:bg-red-900/50" @click="eliminar(tutor)">
                      <AppIcon name="trash" :size="15" />
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>

    <UiModal v-model="showModal" :title="editando ? 'Editar Tutor Externo' : 'Nuevo Tutor Externo'" max-width="520px">
      <form @submit.prevent="guardar" class="space-y-4">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="label">Nombre</label>
            <input v-model="form.nombre" class="input" placeholder="Nombre(s)" required>
          </div>
          <div>
            <label class="label">Apellidos</label>
            <input v-model="form.apellidos" class="input" placeholder="Apellido(s)" required>
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="label">CI</label>
            <input v-model="form.ci" class="input" placeholder="1234567" required>
          </div>
          <div>
            <label class="label">Cargo o profesión <span class="text-slate-400 font-normal">(opcional)</span></label>
            <input v-model="form.cargo" class="input" placeholder="Ej: Gerente de Producción">
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="label">Email <span class="text-slate-400 font-normal">(opcional)</span></label>
            <input v-model="form.email" type="email" class="input" placeholder="correo@empresa.com">
          </div>
          <div>
            <label class="label">Teléfono <span class="text-slate-400 font-normal">(opcional)</span></label>
            <input v-model="form.telefono" class="input" placeholder="59170000000">
          </div>
        </div>

        <div class="flex justify-end gap-2 pt-2">
          <button type="button" class="btn-ghost px-4 py-2.5" @click="showModal = false">Cancelar</button>
          <button type="submit" class="btn-primary px-4 py-2.5" :disabled="guardando">
            <AppIcon v-if="guardando" name="loader" :size="16" class="animate-spin" />
            <AppIcon v-else name="check" :size="16" />
            {{ editando ? 'Actualizar' : 'Crear Tutor Externo' }}
          </button>
        </div>
      </form>
    </UiModal>
  </AppShell>
</template>

<script setup>
// Vista de administración del Registro de Tutores Externos.
// CRUD sobre la tabla `tutores_externos` (nombre, apellidos, CI, teléfono,
// email y cargo o profesión opcional). Es un registro independiente de las
// cuentas de acceso (`users`) y de los docentes (`docentes`).
import { ref, computed, onMounted } from 'vue';
import { tutoresExternosService } from '../services/tutoresexternos';
import { useToastStore } from '@/core/stores/toast';
import { AppShell } from '@/modules/layout';
import AppIcon from '@/ui/AppIcon.vue';
import BackToAdminButton from '@/ui/BackToAdminButton.vue';
import Avatar from '@/ui/Avatar.vue';
import StatCard from '@/ui/StatCard.vue';
import UiModal from '@/ui/UiModal.vue';
import EmptyState from '@/ui/EmptyState.vue';

const toastStore = useToastStore();

const tutoresExternos = ref([]);
const cargando = ref(false);
const buscar = ref('');
const showModal = ref(false);
const editando = ref(false);
const guardando = ref(false);

const form = ref({ id_tutor_externo: null, nombre: '', apellidos: '', ci: '', telefono: '', email: '', cargo: '' });
const formLimpiar = () => {
  form.value = { id_tutor_externo: null, nombre: '', apellidos: '', ci: '', telefono: '', email: '', cargo: '' };
};

onMounted(fetchTutoresExternos);

const tutoresFiltrados = computed(() => {
  const q = buscar.value.toLowerCase().trim();
  if (!q) return tutoresExternos.value;
  return tutoresExternos.value.filter((t) =>
    `${t.nombre} ${t.apellidos}`.toLowerCase().includes(q)
    || `${t.ci}`.includes(q)
    || (t.cargo || '').toLowerCase().includes(q)
  );
});

const conCargo = computed(() => tutoresExternos.value.filter((t) => t.cargo).length);

async function fetchTutoresExternos() {
  cargando.value = true;
  try {
    const { data } = await tutoresExternosService.index({ per_page: 100 });
    tutoresExternos.value = data.data;
  } catch (error) {
    toastStore.error('No se pudieron cargar los tutores externos.');
  } finally {
    cargando.value = false;
  }
}

const abrirCrear = () => {
  editando.value = false;
  formLimpiar();
  showModal.value = true;
};

const abrirEditar = (tutor) => {
  editando.value = true;
  form.value = {
    id_tutor_externo: tutor.id_tutor_externo,
    nombre: tutor.nombre,
    apellidos: tutor.apellidos,
    ci: tutor.ci,
    telefono: tutor.telefono || '',
    email: tutor.email || '',
    cargo: tutor.cargo || '',
  };
  showModal.value = true;
};

async function guardar() {
  guardando.value = true;
  try {
    const payload = {
      nombre: form.value.nombre,
      apellidos: form.value.apellidos,
      ci: form.value.ci,
      telefono: form.value.telefono || null,
      email: form.value.email || null,
      cargo: form.value.cargo || null,
    };
    if (editando.value) {
      await tutoresExternosService.actualizar(form.value.id_tutor_externo, payload);
      toastStore.success(`Tutor externo ${form.value.nombre} ${form.value.apellidos} actualizado.`);
    } else {
      await tutoresExternosService.crear(payload);
      toastStore.success(`Tutor externo ${form.value.nombre} ${form.value.apellidos} registrado.`);
    }
    showModal.value = false;
    await fetchTutoresExternos();
  } catch (error) {
    toastStore.error('Error: ' + (error.response?.data?.message || 'Verifica los datos'));
  } finally {
    guardando.value = false;
  }
}

async function eliminar(tutor) {
  if (!confirm(`¿Eliminar al tutor externo ${tutor.nombre} ${tutor.apellidos}?`)) return;
  try {
    await tutoresExternosService.eliminar(tutor.id_tutor_externo);
    toastStore.success('Tutor externo eliminado del registro.');
    await fetchTutoresExternos();
  } catch (error) {
    toastStore.error('No se pudo eliminar el tutor externo.');
  }
}
</script>
