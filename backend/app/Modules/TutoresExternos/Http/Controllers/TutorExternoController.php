<?php

namespace App\Modules\TutoresExternos\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\TutoresExternos\Http\Requests\StoreTutorExternoRequest;
use App\Modules\TutoresExternos\Http\Requests\UpdateTutorExternoRequest;
use App\Modules\TutoresExternos\Services\TutorExternoService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Controlador del registro de tutores externos (no docentes).
 *
 * Expone el CRUD administrativo de la tabla `tutores_externos` y el catálogo
 * compacto para los roles de gestión (asignación del tutor externo en Trabajo
 * Dirigido). Toda la lógica se delega en
 * \App\Modules\TutoresExternos\Services\TutorExternoService.
 */
class TutorExternoController extends Controller
{
    public function __construct(private readonly TutorExternoService $tutorExternoService) {}

    /**
     * GET /api/tutores-externos (solo admin) — listado paginado.
     */
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            $this->tutorExternoService->index(
                $request->integer('per_page', 20),
                $request->string('q')?->toString()
            )
        );
    }

    /**
     * GET /api/tutores-externos/catalogo (roles de gestión) — catálogo compacto.
     */
    public function catalogo(): JsonResponse
    {
        return response()->json($this->tutorExternoService->catalogo());
    }

    /**
     * POST /api/tutores-externos (solo admin) — alta de un tutor externo.
     */
    public function store(StoreTutorExternoRequest $request): JsonResponse
    {
        $tutorExterno = $this->tutorExternoService->crear($request->validated());

        return response()->json($tutorExterno, 201);
    }

    /**
     * PUT/PATCH /api/tutores-externos/{id} (solo admin) — actualización.
     */
    public function update(UpdateTutorExternoRequest $request, int $id): JsonResponse
    {
        $tutorExterno = $this->tutorExternoService->actualizar($id, $request->validated());

        return response()->json($tutorExterno);
    }

    /**
     * DELETE /api/tutores-externos/{id} (solo admin) — baja del registro.
     */
    public function destroy(int $id): JsonResponse
    {
        $this->tutorExternoService->eliminar($id);

        return response()->json(['message' => 'Tutor externo eliminado']);
    }
}
