<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\ExamApplication;

class ApplicationController extends Controller
{
    /**
     * Get all applications (pending, approved, rejected)
     */
    public function index(Request $request)
    {
        $status = $request->query('status');
        $examId = $request->query('exam_id');
        
        $query = ExamApplication::with(['user', 'exam', 'hallTicket']);
        
        if ($status && $status !== 'all') {
            $query->where('status', $status);
        }

        if ($examId && $examId !== 'all') {
            $query->where('exam_id', $examId);
        }
        
        // Return latest first
        $applications = $query->orderBy('created_at', 'desc')->get();
        
        return response()->json($applications);
    }

    /**
     * Update the status of an application
     */
    public function updateStatus(Request $request, $id)
    {
        $application = ExamApplication::findOrFail($id);
        
        $validated = $request->validate([
            'status' => 'required|in:approved,rejected',
            'admin_remarks' => 'nullable|string'
        ]);

        $application->status = $validated['status'];
        if (isset($validated['admin_remarks'])) {
            $application->admin_remarks = $validated['admin_remarks'];
        }
        $application->save();

        return response()->json([
            'message' => 'Application status updated successfully',
            'application' => $application
        ]);
    }
}
