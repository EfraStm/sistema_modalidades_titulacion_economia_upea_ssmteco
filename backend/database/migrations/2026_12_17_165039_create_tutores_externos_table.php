<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Tabla `tutores_externos`: registro de los tutores externos que no son
 * docentes de la carrera, usados en la modalidad de Trabajo Dirigido.
 *
 * Almacena los mismos datos institucionales que `docentes` (nombre, apellidos,
 * CI único, teléfono, email), reemplazando la materia por el cargo o profesión
 * del tutor externo.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tutores_externos', function (Blueprint $table) {
            $table->id('id_tutor_externo');
            $table->string('ci')->unique();
            $table->string('nombre');
            $table->string('apellidos');
            $table->string('telefono')->nullable();
            $table->string('email')->nullable();
            $table->string('cargo')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tutores_externos');
    }
};
