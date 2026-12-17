<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Agrega el tutor externo designado al trámite (`tramites.id_tutor_externo`),
 * referenciando el registro de `tutores_externos`. Solo se asigna en la
 * modalidad de Trabajo Dirigido.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('tramites', function (Blueprint $table) {
            $table->foreignId('id_tutor_externo')->nullable()
                ->after('id_tutor')
                ->constrained('tutores_externos', 'id_tutor_externo')
                ->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('tramites', function (Blueprint $table) {
            $table->dropForeign(['id_tutor_externo']);
            $table->dropColumn('id_tutor_externo');
        });
    }
};
