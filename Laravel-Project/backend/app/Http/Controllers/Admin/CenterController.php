<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class CenterController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $centers = \App\Models\Center::orderBy('name', 'asc')->get();
        return response()->json($centers);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'code' => 'required|string|unique:centers,code|max:50',
            'address' => 'required|string',
            'capacity' => 'required|integer|min:1',
            'contact_info' => 'nullable|string'
        ]);

        $center = \App\Models\Center::create($validated);

        return response()->json(['message' => 'Center created successfully', 'center' => $center], 201);
    }

    public function show(string $id)
    {
        $center = \App\Models\Center::findOrFail($id);
        return response()->json($center);
    }

    public function update(Request $request, string $id)
    {
        $center = \App\Models\Center::findOrFail($id);

        $validated = $request->validate([
            'name' => 'sometimes|string|max:255',
            'code' => 'sometimes|string|max:50|unique:centers,code,' . $center->id,
            'address' => 'sometimes|string',
            'capacity' => 'sometimes|integer|min:1',
            'contact_info' => 'nullable|string'
        ]);

        $center->update($validated);

        return response()->json(['message' => 'Center updated successfully', 'center' => $center]);
    }

    public function destroy(string $id)
    {
        $center = \App\Models\Center::findOrFail($id);
        $center->delete();

        return response()->json(['message' => 'Center deleted successfully']);
    }
}
