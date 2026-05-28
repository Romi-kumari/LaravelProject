<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class InvigilatorController extends Controller
{
    public function index()
    {
        $invigilators = User::with('assignedCenter')->where('role', 'invigilator')->get();
        return response()->json($invigilators);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'phone' => 'required|string|max:20',
            'assigned_center_id' => 'required|exists:centers,id',
        ]);

        $password = Str::random(10); // Generate temporary password

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'],
            'password' => Hash::make($password),
            'role' => 'invigilator',
            'assigned_center_id' => $validated['assigned_center_id'],
            'password_change_required' => true,
        ]);

        // In a real app, send an email to the invigilator with $password.
        
        return response()->json([
            'message' => 'Invigilator created successfully.',
            'invigilator' => $user->load('assignedCenter'),
            'temp_password' => $password
        ], 201);
    }

    public function destroy(string $id)
    {
        $invigilator = User::where('role', 'invigilator')->findOrFail($id);
        $invigilator->delete();

        return response()->json(['message' => 'Invigilator deleted successfully']);
    }
}
