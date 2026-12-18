<template>
  <ModuloTarjeta
    numero="2"
    titulo="Aprobación del tema, tutor y nota de suficiencia"
    descripcion="Registre la Resolución del HCC, valide el perfil, apruebe el tema, designe al tutor y registre su nota de suficiencia."
    icono="book"
    :completado="completado && !editando"
    :en-progreso="enProgreso || editando"
    :bloqueado="bloqueado && !editando"
  >
    <div v-if="completado && datos && !editando" class="space-y-4">
      <section class="space-y-3">
        <h5 class="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
          <AppIcon name="book" :size="15" />
          2.1 Aprobación del tema
        </h5>
        <dl class="grid sm:grid-cols-2 gap-2.5">
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
            <dt class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">N.º Resolución HCC</dt>
            <dd class="text-sm font-semibold text-white mt-0.5">{{ datos.numero_resolucion }}</dd>
          </div>
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
            <dt class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Fecha de Resolución</dt>
            <dd class="text-sm font-semibold text-white mt-0.5">{{ fechaLegible(datos.fecha_resolucion) }}</dd>
          </div>
        </dl>
        <div
          v-if="datos.resolucion_tema?.nombre"
          class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <span class="flex items-center gap-2 text-sm text-slate-200 min-w-0">
            <AppIcon name="file-text" :size="15" class="text-orange-300 shrink-0" />
            <span class="truncate">Resolución de aprobación del tema: {{ datos.resolucion_tema.nombre }}</span>
          </span>
          <a
            v-if="datos.resolucion_tema.ruta"
            :href="assetUrl(datos.resolucion_tema.ruta)"
            target="_blank"
            rel="noopener"
            class="btn-ghost px-3 py-1.5 text-xs shrink-0"
          >
            <AppIcon name="link" :size="14" />
            Ver
          </a>
        </div>
        <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
          <dt class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Tema de Investigación</dt>
          <dd class="text-sm font-semibold text-white mt-0.5">{{ datos.tema_investigacion }}</dd>
        </div>
      </section>

      <section class="space-y-3 pt-4 border-t border-white/10">
        <h5 class="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
          <AppIcon name="user-check" :size="15" />
          2.2 Designación del tutor
        </h5>
        <div class="rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2.5 flex items-center gap-2">
          <AppIcon name="user-check" :size="16" class="text-emerald-400" />
          <span class="text-sm font-semibold text-emerald-200">{{ nombreTutor }}</span>
        </div>
        <div
          v-if="esTrabajoDirigido"
          class="rounded-xl bg-sky-500/10 border border-sky-500/30 px-3.5 py-2.5 flex items-center gap-2"
        >
          <AppIcon name="user-plus" :size="16" class="text-sky-300 shrink-0" />
          <div class="min-w-0">
            <p class="text-[11px] uppercase tracking-wider text-sky-300/80 font-semibold">Tutor externo (no docente)</p>
            <p class="text-sm font-semibold text-sky-100 truncate">
              {{ nombreTutorExterno }}
              <span v-if="cargoTutorExterno" class="font-normal text-sky-200/80"> · {{ cargoTutorExterno }}</span>
            </p>
          </div>
        </div>
        <dl
          v-if="datos.numero_resolucion_tutor || datos.fecha_resolucion_tutor"
          class="grid sm:grid-cols-2 gap-2.5"
        >
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
            <dt class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">N.º Resolución HCC</dt>
            <dd class="text-sm font-semibold text-white mt-0.5">{{ datos.numero_resolucion_tutor || '—' }}</dd>
          </div>
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
            <dt class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Fecha de Resolución</dt>
            <dd class="text-sm font-semibold text-white mt-0.5">{{ fechaLegible(datos.fecha_resolucion_tutor) || '—' }}</dd>
          </div>
        </dl>
        <div
          v-if="datos.resolucion_tutor?.nombre"
          class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <span class="flex items-center gap-2 text-sm text-slate-200 min-w-0">
            <AppIcon name="file-text" :size="15" class="text-orange-300 shrink-0" />
            <span class="truncate">{{ datos.resolucion_tutor.nombre }}</span>
          </span>
          <a
            v-if="datos.resolucion_tutor.ruta"
            :href="assetUrl(datos.resolucion_tutor.ruta)"
            target="_blank"
            rel="noopener"
            class="btn-ghost px-3 py-1.5 text-xs shrink-0"
          >
            <AppIcon name="link" :size="14" />
            Ver
          </a>
        </div>
      </section>

      <section
        v-if="tieneNotaSuficiencia"
        class="space-y-3 pt-4 border-t border-white/10"
      >
        <h5 class="text-xs font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
          <AppIcon name="award" :size="15" />
          2.3 Nota de suficiencia del tutor
        </h5>
        <dl v-if="datos.fecha_nota_suficiencia" class="grid sm:grid-cols-2 gap-2.5">
          <div class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
            <dt class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Fecha de la Nota</dt>
            <dd class="text-sm font-semibold text-white mt-0.5">{{ fechaLegible(datos.fecha_nota_suficiencia) || '—' }}</dd>
          </div>
        </dl>
        <div
          v-if="datos.nota_suficiencia_tutor?.nombre"
          class="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
        >
          <span class="flex items-center gap-2 text-sm text-slate-200 min-w-0">
            <AppIcon name="file-text" :size="15" class="text-orange-300 shrink-0" />
            <span class="truncate">{{ datos.nota_suficiencia_tutor.nombre }}</span>
          </span>
          <a
            v-if="datos.nota_suficiencia_tutor.ruta"
            :href="assetUrl(datos.nota_suficiencia_tutor.ruta)"
            target="_blank"
            rel="noopener"
            class="btn-ghost px-3 py-1.5 text-xs shrink-0"
          >
            <AppIcon name="link" :size="14" />
            Ver
          </a>
        </div>
      </section>
    </div>

    <div v-else-if="bloqueado && !editando">
      <div class="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm text-slate-400">
        <AppIcon name="shield" :size="15" />
        Complete el paso anterior para registrar la aprobación del tema.
      </div>
    </div>

    <form v-else @submit.prevent class="grid sm:grid-cols-2 gap-4">
      <p v-if="editando" class="sm:col-span-2 text-xs font-semibold text-orange-300 flex items-center gap-1.5">
        <AppIcon name="pencil" :size="14" />
        Editando información y documentos ya registrados.
      </p>

      <div
        v-if="documentosGuardados.length"
        class="sm:col-span-2 rounded-xl bg-white/5 border border-white/10 p-3.5 space-y-2"
      >
        <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Documentos guardados</p>
        <div
          v-for="documento in documentosGuardados"
          :key="documento.clave"
          class="flex items-center justify-between gap-3 text-sm"
        >
          <span class="flex items-center gap-2 text-slate-200 min-w-0">
            <AppIcon name="file-text" :size="15" class="text-orange-300 shrink-0" />
            <span class="truncate">{{ documento.etiqueta }}: {{ documento.archivo.nombre }}</span>
          </span>
          <a
            v-if="documento.archivo.ruta"
            :href="assetUrl(documento.archivo.ruta)"
            target="_blank"
            rel="noopener"
            class="btn-ghost px-3 py-1.5 text-xs shrink-0"
          >
            <AppIcon name="link" :size="14" />
            Ver
          </a>
        </div>
      </div>

      <div class="sm:col-span-2 flex items-center gap-2 text-orange-300">
        <AppIcon name="book" :size="16" />
        <h5 class="text-sm font-bold uppercase text-white">2.1 Aprobación del tema</h5>
      </div>

      <div v-if="debeAprobarPerfil" class="sm:col-span-2 rounded-xl bg-orange-500/10 border border-orange-500/30 p-4">
        <p class="text-sm font-semibold text-orange-200 flex items-center gap-2">
          <AppIcon name="check-circle" :size="16" />
          Validación de aprobación del perfil en base a la Resolución del HCC
        </p>
        <p class="mt-1 text-xs text-orange-100/90">
          Con la Resolución ingresada, verifique el título y la documentación del perfil antes de guardar.
        </p>

        <div v-if="form.titulo_perfil" class="mt-3 rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5">
          <p class="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">Título de perfil presentado</p>
          <p class="mt-0.5 text-sm font-semibold text-white">{{ form.titulo_perfil }}</p>
        </div>

        <label class="mt-3 flex items-start gap-3 cursor-pointer select-none text-sm text-slate-200">
          <input v-model="form.perfil_aprobado" type="checkbox" class="mt-0.5 w-4 h-4 rounded border-slate-500 bg-transparent text-orange-500 focus:ring-orange-400 focus:ring-offset-0" />
          <span>Confirmo que el perfil de tesis queda <strong class="text-white">aprobado</strong> según la Resolución del HCC.</span>
        </label>
      </div>

      <div>
        <label class="label" for="tema-resolucion">Número de Resolución del HCC</label>
        <input
          id="tema-resolucion"
          v-model="form.numero_resolucion"
          type="text"
          class="input"
          placeholder="Ej: 250/2026"
          @input="normalizarNumeroResolucion"
          @blur="normalizarNumeroResolucion"
        />
      </div>
      <div>
        <label class="label" for="tema-fecha">Fecha de Resolución</label>
        <input id="tema-fecha" v-model="form.fecha_resolucion" type="date" class="input" :max="hoyISO" />
      </div>

      <div class="sm:col-span-2">
        <label class="label" for="tema-resolucion-tema">
          Resolución de aprobación del tema (HCC)
          <span class="text-slate-500 font-normal normal-case">(PDF)</span>
        </label>
        <label
          :class="[
            'flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 border-dashed cursor-pointer transition',
            archivoResolucionTema ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/10 bg-white/5 hover:border-orange-500/40',
          ]"
        >
          <span class="flex items-center gap-2 text-sm min-w-0" :class="archivoResolucionTema ? 'text-orange-200' : 'text-slate-400'">
            <AppIcon
              :name="archivoResolucionTema ? 'check-circle' : 'file-text'"
              :size="18"
              :class="archivoResolucionTema ? 'text-emerald-400 shrink-0' : 'shrink-0'"
            />
            <span class="truncate">{{ archivoResolucionTema?.name || (!eliminados.resolucion_tema && datos?.resolucion_tema?.nombre) || 'Seleccione el PDF de la Resolución de aprobación del tema...' }}</span>
          </span>
          <input
            id="tema-resolucion-tema"
            type="file"
            accept=".pdf,application/pdf"
            class="hidden"
            @change="handleResolucionTema"
          />
          <button
            v-if="archivoResolucionTema || (!eliminados.resolucion_tema && datos?.resolucion_tema?.nombre)"
            type="button"
            class="shrink-0 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition"
            title="Quitar PDF"
            aria-label="Quitar PDF"
            @click.prevent.stop="quitarPdf('resolucion_tema')"
          >
            <AppIcon name="x" :size="14" />
            Quitar
          </button>
          <span
            v-else
            class="btn-ghost px-3 py-1.5 text-xs pointer-events-none"
          >
            <AppIcon name="plus" :size="14" />
            Adjuntar
          </span>
        </label>
        <p class="mt-1.5 text-xs text-slate-500">
          Adjunte la Resolución del HCC que aprueba el tema y, en este paso, valida la aprobación del perfil.
        </p>
      </div>

      <div class="sm:col-span-2">
        <label class="label" for="tema-investigacion">Tema de Investigación</label>
        <textarea
          id="tema-investigacion"
          v-model="form.tema_investigacion"
          rows="3"
          class="input resize-none"
          placeholder="Tema de investigación aprobado por el Consejo..."
        ></textarea>
      </div>

      <div class="sm:col-span-2 flex items-center gap-2 pt-2 border-t border-white/10 text-orange-300">
        <AppIcon name="user-check" :size="16" />
        <h5 class="text-sm font-bold uppercase text-white">2.2 Designación del tutor</h5>
      </div>

      <div>
        <label class="label" for="tutor-resolucion">Número de Resolución del HCC</label>
        <input
          id="tutor-resolucion"
          v-model="form.numero_resolucion_tutor"
          type="text"
          class="input"
          placeholder="Ej: 250/2026"
          @input="normalizarNumeroResolucionTutor"
          @blur="normalizarNumeroResolucionTutor"
        />
      </div>
      <div>
        <label class="label" for="tutor-fecha">Fecha de Resolución</label>
        <input id="tutor-fecha" v-model="form.fecha_resolucion_tutor" type="date" class="input" :max="hoyISO" />
      </div>

      <div class="sm:col-span-2">
        <label class="label" for="tema-resolucion-tutor">
          Resolución de designación como tutor
          <span class="text-slate-500 font-normal normal-case">(PDF)</span>
        </label>
        <label
          :class="[
            'flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 border-dashed cursor-pointer transition',
            archivoResolucion ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/10 bg-white/5 hover:border-orange-500/40',
          ]"
        >
          <span class="flex items-center gap-2 text-sm min-w-0" :class="archivoResolucion ? 'text-orange-200' : 'text-slate-400'">
            <AppIcon
              :name="archivoResolucion ? 'check-circle' : 'file-text'"
              :size="18"
              :class="archivoResolucion ? 'text-emerald-400 shrink-0' : 'shrink-0'"
            />
            <span class="truncate">{{ archivoResolucion?.name || (!eliminados.resolucion_tutor && datos?.resolucion_tutor?.nombre) || 'Seleccione el PDF de la resolución...' }}</span>
          </span>
          <input
            id="tema-resolucion-tutor"
            type="file"
            accept=".pdf,application/pdf"
            class="hidden"
            @change="handleResolucion"
          />
          <button
            v-if="archivoResolucion || (!eliminados.resolucion_tutor && datos?.resolucion_tutor?.nombre)"
            type="button"
            class="shrink-0 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition"
            title="Quitar PDF"
            aria-label="Quitar PDF"
            @click.prevent.stop="quitarPdf('resolucion_tutor')"
          >
            <AppIcon name="x" :size="14" />
            Quitar
          </button>
          <span
            v-else
            class="btn-ghost px-3 py-1.5 text-xs pointer-events-none"
          >
            <AppIcon name="plus" :size="14" />
            Adjuntar
          </span>
        </label>
        <p class="mt-1.5 text-xs text-slate-500">
          PDF de la Resolución que designa al docente como tutor.
        </p>
      </div>

      <div class="sm:col-span-2">
        <label class="label">Asignación de Tutor</label>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <AppIcon name="search" :size="16" />
          </span>
          <input
            v-model="busqueda"
            type="text"
            class="input pl-10"
            placeholder="Buscar docente por nombre..."
            @focus="abrirLista"
            @blur="cerrarLista"
          />
          <ul
            v-if="abierta"
            class="absolute z-20 mt-1 w-full rounded-xl border border-white/10 bg-slate-800 max-h-56 overflow-auto shadow-xl"
          >
            <li v-if="!docentesFiltrados.length" class="px-4 py-3 text-sm text-slate-400">
              Sin coincidencias.
            </li>
            <li
              v-for="doc in docentesFiltrados"
              :key="doc.id_docente"
              class="px-4 py-2.5 text-sm text-slate-200 cursor-pointer hover:bg-orange-500/10 hover:text-orange-200 flex items-center gap-2"
              @mousedown.prevent
              @click="seleccionar(doc)"
            >
              <AppIcon name="user" :size="14" class="text-slate-500" />
              {{ doc.nombres }} {{ doc.apellidos }}
            </li>
          </ul>
        </div>
        <p v-if="tutorElegido" class="mt-2 text-sm font-semibold text-emerald-300 flex items-center gap-1.5">
          <AppIcon name="user-check" :size="15" />
          Tutor: {{ tutorElegido.nombres }} {{ tutorElegido.apellidos }}
        </p>
      </div>

      <div v-if="esTrabajoDirigido" class="sm:col-span-2">
        <label class="label">Asignación de Tutor Externo (no docente)</label>
        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
            <AppIcon name="search" :size="16" />
          </span>
          <input
            v-model="busquedaExterna"
            type="text"
            class="input pl-10"
            placeholder="Buscar tutor externo por nombre, CI o cargo..."
            @focus="abrirListaExterna"
            @blur="cerrarListaExterna"
          />
          <ul
            v-if="abiertaExterna"
            class="absolute z-20 mt-1 w-full rounded-xl border border-white/10 bg-slate-800 max-h-56 overflow-auto shadow-xl"
          >
            <li v-if="!tutoresExternosFiltrados.length" class="px-4 py-3 text-sm text-slate-400">
              Sin coincidencias. El administrador debe registrar tutores externos.
            </li>
            <li
              v-for="tutor in tutoresExternosFiltrados"
              :key="tutor.id_tutor_externo"
              class="px-4 py-2.5 text-sm text-slate-200 cursor-pointer hover:bg-orange-500/10 hover:text-orange-200 flex items-center gap-2"
              @mousedown.prevent
              @click="seleccionarTutorExterno(tutor)"
            >
              <AppIcon name="user" :size="14" class="text-slate-500 shrink-0" />
              <span class="truncate">{{ tutor.nombres || tutor.nombre }} {{ tutor.apellidos }}</span>
              <span v-if="tutor.cargo" class="ml-auto text-xs text-slate-400 truncate">{{ tutor.cargo }}</span>
            </li>
          </ul>
        </div>
        <p v-if="tutorExternoSeleccionado" class="mt-2 text-sm font-semibold text-sky-300 flex items-center gap-1.5">
          <AppIcon name="user-check" :size="15" />
          Tutor externo: {{ tutorExternoSeleccionado.nombres || tutorExternoSeleccionado.nombre }} {{ tutorExternoSeleccionado.apellidos }}
          <span v-if="tutorExternoSeleccionado.cargo" class="font-normal text-sky-200/80">· {{ tutorExternoSeleccionado.cargo }}</span>
        </p>
        <p class="mt-1.5 text-xs text-slate-500">
          Obligatorio para la modalidad de Trabajo Dirigido. El tutor externo no puede ser un docente de la carrera.
        </p>
      </div>

      <div class="sm:col-span-2 flex justify-end pt-1">
        <button type="button" class="btn-primary text-sm px-4 py-2.5" :disabled="cargando" @click="guardar('designacion')">
          <AppIcon v-if="cargando" name="loader" :size="16" class="animate-spin" />
          <AppIcon v-else name="check" :size="16" />
          <span>Guardar cambios de la designación</span>
        </button>
      </div>

      <div class="sm:col-span-2 flex items-center gap-2 pt-3 border-t border-white/10 text-orange-300">
        <AppIcon name="award" :size="16" />
        <h5 class="text-sm font-bold uppercase text-white">2.3 Nota de suficiencia del tutor</h5>
      </div>

      <div class="sm:col-span-2">
        <label class="label" for="tutor-nota-suficiencia-fecha">Fecha de la Nota</label>
        <input
          id="tutor-nota-suficiencia-fecha"
          v-model="form.fecha_nota_suficiencia"
          type="date"
          class="input"
          :max="hoyISO"
        />
      </div>

      <div class="sm:col-span-2">
        <label
          :class="[
            'flex items-center justify-between gap-3 px-4 py-3 rounded-xl border-2 border-dashed cursor-pointer transition',
            archivoNotaSuficiencia ? 'border-orange-500/50 bg-orange-500/10' : 'border-white/10 bg-white/5 hover:border-orange-500/40',
          ]"
        >
          <span class="flex items-center gap-2 text-sm min-w-0" :class="archivoNotaSuficiencia ? 'text-orange-200' : 'text-slate-400'">
            <AppIcon
              :name="archivoNotaSuficiencia ? 'check-circle' : 'file-text'"
              :size="18"
              :class="archivoNotaSuficiencia ? 'text-emerald-400 shrink-0' : 'shrink-0'"
            />
            <span class="truncate">{{ archivoNotaSuficiencia?.name || (!eliminados.nota_suficiencia_tutor && datos?.nota_suficiencia_tutor?.nombre) || 'Seleccione el PDF de la nota de suficiencia...' }}</span>
          </span>
          <input
            id="tutor-nota-suficiencia-pdf"
            type="file"
            accept=".pdf,application/pdf"
            class="hidden"
            @change="handleNotaSuficiencia"
          />
          <button
            v-if="archivoNotaSuficiencia || (!eliminados.nota_suficiencia_tutor && datos?.nota_suficiencia_tutor?.nombre)"
            type="button"
            class="shrink-0 inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-300 bg-red-500/10 border border-red-500/30 hover:bg-red-500/20 transition"
            title="Quitar PDF"
            aria-label="Quitar PDF"
            @click.prevent.stop="quitarPdf('nota_suficiencia_tutor')"
          >
            <AppIcon name="x" :size="14" />
            Quitar
          </button>
          <span
            v-else
            class="btn-ghost px-3 py-1.5 text-xs pointer-events-none"
          >
            <AppIcon name="plus" :size="14" />
            Adjuntar
          </span>
        </label>
        <p class="mt-1.5 text-xs text-slate-500">
          Adjunte la Nota de Suficiencia emitida por el tutor.
        </p>
      </div>

      <div class="sm:col-span-2 flex justify-end pt-1">
        <button type="button" class="btn-primary text-sm px-4 py-2.5" :disabled="cargando" @click="guardar('suficiencia')">
          <AppIcon v-if="cargando" name="loader" :size="16" class="animate-spin" />
          <AppIcon v-else name="check" :size="16" />
          Guardar y actualizar
        </button>
      </div>

      <ul v-if="errores.length" class="sm:col-span-2 space-y-1">
        <li v-for="(e, i) in errores" :key="i" class="flex items-start gap-2 text-sm text-red-400">
          <AppIcon name="alert-triangle" :size="15" class="shrink-0 mt-0.5" />
          {{ e }}
        </li>
      </ul>

    </form>
  </ModuloTarjeta>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue';
import { validarModulo } from '@/modules/tramites/utils/flujoTitulacion';
import { fechaLegible, prefijarNumeroResolucion } from '@/modules/kardex/utils/formato';
import { assetUrl } from '@/core/http/storage';
import AppIcon from '@/ui/AppIcon.vue';
import ModuloTarjeta from './ModuloTarjeta.vue';

const props = defineProps({
  completado: { type: Boolean, default: false },
  enProgreso: { type: Boolean, default: false },
  bloqueado: { type: Boolean, default: false },
  editando: { type: Boolean, default: false },
  datos: { type: Object, default: null },
  docentes: { type: Array, default: () => [] },
  tutoresExternos: { type: Array, default: () => [] },
  cargando: { type: Boolean, default: false },
  tituloPerfil: { type: String, default: '' },
  tramite: { type: Object, default: null },
});

const emit = defineEmits(['guardar']);

const form = reactive({
  numero_resolucion: props.datos?.numero_resolucion || '',
  fecha_resolucion: props.datos?.fecha_resolucion || '',
  numero_resolucion_tutor: props.datos?.numero_resolucion_tutor || '',
  fecha_resolucion_tutor: props.datos?.fecha_resolucion_tutor || '',
  fecha_nota_suficiencia: props.datos?.fecha_nota_suficiencia || '',
  tema_investigacion: props.datos?.tema_investigacion || '',
  tutor_id: props.datos?.tutor_id || '',
  tutor_externo_id: props.datos?.tutor_externo_id || '',
  perfil_aprobado: Boolean(props.datos?.perfil_aprobado),
  titulo_perfil: '',
});

// Firma de los datos del servidor ya aplicados al formulario. La vista se
// auto-refresca y reemplaza `datos`; comparar la firma evita borrar los
// cambios que KARDEX está escribiendo (tema, resoluciones, tutor...).
const datosServidorAplicados = ref(null);
const firmaDatosServidor = computed(() => JSON.stringify({
  numero_resolucion: props.datos?.numero_resolucion || '',
  fecha_resolucion: props.datos?.fecha_resolucion || '',
  numero_resolucion_tutor: props.datos?.numero_resolucion_tutor || '',
  fecha_resolucion_tutor: props.datos?.fecha_resolucion_tutor || '',
  fecha_nota_suficiencia: props.datos?.fecha_nota_suficiencia || '',
  tema_investigacion: props.datos?.tema_investigacion || '',
  tutor_id: props.datos?.tutor_id || '',
  tutor_externo_id: props.datos?.tutor_externo_id || '',
  perfil_aprobado: Boolean(props.datos?.perfil_aprobado),
}));

function normalizarNumeroResolucion() {
  form.numero_resolucion = prefijarNumeroResolucion(form.numero_resolucion);
}

function normalizarNumeroResolucionTutor() {
  form.numero_resolucion_tutor = prefijarNumeroResolucion(form.numero_resolucion_tutor);
}

const busqueda = ref('');
const abierta = ref(false);
const busquedaExterna = ref('');
const abiertaExterna = ref(false);
const errores = ref([]);
const archivoResolucion = ref(null);
const archivoResolucionTema = ref(null);
const archivoNotaSuficiencia = ref(null);
const eliminados = reactive({
  resolucion_tema: false,
  resolucion_tutor: false,
  nota_suficiencia_tutor: false,
});

// Quita el PDF recién elegido o, si ya estaba guardado, lo marca para
// eliminarlo al guardar el módulo.
function quitarPdf(campo) {
  if (campo === 'resolucion_tema') {
    if (archivoResolucionTema.value) {
      archivoResolucionTema.value = null;
      return;
    }
  } else if (campo === 'resolucion_tutor') {
    if (archivoResolucion.value) {
      archivoResolucion.value = null;
      return;
    }
  } else if (campo === 'nota_suficiencia_tutor' && archivoNotaSuficiencia.value) {
    archivoNotaSuficiencia.value = null;
    return;
  }
  eliminados[campo] = true;
}

// Al entrar o salir del modo de corrección se limpian los archivos elegidos
// localmente para que el formulario vuelva a mostrar los PDFs guardados y
// permita adjuntar otro sin arrastrar selecciones previas.
watch(() => props.editando, () => {
  archivoResolucion.value = null;
  archivoResolucionTema.value = null;
  archivoNotaSuficiencia.value = null;
  eliminados.resolucion_tema = false;
  eliminados.resolucion_tutor = false;
  eliminados.nota_suficiencia_tutor = false;
});

const hoyISO = computed(() => new Date().toISOString().slice(0, 10));
const tieneNotaSuficiencia = computed(() => (
  Boolean(props.datos?.fecha_nota_suficiencia)
  || Boolean(props.datos?.nota_suficiencia_tutor?.nombre)
));
const tutorElegido = computed(() => props.docentes.find((d) => d.id_docente === Number(form.tutor_id)));
const esTrabajoDirigido = computed(() => props.tramite?.modalidad?.nombre === 'Trabajo Dirigido');
const tutorExternoSeleccionado = computed(() => props.tutoresExternos.find(
  (t) => t.id_tutor_externo === Number(form.tutor_externo_id),
));
const tutorExternoRegistrado = computed(() => {
  const id = Number(props.datos?.tutor_externo_id || props.tramite?.tutor_externo?.id_tutor_externo || 0);
  if (!id) return null;
  return props.tutoresExternos.find((t) => t.id_tutor_externo === id)
    || (Number(props.tramite?.tutor_externo?.id_tutor_externo) === id ? props.tramite.tutor_externo : null)
    || { id_tutor_externo: id, nombre: `Tutor externo #${id}`, apellidos: '', cargo: '' };
});
const debeAprobarPerfil = computed(
  () => props.tramite?.estado_actual === 'pendiente_concejo_universitario' && !props.completado,
);

const docentesFiltrados = computed(() => {
  const q = busqueda.value.trim().toLowerCase();
  if (!q) return props.docentes;
  return props.docentes.filter((d) => `${d.nombres} ${d.apellidos}`.toLowerCase().includes(q));
});

const tutoresExternosFiltrados = computed(() => {
  const q = busquedaExterna.value.trim().toLowerCase();
  if (!q) return props.tutoresExternos;
  return props.tutoresExternos.filter((t) => (
    `${t.nombres || t.nombre || ''} ${t.apellidos} ${t.ci || ''} ${t.cargo || ''}`
      .toLowerCase()
      .includes(q)
  ));
});

const nombreTutor = computed(() => {
  if (!props.datos?.tutor_id) return 'No registrado';
  const doc = props.docentes.find((d) => d.id_docente === Number(props.datos.tutor_id));
  return doc ? `${doc.nombres} ${doc.apellidos}` : `Docente #${props.datos.tutor_id}`;
});

const nombreTutorExterno = computed(() => {
  const tutor = tutorExternoRegistrado.value;
  if (!tutor) return 'No registrado';
  return `${tutor.nombres || tutor.nombre || ''} ${tutor.apellidos || ''}`.trim();
});

const cargoTutorExterno = computed(() => tutorExternoRegistrado.value?.cargo || '');

const documentosGuardados = computed(() => [
  {
    clave: 'resolucion_tema',
    etiqueta: 'Resolución de aprobación del tema',
    archivo: props.datos?.resolucion_tema,
  },
  {
    clave: 'resolucion_tutor',
    etiqueta: 'Resolución de designación del tutor',
    archivo: props.datos?.resolucion_tutor,
  },
  {
    clave: 'nota_suficiencia_tutor',
    etiqueta: 'Nota de suficiencia del tutor',
    archivo: props.datos?.nota_suficiencia_tutor,
  },
].filter((documento) => documento.archivo?.nombre));

function abrirLista() {
  if (tutorElegido.value) busqueda.value = '';
  abierta.value = true;
}

function cerrarLista() {
  abierta.value = false;
}

function seleccionar(doc) {
  form.tutor_id = doc.id_docente;
  busqueda.value = `${doc.nombres} ${doc.apellidos}`;
  abierta.value = false;
}

function abrirListaExterna() {
  if (tutorExternoSeleccionado.value) busquedaExterna.value = '';
  abiertaExterna.value = true;
}

function cerrarListaExterna() {
  abiertaExterna.value = false;
}

function seleccionarTutorExterno(tutor) {
  form.tutor_externo_id = tutor.id_tutor_externo;
  const nombre = `${tutor.nombres || tutor.nombre || ''} ${tutor.apellidos || ''}`.trim();
  busquedaExterna.value = tutor.cargo ? `${nombre} · ${tutor.cargo}` : nombre;
  abiertaExterna.value = false;
}

function handleResolucion(event) {
  const file = event.target.files[0] || null;
  if (file && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    errores.value = ['La Resolución de designación como tutor debe ser un archivo PDF.'];
    archivoResolucion.value = null;
    event.target.value = '';
    return;
  }
  archivoResolucion.value = file;
  eliminados.resolucion_tutor = false;
  event.target.value = '';
  errores.value = [];
}

function handleResolucionTema(event) {
  const file = event.target.files[0] || null;
  if (file && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    errores.value = ['La Resolución de aprobación del tema debe ser un archivo PDF.'];
    archivoResolucionTema.value = null;
    event.target.value = '';
    return;
  }
  archivoResolucionTema.value = file;
  eliminados.resolucion_tema = false;
  event.target.value = '';
  errores.value = [];
}

function handleNotaSuficiencia(event) {
  const file = event.target.files[0] || null;
  if (file && file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
    errores.value = ['La Nota de Suficiencia del tutor debe ser un archivo PDF.'];
    archivoNotaSuficiencia.value = null;
    event.target.value = '';
    return;
  }
  archivoNotaSuficiencia.value = file;
  eliminados.nota_suficiencia_tutor = false;
  event.target.value = '';
  errores.value = [];
}

function obtenerDatos() {
  const datos = {
    numero_resolucion: prefijarNumeroResolucion(form.numero_resolucion),
    fecha_resolucion: form.fecha_resolucion,
    numero_resolucion_tutor: prefijarNumeroResolucion(form.numero_resolucion_tutor),
    fecha_resolucion_tutor: form.fecha_resolucion_tutor,
    fecha_nota_suficiencia: form.fecha_nota_suficiencia,
    tema_investigacion: form.tema_investigacion.trim(),
    tutor_id: form.tutor_id,
  };
  if (esTrabajoDirigido.value) {
    datos.tutor_externo_id = form.tutor_externo_id;
  }
  if (debeAprobarPerfil.value) {
    datos.requiere_aprobacion_perfil = true;
    datos.perfil_aprobado = Boolean(form.perfil_aprobado);
    datos.titulo_perfil = String(form.titulo_perfil || props.tituloPerfil || '').trim();
  }
  return datos;
}

function guardar(etapa = 'designacion') {
  const datos = obtenerDatos();
  datos.paso = etapa === 'suficiencia' ? 3 : 2;
  if (debeAprobarPerfil.value && !datos.perfil_aprobado) {
    errores.value = ['Debe confirmar la aprobación del perfil según la Resolución del HCC.'];
    return;
  }
  if (debeAprobarPerfil.value && !String(datos.titulo_perfil || '').trim()) {
    errores.value = ['No se encontró el título del perfil a aprobar.'];
    return;
  }
  const porEliminar = Object.entries(eliminados)
    .filter(([, valor]) => valor)
    .map(([campo]) => campo);
  if (porEliminar.length) {
    datos.eliminar_adjuntos = porEliminar;
  }
  const res = validarModulo('aprobacion_tema', datos, props.tramite?.modalidad?.nombre);
  if (!res.ok) {
    errores.value = res.errores;
    return;
  }
  errores.value = [];
  const archivos = {};
  if (archivoResolucionTema.value) archivos.resolucion_tema = archivoResolucionTema.value;
  if (archivoResolucion.value) archivos.resolucion_tutor = archivoResolucion.value;
  if (datos.paso === 3 && archivoNotaSuficiencia.value) {
    archivos.nota_suficiencia_tutor = archivoNotaSuficiencia.value;
  }
  emit('guardar', datos, archivos);
}

// Último título del perfil aplicado al formulario. Permite reflejar una
// corrección de KARDEX en el tema cuando este aún reproduce el título anterior.
const ultimoTituloPerfil = ref('');

watch(
  () => props.tituloPerfil,
  (titulo) => {
    const limpio = String(titulo || '').trim();
    const anterior = ultimoTituloPerfil.value;
    form.titulo_perfil = limpio;

    const tema = form.tema_investigacion.trim();
    if (limpio && (!tema || tema === anterior)) {
      form.tema_investigacion = limpio;
    }
    ultimoTituloPerfil.value = limpio;
  },
  { immediate: true },
);

// Al consultar otro trámite se vuelve a hidratar desde el servidor para no
// arrastrar los valores del postulante anterior.
watch(
  () => props.tramite?.id_tramite,
  () => {
    datosServidorAplicados.value = null;
  },
);

watch(
  [() => props.editando, firmaDatosServidor, () => props.tramite?.estado_actual],
  () => {
    if (props.datos) {
      const firma = firmaDatosServidor.value;
      if (firma === datosServidorAplicados.value) return;
      datosServidorAplicados.value = firma;

      form.numero_resolucion = props.datos.numero_resolucion || '';
      form.fecha_resolucion = props.datos.fecha_resolucion || '';
      form.numero_resolucion_tutor = props.datos.numero_resolucion_tutor || '';
      form.fecha_resolucion_tutor = props.datos.fecha_resolucion_tutor || '';
      form.fecha_nota_suficiencia = props.datos.fecha_nota_suficiencia || '';
      form.tema_investigacion = props.datos.tema_investigacion
        || String(props.tituloPerfil || '').trim()
        || '';
      form.tutor_id = props.datos.tutor_id || '';
      form.tutor_externo_id = props.datos.tutor_externo_id || '';
      form.perfil_aprobado = Boolean(props.datos.perfil_aprobado);
    } else if (debeAprobarPerfil.value) {
      form.perfil_aprobado = false;
    }
  },
  { immediate: true },
);
</script>