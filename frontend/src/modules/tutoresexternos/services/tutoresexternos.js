import http from '@/core/http/client';

/**
 * Servicio de tutores externos (registro administrativo de no docentes).
 * Encapsula el CRUD de la tabla `tutores_externos` y el catálogo compacto
 * para los roles de gestión de Trabajo Dirigido.
 */
export const tutoresExternosService = {
    /** Lista paginada de tutores externos (solo admin). */
    index(params = {}) {
        return http.get('/tutores-externos', { params: { page: 1, per_page: 20, ...params } });
    },
    /** Crea un tutor externo en el registro (solo admin). */
    crear(datos) {
        return http.post('/tutores-externos', datos);
    },
    /** Actualiza un tutor externo (solo admin). */
    actualizar(id, datos) {
        return http.put(`/tutores-externos/${id}`, datos);
    },
    /** Elimina un tutor externo del registro (solo admin). */
    eliminar(id) {
        return http.delete(`/tutores-externos/${id}`);
    },
    /** Catálogo compacto de tutores externos (roles de gestión). */
    catalogo() {
        return http.get('/tutores-externos/catalogo');
    },
};
