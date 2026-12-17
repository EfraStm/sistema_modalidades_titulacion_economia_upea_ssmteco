<?php

namespace Tests\Feature;

use App\Models\Docente;
use App\Models\Estudiante;
use App\Models\Modalidad;
use App\Models\Tramite;
use App\Models\TutorExterno;
use App\Models\User;
use App\Support\Roles;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Registro administrativo de tutores externos (no docentes) y su asignación
 * obligatoria en la modalidad de Trabajo Dirigido.
 */
class TutoresExternosTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_gestiona_el_registro_de_tutores_externos(): void
    {
        $admin = User::factory()->role(Roles::ADMIN)->create();

        $payload = [
            'ci' => '9988776',
            'nombre' => 'Marcos',
            'apellidos' => 'Fernández Loza',
            'telefono' => '70011223',
            'email' => 'marcos.fernandez@empresa.bo',
            'cargo' => 'Gerente de Producción',
        ];

        $creado = $this->actingAs($admin)
            ->postJson('/api/tutores-externos', $payload)
            ->assertCreated()
            ->assertJsonPath('nombres', 'Marcos')
            ->assertJsonPath('cargo', 'Gerente de Producción');

        $id = $creado->json('id_tutor_externo');

        $this->assertDatabaseHas('tutores_externos', [
            'id_tutor_externo' => $id,
            'ci' => '9988776',
            'cargo' => 'Gerente de Producción',
        ]);

        $this->actingAs($admin)
            ->getJson('/api/tutores-externos?q=Gerente')
            ->assertOk()
            ->assertJsonPath('data.0.id_tutor_externo', $id);

        $this->actingAs($admin)
            ->putJson("/api/tutores-externos/{$id}", [...$payload, 'cargo' => 'Asesor Contable'])
            ->assertOk()
            ->assertJsonPath('cargo', 'Asesor Contable');

        $this->actingAs($admin)
            ->deleteJson("/api/tutores-externos/{$id}")
            ->assertOk();

        $this->assertDatabaseMissing('tutores_externos', ['id_tutor_externo' => $id]);
    }

    public function test_solo_admin_gestiona_tutores_externos_y_gestion_consulta_el_catalogo(): void
    {
        $tutorExterno = TutorExterno::factory()->create();
        $kardex = User::factory()->role(Roles::KARDEX)->create();

        $this->actingAs($kardex)
            ->postJson('/api/tutores-externos', [
                'ci' => '1122334',
                'nombre' => 'Luis',
                'apellidos' => 'Pérez',
            ])
            ->assertForbidden();

        $this->actingAs($kardex)
            ->getJson('/api/tutores-externos/catalogo')
            ->assertOk()
            ->assertJsonPath('0.id_tutor_externo', $tutorExterno->id_tutor_externo)
            ->assertJsonPath('0.cargo', $tutorExterno->cargo);
    }

    public function test_trabajo_dirigido_exige_y_registra_el_tutor_externo(): void
    {
        Modalidad::factory()->trabajoDirigido()->create();
        $tramite = $this->crearTramite('Trabajo Dirigido');
        $docente = Docente::create([
            'ci' => '7654321',
            'nombre' => 'Julia',
            'apellidos' => 'Paredes Villca',
        ]);
        $tutorExterno = TutorExterno::factory()->create();
        $kardex = User::factory()->role(Roles::KARDEX)->create();

        $datos = [
            'numero_resolucion' => 'HCC-0301/2026',
            'fecha_resolucion' => now()->toDateString(),
            'numero_resolucion_tutor' => 'HCC-0302/2026',
            'fecha_resolucion_tutor' => now()->toDateString(),
            'tema_investigacion' => 'Optimización de procesos productivos en la empresa local',
            'tutor_id' => $docente->id_docente,
        ];
        $url = "/api/tramites/{$tramite->id_tramite}/flujo/aprobacion_tema";

        $this->actingAs($kardex)
            ->postJson($url, ['datos' => $datos])
            ->assertStatus(422)
            ->assertJsonValidationErrors('datos')
            ->assertJsonFragment(['Seleccione el tutor externo del Trabajo Dirigido.']);

        $this->actingAs($kardex)
            ->postJson($url, [
                'datos' => [...$datos, 'tutor_externo_id' => $tutorExterno->id_tutor_externo],
            ])
            ->assertCreated()
            ->assertJsonPath('id_tutor_externo', $tutorExterno->id_tutor_externo)
            ->assertJsonPath('tutor_externo.id_tutor_externo', $tutorExterno->id_tutor_externo);

        $tramite->refresh();

        $this->assertSame($docente->id_docente, $tramite->id_tutor);
        $this->assertSame($tutorExterno->id_tutor_externo, $tramite->id_tutor_externo);
        $this->assertSame(
            $tutorExterno->id_tutor_externo,
            $tramite->hitos['modulos']['aprobacion_tema']['tutor_externo_id'],
        );
        $this->assertSame('tema_aprobado', $tramite->estado_actual);
    }

    public function test_tesis_de_grado_no_exige_ni_asigna_tutor_externo(): void
    {
        Modalidad::factory()->tesis()->create();
        $tramite = $this->crearTramite('Tesis de Grado');
        $docente = Docente::create([
            'ci' => '7654321',
            'nombre' => 'Roxana',
            'apellidos' => 'Mendoza Cruz',
        ]);
        $tutorExterno = TutorExterno::factory()->create();
        $kardex = User::factory()->role(Roles::KARDEX)->create();

        $this->actingAs($kardex)
            ->postJson("/api/tramites/{$tramite->id_tramite}/flujo/aprobacion_tema", [
                'datos' => [
                    'numero_resolucion' => 'HCC-0401/2026',
                    'fecha_resolucion' => now()->toDateString(),
                    'tema_investigacion' => 'Sistemas de riego eficientes en el altiplano',
                    'tutor_id' => $docente->id_docente,
                    'tutor_externo_id' => $tutorExterno->id_tutor_externo,
                ],
            ])
            ->assertCreated();

        $tramite->refresh();

        $this->assertNull($tramite->id_tutor_externo);
        $this->assertArrayNotHasKey(
            'tutor_externo_id',
            $tramite->hitos['modulos']['aprobacion_tema'],
        );
    }

    private function crearTramite(string $modalidad): Tramite
    {
        $estudiante = Estudiante::factory()->conCuenta()->create();

        return Tramite::factory()->create([
            'id_estudiante' => $estudiante->id_estudiante,
            'id_modalidad' => Modalidad::where('nombre', $modalidad)->value('id_modalidad'),
            'estado_actual' => 'perfil_aprobado',
        ]);
    }
}
