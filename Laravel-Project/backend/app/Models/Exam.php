<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Exam extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'exam_date',
        'application_start_date',
        'application_end_date',
        'base_fee',
        'status'
    ];

    protected $casts = [
        'exam_date' => 'datetime',
        'application_start_date' => 'datetime',
        'application_end_date' => 'datetime',
        'base_fee' => 'decimal:2',
    ];
}
