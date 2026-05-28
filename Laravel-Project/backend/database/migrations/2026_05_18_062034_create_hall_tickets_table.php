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
        Schema::create('hall_tickets', function (Blueprint $table) {
            $table->id();
            $table->foreignId('application_id')->constrained('exam_applications')->onDelete('cascade');
            $table->string('roll_number')->unique();
            $table->foreignId('allocated_center_id')->constrained('centers')->onDelete('cascade');
            $table->string('seat_number')->nullable();
            $table->timestamp('generated_at')->useCurrent();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('hall_tickets');
    }
};
