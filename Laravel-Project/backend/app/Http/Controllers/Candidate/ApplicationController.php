<?php

namespace App\Http\Controllers\Candidate;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Exam;
use App\Models\ExamApplication;
use App\Models\Center;

class ApplicationController extends Controller
{
    /**
     * Get all active centers
     */
    public function centers()
    {
        return response()->json(Center::all());
    }
    /**
     * Get all active exams that are open for application
     */
    public function openExams()
    {
        $exams = Exam::where('status', 'active')
            ->where('application_end_date', '>=', \Carbon\Carbon::now())
            ->orderBy('application_end_date', 'asc')
            ->get();
            
        return response()->json($exams);
    }

    /**
     * Get applications for the authenticated candidate
     */
    public function myApplications(Request $request)
    {
        $applications = ExamApplication::with(['exam', 'hallTicket'])
            ->where('user_id', $request->user()->id)
            ->orderBy('created_at', 'desc')
            ->get();
            
        return response()->json($applications);
    }

    /**
     * Store a new application for the authenticated candidate
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'exam_id' => 'required|exists:exams,id',
            'payment_ref' => 'nullable|string',
            'preferences' => 'required|array|min:1|max:3',
            'preferences.*' => 'exists:centers,id'
        ]);

        $user = $request->user();
        $examId = $validated['exam_id'];

        if (!$user->profile_photo_path || !$user->aadhaar_verified_at) {
            return response()->json(['message' => 'Please complete your profile (upload photo and verify Aadhaar) before applying for exams.'], 422);
        }

        if (ExamApplication::where('user_id', $user->id)->where('exam_id', $examId)->exists()) {
            return response()->json(['message' => 'You have already applied for this exam.'], 422);
        }

        try {
            $application = ExamApplication::create([
                'user_id' => $user->id,
                'exam_id' => $examId,
                'status' => 'pending',
                'preferences' => $validated['preferences'],
                'payment_ref' => $validated['payment_ref'] ?? null,
            ]);

            return response()->json([
                'message' => 'Application submitted successfully',
                'application' => $application
            ], 201);
        } catch (\Illuminate\Database\QueryException $e) {
            return response()->json(['message' => 'You have already applied for this exam.'], 422);
        }
    }
}
