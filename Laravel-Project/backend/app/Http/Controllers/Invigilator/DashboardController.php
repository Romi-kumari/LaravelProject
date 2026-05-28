<?php

namespace App\Http\Controllers\Invigilator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\HallTicket;
use App\Models\Attendance;
use App\Models\Exam;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $invigilator = $request->user();

        // Get the invigilator's assigned center
        $center = $invigilator->assignedCenter;

        if (!$center) {
            return response()->json([
                'assigned' => false,
                'message' => 'No center assigned yet.',
            ]);
        }

        // Find hall tickets allocated to this center
        $hallTickets = HallTicket::with(['application.exam', 'application.user'])
            ->where('allocated_center_id', $center->id)
            ->get();

        $total    = $hallTickets->count();
        $present  = 0;
        $flagged  = 0;
        $pending  = 0;

        // Get all attendance records for these tickets in one query
        $ticketIds     = $hallTickets->pluck('id');
        $attendances   = Attendance::whereIn('hall_ticket_id', $ticketIds)->get()->keyBy('hall_ticket_id');

        foreach ($hallTickets as $ticket) {
            $att = $attendances->get($ticket->id);
            if (!$att) {
                $pending++;
            } elseif ($att->status === 'present') {
                $present++;
            } elseif ($att->status === 'flagged') {
                $flagged++;
            }
        }

        // Derive the exam from the first hall ticket (all should share the same exam for a center)
        $exam = $hallTickets->first()?->application?->exam;

        return response()->json([
            'assigned'  => true,
            'center'    => $center,
            'exam'      => $exam,
            'stats'     => [
                'total'   => $total,
                'present' => $present,
                'flagged' => $flagged,
                'pending' => $pending,
            ],
            'progress_percent' => $total > 0 ? round((($present + $flagged) / $total) * 100) : 0,
        ]);
    }
}
