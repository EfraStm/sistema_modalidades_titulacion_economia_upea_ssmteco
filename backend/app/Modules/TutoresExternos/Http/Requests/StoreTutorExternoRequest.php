<?php

namespace App\Modules\TutoresExternos\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validación del alta de un tutor externo en el registro administrativo.
 *
 * Los únicos campos obligatorios son `ci` (único), `nombre` y `apellidos`;
 * teléfono, email y el cargo o profesión son opcionales.
 */
class StoreTutorExternoRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'ci' => ['required', 'string', 'max:20',
                Rule::unique('tutores_externos', 'ci'),
            ],
            'nombre' => ['required', 'string', 'max:120'],
            'apellidos' => ['required', 'string', 'max:120'],
            'telefono' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:120'],
            'cargo' => ['nullable', 'string', 'max:120'],
        ];
    }
}
