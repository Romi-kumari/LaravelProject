<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'hall_ticket_id',
        'invigilator_id',
        'check_in_time',
        'status',
        'remarks',
    ];

    protected $casts = [
        'check_in_time' => 'datetime',
    ];

    public function hallTicket(): BelongsTo
    {
        return $this->belongsTo(HallTicket::class);
    }

    public function invigilator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invigilator_id');
    }
}
