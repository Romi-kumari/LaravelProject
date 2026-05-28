<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Exam;
use App\Models\Center;
use App\Models\ExamApplication;
use App\Models\HallTicket;
use Illuminate\Support\Str;

class AllocationController extends Controller
{
    /**
     * Allocate centers and generate hall tickets for approved applications of an exam
     */
    public function allocate(Request $request, $examId)
    {
        $exam = Exam::findOrFail($examId);
        
        // Get approved applications that don't have a hall ticket yet
        $applications = ExamApplication::where('exam_id', $examId)
            ->where('status', 'approved')
            ->whereDoesntHave('hallTicket')
            ->get();
            
        if ($applications->isEmpty()) {
            return response()->json(['message' => 'No approved applications pending allocation for this exam.'], 400);
        }

        $centers = Center::all();
        
        if ($centers->isEmpty()) {
            return response()->json(['message' => 'No centers available for allocation.'], 400);
        }

        // Load existing allocations for this exam to track remaining capacity
        $allocatedPerCenter = HallTicket::whereHas('application', function($query) use ($examId) {
            $query->where('exam_id', $examId);
        })
        ->select('allocated_center_id', \DB::raw('count(*) as count'))
        ->groupBy('allocated_center_id')
        ->pluck('count', 'allocated_center_id')
        ->toArray();

        $allocatedCount = 0;
        
        foreach ($applications as $app) {
            // Retrieve center preferences
            $prefs = $app->preferences ?? [];
            if (is_string($prefs)) {
                $prefs = json_decode($prefs, true) ?? [];
            }
            $prefs = array_filter($prefs);

            $targetCenter = null;

            // Try preferences in order (1 -> 2 -> 3)
            foreach ($prefs as $prefCenterId) {
                $center = $centers->firstWhere('id', $prefCenterId);
                if ($center) {
                    $currentAllocations = $allocatedPerCenter[$center->id] ?? 0;
                    $capacity = $center->capacity ?? 100;
                    if ($currentAllocations < $capacity) {
                        $targetCenter = $center;
                        break;
                    }
                }
            }

            // Fallback: First available center with capacity remaining
            if (!$targetCenter) {
                foreach ($centers as $center) {
                    $currentAllocations = $allocatedPerCenter[$center->id] ?? 0;
                    $capacity = $center->capacity ?? 100;
                    if ($currentAllocations < $capacity) {
                        $targetCenter = $center;
                        break;
                    }
                }
            }

            // Final fallback: Round-robin or first center (force allocation so they are not left out)
            if (!$targetCenter) {
                $targetCenter = $centers->first();
            }

            // Generate Roll Number: EX{exam_id}C{center_id}-{timestamp-rand}
            $rollNumber = 'EX' . $exam->id . 'C' . $targetCenter->id . '-' . strtoupper(Str::random(6));
            
            HallTicket::create([
                'application_id' => $app->id,
                'roll_number' => $rollNumber,
                'allocated_center_id' => $targetCenter->id,
                'seat_number' => 'S-' . (($allocatedPerCenter[$targetCenter->id] ?? 0) + 1),
            ]);
            
            // Increment local state counters
            $allocatedPerCenter[$targetCenter->id] = ($allocatedPerCenter[$targetCenter->id] ?? 0) + 1;
            $allocatedCount++;
        }

        return response()->json([
            'message' => "Successfully allocated centers and generated hall tickets for {$allocatedCount} candidates.",
            'allocated_count' => $allocatedCount
        ]);
    }
}
