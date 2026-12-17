<?php

use App\Modules\TutoresExternos\Http\Controllers\TutorExternoController;
use App\Support\Roles;

// CRUD del registro de tutores externos (no docentes): únicamente el rol admin.
Route::middleware(['auth:sanctum', 'role:'.Roles::ADMIN])->group(function () {
    Route::get('/tutores-externos', [TutorExternoController::class, 'index']);
    Route::post('/tutores-externos', [TutorExternoController::class, 'store']);
    Route::match(['put', 'patch'], '/tutores-externos/{id}', [TutorExternoController::class, 'update']);
    Route::delete('/tutores-externos/{id}', [TutorExternoController::class, 'destroy']);
});

// Catálogo compacto de tutores externos para roles de gestión (Trabajo Dirigido).
Route::middleware(['auth:sanctum', 'role:'.implode(',', Roles::GESTION)])->group(function () {
    Route::get('/tutores-externos/catalogo', [TutorExternoController::class, 'catalogo']);
});
