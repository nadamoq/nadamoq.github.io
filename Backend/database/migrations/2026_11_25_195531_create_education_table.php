<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('education', function (Blueprint $table) {
            $table->id();
            $table->string('school_ar');
            $table->string('school_en');
            $table->string('degree_ar');
            $table->string('degree_en');
            $table->string('place_ar');
            $table->string('place_en');
            $table->string('honors_ar');
            $table->string('honors_en');
            $table->decimal('gpa', 5, 2);
            $table->string('period_text');
            $table->boolean('is_published')->default(true);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('education');
    }
};
