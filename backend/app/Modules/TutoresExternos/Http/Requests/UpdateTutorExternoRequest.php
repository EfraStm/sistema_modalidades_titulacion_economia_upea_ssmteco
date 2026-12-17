<?php

namespace App\Modules\TutoresExternos\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validación de la actualización de un tutor externo.
 *
 * Los campos son los mismos que en el alta; `ci` debe seguir siendo único
 * ignorando el propio registro que se está editando.
 */
class UpdateTutorExternoRequest extends FormRequest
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
        $tutorExternoId = $this->route('id');

        return [
            'ci' => ['required', 'string', 'max:20',
                Rule::unique('tutores_externos', 'ci')->ignore($tutorExternoId, 'id_tutor_externo'),
            ],
            'nombre' => ['required', 'string', 'max:120'],
            'apellidos' => ['required', 'string', 'max:120'],
            'telefono' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:120'],
            'cargo' => ['nullable', 'string', 'max:120'],
        ];
    }
}
