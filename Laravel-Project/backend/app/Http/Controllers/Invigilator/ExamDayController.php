<?php

namespace App\Http\Controllers\Invigilator;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\HallTicket;
use App\Models\Attendance;
use Carbon\Carbon;

class ExamDayController extends Controller
{
    /**
     * Verify a candidate by roll number
     */
    public function verify(Request $request, $rollNumber)
    {
        $invigilator = $request->user();
        $hallTicket = HallTicket::with(['application.exam', 'center', 'application.user'])
            ->where('roll_number', $rollNumber)
            ->first();

        if (!$hallTicket) {
            return response()->json(['message' => 'Invalid QR Code or Roll Number not found.'], 404);
        }

        if ($hallTicket->allocated_center_id !== $invigilator->assigned_center_id) {
            $centerName = $hallTicket->center ? $hallTicket->center->name : 'Unknown Center';
            return response()->json([
                'message' => "This candidate is allocated to a different center ({$centerName}). You are only authorized to verify candidates at your assigned center."
            ], 403);
        }

        // Check if attendance is already marked
        $attendance = Attendance::where('hall_ticket_id', $hallTicket->id)->first();

        return response()->json([
            'hall_ticket' => $hallTicket,
            'attendance' => $attendance
        ]);
    }

    /**
     * Mark attendance for a candidate
     */
    public function markAttendance(Request $request)
    {
        $validated = $request->validate([
            'hall_ticket_id' => 'required|exists:hall_tickets,id',
            'status' => 'required|in:present,flagged,absent',
            'remarks' => 'nullable|string'
        ]);

        $attendance = Attendance::updateOrCreate(
            ['hall_ticket_id' => $validated['hall_ticket_id']],
            [
                'invigilator_id' => $request->user()->id,
                'status' => $validated['status'],
                'remarks' => $validated['remarks'],
                'check_in_time' => Carbon::now()
            ]
        );

        return response()->json([
            'message' => 'Attendance marked successfully',
            'attendance' => $attendance
        ]);
    }
    
    /**
     * Get all attendances (for AttendanceList)
     */
    public function index(Request $request)
    {
        $invigilator = $request->user();
        $query = HallTicket::with(['application.user', 'application.exam'])
            ->where('allocated_center_id', $invigilator->assigned_center_id);
        
        // Include attendance if exists
        $hallTickets = $query->get()->map(function($ticket) {
            $attendance = Attendance::where('hall_ticket_id', $ticket->id)->first();
            $ticket->attendance = $attendance;
            return $ticket;
        });
        
        return response()->json($hallTickets);
    }
}
