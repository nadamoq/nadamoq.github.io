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
        Schema::create('profile', function (Blueprint $table) {
            $table->id();
            $table->string('greeting_ar');
            $table->string('greeting_en');
            $table->string('first_name_ar');
            $table->string('first_name_en');
            $table->text('intro_ar');
            $table->text('intro_en');
            $table->string('tagline_soft_ar');
            $table->string('tagline_soft_en');
            $table->string('tagline_strong_ar');
            $table->string('tagline_strong_en');
            $table->text('sub_ar');
            $table->text('sub_en');
            $table->string('job_title_ar');
            $table->string('job_title_en');
            $table->text('summary_ar');
            $table->text('summary_en');
            $table->string('email');
            $table->string('github_url')->nullable();
            $table->string('linkedin_url')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('profile');
    }
};
