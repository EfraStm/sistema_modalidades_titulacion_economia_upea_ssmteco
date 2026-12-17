<?php

namespace App\Models;

use Database\Factories\TutorExternoFactory;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * Modelo Eloquent de la tabla `tutores_externos`.
 *
 * Registro de los tutores externos que no son docentes de la carrera, usados
 * únicamente en la modalidad de Trabajo Dirigido: nombre, apellidos, CI
 * (único), teléfono, email y el cargo o profesión que desempeñan (opcional).
 * No representa credenciales de acceso.
 */
class TutorExterno extends Model
{
    /** @use HasFactory<TutorExternoFactory> */
    use HasFactory;

    protected $table = 'tutores_externos';

    protected $primaryKey = 'id_tutor_externo';

    protected $fillable = [
        'ci', 'nombre', 'apellidos', 'telefono', 'email', 'cargo',
    ];

    protected $appends = ['nombres'];

    protected function nombres(): Attribute
    {
        return Attribute::get(fn (): string => $this->nombre);
    }
}
