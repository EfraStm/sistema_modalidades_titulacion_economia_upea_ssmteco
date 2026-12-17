<?php

namespace Database\Factories;

use App\Models\TutorExterno;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<TutorExterno>
 */
class TutorExternoFactory extends Factory
{
    protected $model = TutorExterno::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'ci' => fake()->unique()->numerify('########'),
            'nombre' => fake()->firstName(),
            'apellidos' => fake()->lastName().' '.fake()->lastName(),
            'telefono' => fake()->phoneNumber(),
            'email' => fake()->unique()->safeEmail(),
            'cargo' => fake()->randomElement(['Gerente de Producción', 'Asesor Contable', 'Responsable de RRHH']),
        ];
    }
}
