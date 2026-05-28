<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ExamApplication extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'exam_id',
        'center_preference_id',
        'payment_ref',
        'status',
        'preferences',
        'admin_remarks',
    ];

    protected $casts = [
        'preferences' => 'array',
    ];

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function exam(): BelongsTo
    {
        return $this->belongsTo(Exam::class);
    }

    public function centerPreference(): BelongsTo
    {
        return $this->belongsTo(Center::class, 'center_preference_id');
    }

    public function hallTicket()
    {
        return $this->hasOne(HallTicket::class, 'application_id');
    }
}
