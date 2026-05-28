<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Exam;
use App\Models\ExamApplication;
use App\Models\User;
use App\Models\Center;

class DashboardStatsController extends Controller
{
    public function index()
    {
        // Stat cards
        $totalExams    = Exam::count();
        $activeExams   = Exam::where('status', 'active')->count();
        $totalCandidates = User::where('role', 'student')->count();
        $pendingApprovals = ExamApplication::where('status', 'pending')->count();
        $totalApplications = ExamApplication::count();
        $totalCenters  = Center::count();
        $totalInvigilators = User::where('role', 'invigilator')->count();

        // Recent pending applications (for the table)
        $pendingApplications = ExamApplication::with(['user', 'exam'])
            ->where('status', 'pending')
            ->orderBy('created_at', 'desc')
            ->take(5)
            ->get()
            ->map(fn($app) => [
                'id'         => $app->id,
                'name'       => $app->user->name,
                'email'      => $app->user->email,
                'exam'       => $app->exam->title,
                'applied_on' => $app->created_at->format('d M, Y'),
                'initials'   => strtoupper(substr($app->user->name, 0, 1) . (strpos($app->user->name, ' ') !== false ? substr($app->user->name, strpos($app->user->name, ' ') + 1, 1) : '')),
            ]);

        return response()->json([
            'stats' => [
                'total_exams'        => $totalExams,
                'active_exams'       => $activeExams,
                'total_candidates'   => $totalCandidates,
                'pending_approvals'  => $pendingApprovals,
                'total_applications' => $totalApplications,
                'total_centers'      => $totalCenters,
                'total_invigilators' => $totalInvigilators,
            ],
            'pending_applications' => $pendingApplications,
        ]);
    }
}
