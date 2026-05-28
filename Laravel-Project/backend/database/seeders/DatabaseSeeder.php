<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Center;
use App\Models\Exam;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database with core required credentials and testing assets.
     */
    public function run(): void
    {
        // 1. Core Users Configuration
        
        // Admin Credentials
        User::updateOrCreate(
            ['email' => 'admin@examguard.com'],
            [
                'name' => 'Super Admin',
                'password' => Hash::make('admin@123'),
                'role' => 'admin',
                'email_verified_at' => now(),
            ]
        );

        // Standard Candidate (incomplete profile for testing profile warning gate)
        User::updateOrCreate(
            ['email' => 'candidate@examguard.com'],
            [
                'name' => 'Standard Candidate',
                'phone' => '9876543201',
                'dob' => '2001-08-20',
                'password' => Hash::make('password'),
                'role' => 'student',
                'email_verified_at' => now(),
            ]
        );

        // Fully Verified Candidate (ready to apply)
        User::updateOrCreate(
            ['email' => 'verified@examguard.com'],
            [
                'name' => 'Verified Candidate',
                'phone' => '9876543202',
                'dob' => '2000-01-15',
                'password' => Hash::make('password'),
                'role' => 'student',
                'email_verified_at' => now(),
                'profile_photo_path' => 'https://res.cloudinary.com/demo/image/upload/w_200,h_200,c_fill,g_face,r_max/rachel.jpg',
                'aadhaar_number' => '123456789012',
                'aadhaar_verified_at' => now(),
            ]
        );

        // 2. Exam Centers
        $centerNagpur = Center::updateOrCreate(
            ['code' => 'GHRCE01'],
            [
                'name' => 'Nagpur Center (GHRCE)',
                'address' => 'Hingna Road, Nagpur, 440016',
                'capacity' => 2,
                'contact_info' => '0712-2345678',
            ]
        );

        $centerMumbai = Center::updateOrCreate(
            ['code' => 'MTH02'],
            [
                'name' => 'Mumbai Tech Hub',
                'address' => 'Bandra Kurla Complex, Mumbai, 400051',
                'capacity' => 150,
                'contact_info' => '022-87654321',
            ]
        );

        // 3. Invigilator Account
        User::updateOrCreate(
            ['email' => 'rajesh@examguard.com'],
            [
                'name' => 'Rajesh Sharma',
                'phone' => '9876543210',
                'password' => Hash::make('password'),
                'role' => 'invigilator',
                'email_verified_at' => now(),
                'assigned_center_id' => $centerMumbai->id,
                'password_change_required' => false,
            ]
        );

        // 4. Exams
        
        // Active Open Exam
        Exam::updateOrCreate(
            ['title' => 'B.Tech Sem 5 - Computer Science'],
            [
                'description' => 'End semester examination for B.Tech Computer Science.',
                'application_start_date' => now()->subDays(2),
                'application_end_date' => now()->addDays(7),
                'exam_date' => now()->addDays(15)->setTime(10, 0, 0),
                'base_fee' => 500.00,
                'status' => 'active',
            ]
        );

        // Expired Exam (Verification for Expired Exam Filter)
        Exam::updateOrCreate(
            ['title' => 'M.Tech Entrance 2026 (Expired)'],
            [
                'description' => 'National level entrance examination (applications closed).',
                'application_start_date' => now()->subDays(15),
                'application_end_date' => now()->subDays(1),
                'exam_date' => now()->addDays(5)->setTime(14, 0, 0),
                'base_fee' => 1000.00,
                'status' => 'active',
            ]
        );
    }
}
