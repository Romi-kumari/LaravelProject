<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class HallTicket extends Model
{
    use HasFactory;

    protected $fillable = [
        'application_id',
        'roll_number',
        'allocated_center_id',
        'seat_number',
        'generated_at',
    ];

    protected $casts = [
        'generated_at' => 'datetime',
    ];

    public function application(): BelongsTo
    {
        return $this->belongsTo(ExamApplication::class, 'application_id');
    }

    public function center(): BelongsTo
    {
        return $this->belongsTo(Center::class, 'allocated_center_id');
    }
}
