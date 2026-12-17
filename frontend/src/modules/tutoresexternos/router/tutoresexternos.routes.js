/**
 * Rutas del módulo de tutores externos (Registro Administrativo).
 */
export default [
    {
        path: '/admin/tutores-externos',
        name: 'TutoresExternos',
        component: () => import('@/modules/tutoresexternos/views/TutoresExternosView.vue'),
        meta: { requiresAuth: true, roles: ['admin'] }
    },
];
