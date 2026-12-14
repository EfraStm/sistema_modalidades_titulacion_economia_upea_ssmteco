/**
 * Rutas del módulo de estudiantes (Portal del Estudiante).
 */
export default [
    {
        path: '/estudiante',
        name: 'EstudianteDashboard',
        component: () => import('@/modules/estudiantes/views/EstudianteDashboard.vue'),
        meta: { requiresAuth: true }
    },
    // Vista previa de la línea de tiempo con datos de ejemplo. Solo se registra
    // en desarrollo: en la compilación de producción la ruta no existe. No pide
    // sesión para poder revisar el diseño sin depender de un trámite real.
    ...(import.meta.env.DEV
        ? [{
            path: '/estudiante/seguimiento-demo',
            name: 'SeguimientoDemo',
            component: () => import('@/modules/estudiantes/views/SeguimientoDemoView.vue'),
        }]
        : []),
];
