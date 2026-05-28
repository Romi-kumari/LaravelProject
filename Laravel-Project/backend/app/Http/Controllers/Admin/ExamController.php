<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class ExamController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $exams = \App\Models\Exam::orderBy('created_at', 'desc')->get();
        return response()->json($exams);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'exam_date' => 'required|date',
            'application_start_date' => 'required|date',
            'application_end_date' => 'required|date|after:application_start_date',
            'base_fee' => 'required|numeric|min:0',
            'status' => 'required|in:upcoming,active,completed'
        ]);

        $exam = \App\Models\Exam::create($validated);

        return response()->json(['message' => 'Exam created successfully', 'exam' => $exam], 201);
    }

    public function show(string $id)
    {
        $exam = \App\Models\Exam::findOrFail($id);
        return response()->json($exam);
    }

    public function update(Request $request, string $id)
    {
        $exam = \App\Models\Exam::findOrFail($id);

        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'exam_date' => 'sometimes|date',
            'application_start_date' => 'sometimes|date',
            'application_end_date' => 'sometimes|date|after:application_start_date',
            'base_fee' => 'sometimes|numeric|min:0',
            'status' => 'sometimes|in:upcoming,active,completed'
        ]);

        $exam->update($validated);

        return response()->json(['message' => 'Exam updated successfully', 'exam' => $exam]);
    }

    public function destroy(string $id)
    {
        $exam = \App\Models\Exam::findOrFail($id);
        $exam->delete();

        return response()->json(['message' => 'Exam deleted successfully']);
    }
}
