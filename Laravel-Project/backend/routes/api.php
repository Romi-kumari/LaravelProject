<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\Admin\ExamController;
use App\Http\Controllers\Admin\CenterController;
use App\Http\Controllers\Admin\InvigilatorController;
use App\Http\Controllers\Candidate\ApplicationController as CandidateApplicationController;
use App\Http\Controllers\Admin\ApplicationController as AdminApplicationController;

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);
Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/set-new-password', [AuthController::class, 'setNewPassword']);
    Route::get('/profile', [ProfileController::class, 'show']);
    Route::post('/profile/complete', [ProfileController::class, 'completeProfile']);
    Route::post('/profile/verify-aadhaar', [ProfileController::class, 'verifyAadhaar']);

    // Admin Routes
    Route::middleware('admin')->prefix('admin')->group(function () {
        // Dashboard
        Route::get('dashboard-stats', [\App\Http\Controllers\Admin\DashboardStatsController::class, 'index']);

        Route::apiResource('exams', ExamController::class);
        Route::apiResource('centers', CenterController::class);
        Route::apiResource('invigilators', InvigilatorController::class)->only(['index', 'store', 'destroy']);
        
        // Applications Management
        Route::get('applications', [AdminApplicationController::class, 'index']);
        Route::patch('applications/{id}/status', [AdminApplicationController::class, 'updateStatus']);
        
        // Hall Ticket Allocation
        Route::post('exams/{examId}/allocate', [\App\Http\Controllers\Admin\AllocationController::class, 'allocate']);
        
        // Live Monitoring
        Route::get('live-stats', [\App\Http\Controllers\Admin\LiveStatsController::class, 'index']);
    });

    // Invigilator Routes
    Route::middleware('auth:sanctum')->prefix('invigilator')->group(function () {
        Route::get('dashboard', [\App\Http\Controllers\Invigilator\DashboardController::class, 'index']);
        Route::get('verify/{rollNumber}', [\App\Http\Controllers\Invigilator\ExamDayController::class, 'verify']);
        Route::post('attendance', [\App\Http\Controllers\Invigilator\ExamDayController::class, 'markAttendance']);
        Route::get('attendance', [\App\Http\Controllers\Invigilator\ExamDayController::class, 'index']);
    });

    // Candidate Routes
    Route::prefix('candidate')->group(function () {
        Route::get('exams/open', [CandidateApplicationController::class, 'openExams']);
        Route::get('centers', [CandidateApplicationController::class, 'centers']);
        Route::get('applications', [CandidateApplicationController::class, 'myApplications']);
        Route::post('applications', [CandidateApplicationController::class, 'store']);
        
        // Hall Tickets
        Route::get('hall-tickets/{id}', [\App\Http\Controllers\Candidate\HallTicketController::class, 'show']);
    });

    Route::post('/verify-email', [AuthController::class, 'verifyEmail']);
    Route::post('/resend-otp', [AuthController::class, 'resendOtp']);
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // Profile Routes
    Route::post('/profile/photo', [\App\Http\Controllers\ProfileController::class, 'uploadPhoto']);
    Route::post('/profile/aadhaar/send-otp', [\App\Http\Controllers\ProfileController::class, 'sendAadhaarOtp']);
    Route::post('/profile/aadhaar/verify', [\App\Http\Controllers\ProfileController::class, 'verifyAadhaarOtp']);
});
