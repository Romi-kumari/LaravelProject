<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\HallTicket;
use App\Models\Attendance;
use App\Models\Exam;
use Carbon\Carbon;

class LiveStatsController extends Controller
{
    /**
     * Get live statistics for the monitor dashboard
     */
    public function index(Request $request)
    {
        $examId = $request->query('exam_id');
        
        $query = HallTicket::query();
        
        if ($examId) {
            $query->whereHas('application', function($q) use ($examId) {
                $q->where('exam_id', $examId);
            });
        }
        
        $totalCandidates = $query->count();
        
        $hallTicketIds = $query->pluck('id');
        
        $present = Attendance::whereIn('hall_ticket_id', $hallTicketIds)->where('status', 'present')->count();
        $flagged = Attendance::whereIn('hall_ticket_id', $hallTicketIds)->where('status', 'flagged')->count();
        $absent = Attendance::whereIn('hall_ticket_id', $hallTicketIds)->where('status', 'absent')->count();
        $pending = $totalCandidates - ($present + $flagged + $absent);

        // Recent check-ins
        $recentCheckIns = Attendance::with(['hallTicket.application.user', 'hallTicket.application.exam', 'hallTicket.center', 'invigilator'])
            ->whereIn('hall_ticket_id', $hallTicketIds)
            ->orderBy('check_in_time', 'desc')
            ->take(10)
            ->get();

        // Flagged alerts queried directly instead of slicing recent check-ins
        $flaggedAlerts = Attendance::with(['hallTicket.application.user', 'hallTicket.application.exam', 'hallTicket.center', 'invigilator'])
            ->whereIn('hall_ticket_id', $hallTicketIds)
            ->where('status', 'flagged')
            ->orderBy('check_in_time', 'desc')
            ->get();

        return response()->json([
            'stats' => [
                'total' => $totalCandidates,
                'present' => $present,
                'pending' => $pending,
                'flagged' => $flagged,
                'absent' => $absent
            ],
            'recent' => $recentCheckIns,
            'flagged_alerts' => $flaggedAlerts
        ]);
    }
}
