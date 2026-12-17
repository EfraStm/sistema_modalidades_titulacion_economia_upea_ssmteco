/**
 * Fachada pública del módulo de tutores externos (registro administrativo).
 *
 * Contrato del módulo: lo único que otros módulos pueden importar de aquí
 * (`@/modules/tutoresexternos`). Las rutas internas son privadas.
 */
import routes from './router/tutoresexternos.routes';

export { tutoresExternosService } from './services/tutoresexternos';

export default {
    nombre: 'tutoresexternos',
    rutas: routes,
};
