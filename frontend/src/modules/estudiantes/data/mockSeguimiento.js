// ============================================================================
// Datos de ejemplo para la vista de seguimiento del estudiante.
//
// Son trámites con la MISMA forma que entrega la API. Se usan solo en la
// vista previa de desarrollo (`/estudiante/seguimiento-demo`), nunca en la
// aplicación real. Cubren las cuatro modalidades y los dos escenarios pedidos:
//
//   1. Trámites EN PROCESO (Tesis, Trabajo Dirigido y Excelencia Académica).
//   2. Un trámite con un paso OBSERVADO (Examen de Grado, examen teórico
//      reprobado y reabrible).
//
// La forma de cada objeto es la que consumen `actualizacionesKardex`,
// `actualizacionesExamen`, `actualizacionesExcelencia`, `mensajesEstado` y
// `resumenSeguimiento`.
// ============================================================================

/** Tesis de Grado en proceso: perfil y tema completados, investigación en curso. */
export const mockTesisEnProceso = {
  id_tramite: 9001,
  estado_actual: 'investigacion_en_desarrollo',
  modalidad: { nombre: 'Tesis de Grado' },
  estudiante: {
    registro_universitario: '2020-12345',
    ci: '9876543',
    user: { nombres: 'María Fernanda', apellidos: 'Quispe Mamani' },
  },
  tutor: { nombres: 'Luis Alberto', apellidos: 'Mendoza Rojas' },
  hitos: {
    solicitud_presentada: '2026-08-10',
    pendiente_concejo_universitario: '2026-08-12',
    perfil_aprobado: '2026-08-20',
    tutor_asignado: '2026-09-01',
    tema_aprobado: '2026-09-15',
    investigacion_en_desarrollo: '2026-09-16',
    limite_presentacion: '2027-03-16',
    modulos: {
      perfil_tesis: {
        titulo: 'Impacto económico del comercio electrónico en las Mipymes de La Paz',
        documentos: {},
        observaciones: '',
      },
      aprobacion_tema: {
        numero_resolucion: 'R-018/2026',
        fecha_resolucion: '2026-09-01',
        tema_investigacion: 'Comercio electrónico y crecimiento de las Mipymes',
        tutor_id: 7,
        nota_suficiencia_tutor_numero: 'NS-004/2026',
        fecha_nota_suficiencia: '2026-09-15',
      },
    },
  },
  estados: [
    { nombre_estado: 'solicitud_presentada', created_at: '2026-08-10T09:30:00' },
    { nombre_estado: 'pendiente_concejo_universitario', created_at: '2026-08-12T11:00:00' },
    { nombre_estado: 'perfil_aprobado', created_at: '2026-08-20T15:10:00' },
    { nombre_estado: 'tutor_asignado', created_at: '2026-09-01T10:00:00' },
    { nombre_estado: 'tema_aprobado', created_at: '2026-09-15T16:45:00' },
    { nombre_estado: 'investigacion_en_desarrollo', created_at: '2026-09-16T08:00:00' },
  ],
};

/** Trabajo Dirigido en proceso: tribunal designado y 2 de 3 notas registradas. */
export const mockTrabajoDirigidoEnProceso = {
  id_tramite: 9003,
  estado_actual: 'tribunal_asignado',
  modalidad: { nombre: 'Trabajo Dirigido' },
  estudiante: {
    registro_universitario: '2018-33445',
    ci: '8123456',
    user: { nombres: 'Jorge Luis', apellidos: 'Fernández Cruz' },
  },
  tutor: { nombres: 'Ramiro', apellidos: 'Chávez Loza' },
  hitos: {
    solicitud_presentada: '2026-07-01',
    pendiente_concejo_universitario: '2026-07-03',
    perfil_aprobado: '2026-07-05',
    tutor_asignado: '2026-07-20',
    tema_aprobado: '2026-08-12',
    tribunal_asignado: '2026-09-20',
    modulos: {
      perfil_proyecto: {
        titulo: 'Mejora de procesos productivos en una empresa textil de El Alto',
        documentos: {},
        observaciones: '',
      },
      aprobacion_tema: {
        numero_resolucion: 'R-021/2026',
        fecha_resolucion: '2026-08-12',
        tema_investigacion: 'Mejora de procesos productivos',
        tutor_id: 9,
        nota_suficiencia_tutor_numero: 'NS-009/2026',
        fecha_nota_suficiencia: '2026-08-12',
      },
      tribunal_revisor: {
        numero_resolucion: 'R-034/2026',
        fecha_resolucion: '2026-09-20',
        tribunal: [
          {
            rol: 'presidente',
            nombre: 'Mario',
            apellidos: 'Vargas Peña',
            nota_suficiencia: { nombre: 'nota-presidente.pdf' },
          },
          {
            rol: 'vocal',
            nombre: 'Silvia',
            apellidos: 'Rojas Cano',
            nota_suficiencia_entregada: true,
          },
          { rol: 'secretario', nombre: 'Iván', apellidos: 'Ticona Lima' },
        ],
      },
    },
  },
  estados: [
    { nombre_estado: 'solicitud_presentada', created_at: '2026-07-01T10:00:00' },
    { nombre_estado: 'perfil_aprobado', created_at: '2026-07-05T14:30:00' },
    { nombre_estado: 'tema_aprobado', created_at: '2026-08-12T16:00:00' },
    { nombre_estado: 'tribunal_asignado', created_at: '2026-09-20T11:15:00' },
  ],
};

/** Excelencia Académica en proceso: informe del tribunal registrado. */
export const mockExcelenciaEnProceso = {
  id_tramite: 9004,
  estado_actual: 'informe_tribunal_registrado',
  modalidad: { nombre: 'Excelencia Académica' },
  estudiante: {
    registro_universitario: '2020-77889',
    ci: '7345612',
    promedio_global: 91.5,
    user: { nombres: 'Ana Belén', apellidos: 'Castro Suárez' },
  },
  hitos: {
    solicitud_presentada: '2026-05-04',
    tribunal_designado: '2026-05-20',
    informe_tribunal_registrado: '2026-06-10',
    modulos: {
      designacion_tribunal: {
        numero_resolucion: 'R-045/2026',
        fecha_resolucion: '2026-05-20',
        tribunal: [
          { rol: 'presidente', nombre: 'Elena', apellidos: 'Mamani Quispe' },
          { rol: 'vocal', nombre: 'Gustavo', apellidos: 'Parra Soliz' },
          { rol: 'secretario', nombre: 'Nadia', apellidos: 'Vega Ríos' },
        ],
      },
      informe_tribunal: {
        resultado_evaluacion: 'correcto',
        fecha_informe: '2026-06-10',
      },
    },
  },
  estados: [
    { nombre_estado: 'solicitud_presentada', created_at: '2026-05-04T09:00:00' },
    { nombre_estado: 'tribunal_designado', created_at: '2026-05-20T12:00:00' },
    { nombre_estado: 'informe_tribunal_registrado', created_at: '2026-06-10T15:20:00' },
  ],
};

/** Examen de Grado observado: reprobó el teórico y puede reabrir el trámite. */
export const mockExamenObservado = {
  id_tramite: 9002,
  estado_actual: 'examen_teorico_reprobado',
  modalidad: { nombre: 'Examen de Grado' },
  estudiante: {
    registro_universitario: '2019-54321',
    ci: '7654321',
    numero_intentos: 1,
    user: { nombres: 'Carlos Andrés', apellidos: 'Rojas Vega' },
  },
  hitos: {
    modulos: {},
    examen_aprobado: null,
  },
  estados: [
    {
      nombre_estado: 'examen_teorico_reprobado',
      created_at: '2026-10-10T12:00:00',
      observaciones: 'Nota del examen teórico por debajo del mínimo de aprobación.',
    },
  ],
  historial_examen: [
    {
      etapa: 'verificacion_intentos',
      resultado: 'verificado',
      created_at: '2026-10-01T09:00:00',
    },
    {
      etapa: 'habilitacion_examen',
      resultado: 'habilitado',
      numero_resolucion: 'R-045/2026',
      fecha_resolucion: '2026-10-03',
      created_at: '2026-10-03T10:30:00',
    },
    {
      etapa: 'sorteo_teorico',
      resultado: 'reprobado',
      tema: 'Política fiscal y crecimiento económico',
      fecha_examen: '2026-10-09',
      nota: 42,
      created_at: '2026-10-10T12:00:00',
    },
  ],
};

/** Casos disponibles en la vista previa (una entrada por modalidad). */
export const casosSeguimiento = [
  {
    id: 'tesis-en-proceso',
    etiqueta: 'Tesis',
    descripcion: 'Perfil y tema completados; investigación en desarrollo.',
    tramite: mockTesisEnProceso,
  },
  {
    id: 'trabajo-dirigido-en-proceso',
    etiqueta: 'Trabajo Dirigido',
    descripcion: 'Tribunal revisor designado; faltan notas de suficiencia.',
    tramite: mockTrabajoDirigidoEnProceso,
  },
  {
    id: 'excelencia-en-proceso',
    etiqueta: 'Excelencia Académica',
    descripcion: 'Informe del tribunal registrado; pendiente la calificación.',
    tramite: mockExcelenciaEnProceso,
  },
  {
    id: 'examen-observado',
    etiqueta: 'Examen de Grado',
    descripcion: 'Examen teórico reprobado; el trámite puede reabrirse.',
    tramite: mockExamenObservado,
  },
];
