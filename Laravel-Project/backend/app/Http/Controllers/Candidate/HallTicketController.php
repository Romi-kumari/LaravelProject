<?php

namespace App\Http\Controllers\Candidate;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\HallTicket;

class HallTicketController extends Controller
{
    /**
     * Get a specific hall ticket
     */
    public function show(Request $request, $id)
    {
        $user = $request->user();
        
        $hallTicket = HallTicket::with(['application.exam', 'center', 'application.user'])
            ->whereHas('application', function ($query) use ($user) {
                $query->where('user_id', $user->id);
            })
            ->where('id', $id)
            ->firstOrFail();
            
        return response()->json($hallTicket);
    }
}
