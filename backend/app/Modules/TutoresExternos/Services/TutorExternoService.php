<?php

namespace App\Modules\TutoresExternos\Services;

use App\Models\TutorExterno;
use App\Support\BasePaginadoService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

/**
 * Casos de uso del registro de tutores externos (no docentes).
 *
 * Centraliza el CRUD de la tabla `tutores_externos` (nombre, apellidos, CI,
 * teléfono, email y cargo o profesión opcional) y el catálogo compacto para los
 * roles de gestión (asignación del tutor externo en Trabajo Dirigido). La
 * autorización por rol se resuelve en las rutas vía el middleware `role`.
 */
class TutorExternoService extends BasePaginadoService
{
    /** Columnas estrictas expuestas en el listado administrativo. */
    private const COLUMNAS = [
        'id_tutor_externo', 'ci', 'nombre', 'apellidos', 'telefono', 'email',
        'cargo', 'created_at', 'updated_at',
    ];

    /**
     * Lista paginada de tutores externos (solo admin), con búsqueda opcional
     * por nombre, apellido, CI o cargo.
     *
     * @return array{data: array, meta: array<string, int|bool>}
     */
    public function index(?int $perPage = 20, ?string $q = null): array
    {
        $query = TutorExterno::query()
            ->select(self::COLUMNAS)
            ->orderBy('nombre');

        if ($q !== null && trim($q) !== '') {
            $like = '%'.trim($q).'%';
            $query->where(function (Builder $busqueda) use ($like) {
                $busqueda
                    ->where('nombre', 'like', $like)
                    ->orWhere('apellidos', 'like', $like)
                    ->orWhere('ci', 'like', $like)
                    ->orWhere('cargo', 'like', $like);
            });
        }

        return $this->paginar($query, $this->porPagina($perPage));
    }

    /**
     * Catálogo compacto de tutores externos ordenados por nombre.
     * Catálogo pequeño: solo columnas usadas por los selectores.
     */
    public function catalogo(): Collection
    {
        return TutorExterno::query()
            ->select(['id_tutor_externo', 'ci', 'nombre', 'apellidos', 'email', 'cargo'])
            ->orderBy('nombre')
            ->get();
    }

    /**
     * Registra un nuevo tutor externo.
     */
    public function crear(array $datos): TutorExterno
    {
        return TutorExterno::create($datos);
    }

    /**
     * Actualiza un tutor externo existente.
     */
    public function actualizar(int $id, array $datos): TutorExterno
    {
        $tutorExterno = TutorExterno::findOrFail($id);
        $tutorExterno->update($datos);

        return $tutorExterno->fresh();
    }

    /**
     * Elimina un tutor externo del registro.
     */
    public function eliminar(int $id): void
    {
        TutorExterno::findOrFail($id)->delete();
    }
}
