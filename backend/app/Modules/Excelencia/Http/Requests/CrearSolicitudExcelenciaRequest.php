<?php

namespace App\Modules\Excelencia\Http\Requests;

use App\Support\Roles;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Validación de la solicitud de Excelencia Académica del estudiante.
 *
 * El estudiante puede adjuntar tres PDF (nota de solicitud, certificado de
 * calificaciones y récord académico), todos OPCIONALES, y añadir una
 * observación. KARDEX recepciona los documentos presentados y verifica después
 * el promedio del estudiante.
 */
class CrearSolicitudExcelenciaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->rol === Roles::ESTUDIANTE;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        $tipos = array_keys(config('excelencia.tipos_documento', []));

        return [
            'documentos' => ['nullable', 'array'],
            'documentos.*.archivo' => ['required', 'file', 'mimes:pdf', 'max:10240'],
            'documentos.*.tipo' => ['required', Rule::in($tipos), 'distinct'],
            'observaciones' => ['nullable', 'string', 'max:500'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'documentos.array' => 'Los documentos deben enviarse como una lista.',
            'documentos.*.archivo.required' => 'Seleccione el archivo PDF de cada documento.',
            'documentos.*.archivo.mimes' => 'Cada documento debe ser un archivo PDF.',
            'documentos.*.archivo.max' => 'Cada documento no debe superar los 10 MB.',
            'documentos.*.tipo.in' => 'El tipo de documento no es válido.',
            'documentos.*.tipo.distinct' => 'No repita el tipo de documento.',
            'observaciones.max' => 'La observación no debe superar los 500 caracteres.',
        ];
    }
}
