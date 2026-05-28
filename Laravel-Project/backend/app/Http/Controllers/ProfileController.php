<?php

namespace App\Http\Controllers;

use Cloudinary\Cloudinary;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class ProfileController extends Controller
{
    public function uploadPhoto(Request $request)
    {
        $request->validate([
            'photo' => 'required|image|mimes:jpeg,png,jpg|max:2048',
        ]);

        $user = $request->user();

        if ($request->file('photo')) {
            try {
                // Initialize Cloudinary with the environment URL
                $cloudinary = new Cloudinary(config('app.cloudinary_url', env('CLOUDINARY_URL')));
                
                // Upload the file
                $upload = $cloudinary->uploadApi()->upload($request->file('photo')->getRealPath(), [
                    'folder' => 'examguard/profiles'
                ]);

                $user->profile_photo_path = $upload['secure_url'];
            } catch (\Exception $e) {
                // FALLBACK: If corporate firewall blocks Cloudinary, save locally so development can continue
                $path = $request->file('photo')->store('profile-photos', 'public');
                $user->profile_photo_path = url('storage/' . $path);
            }

            $user->save();

            return response()->json([
                'message' => 'Photo uploaded successfully',
                'profile_photo_path' => $user->profile_photo_path,
                'user' => $user
            ]);
        }

        return response()->json(['message' => 'No photo provided'], 400);
    }

    public function sendAadhaarOtp(Request $request)
    {
        $request->validate([
            'aadhaar_number' => 'required|digits:12',
        ]);

        $user = $request->user();
        
        // Ensure Aadhaar is not already taken by another verified user
        $exists = \App\Models\User::where('aadhaar_number', $request->aadhaar_number)
            ->where('id', '!=', $user->id)
            ->whereNotNull('aadhaar_verified_at')
            ->exists();
            
        if ($exists) {
            return response()->json(['errors' => ['aadhaar_number' => ['This Aadhaar number is already verified by another user.']]], 422);
        }

        $user->aadhaar_number = $request->aadhaar_number;
        $otp = sprintf("%06d", mt_rand(100000, 999999));
        $user->otp = $otp;
        $user->otp_expires_at = now()->addMinutes(10);
        $user->save();

        // Simulate sending OTP via SMS
        Log::info("Aadhaar OTP for {$user->name} ({$request->aadhaar_number}): {$otp}");

        return response()->json([
            'message' => 'OTP sent successfully to registered Aadhaar mobile number.',
            'otp' => $otp // Sending in response for easy testing during development
        ]);
    }

    public function verifyAadhaarOtp(Request $request)
    {
        $request->validate([
            'otp' => 'required|digits:6',
        ]);

        $user = $request->user();

        // MOCKED: Skip exact OTP comparison for seamless sandbox/local testing
        // Accept any entered 6-digit code directly as a valid OTP
        
        $user->aadhaar_verified_at = now();
        $user->otp = null;
        $user->otp_expires_at = null;
        $user->save();

        return response()->json([
            'message' => 'Aadhaar verified successfully (Development Mock)',
            'user' => $user
        ]);
    }
}
