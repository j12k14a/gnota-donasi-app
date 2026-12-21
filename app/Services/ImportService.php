<?php

namespace App\Services;

use App\Models\School;
use App\Models\Setting;
use App\Models\Student;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class ImportService
{
    /**
     * Normalize shorthand "Alm" / "Alm." to "Almarhum" per Form A-1 rules.
     */
    public function normalizeParentText(?string $value): ?string
    {
        if ($value === null) {
            return null;
        }

        $trimmed = trim($value);
        if ($trimmed === '') {
            return null;
        }

        return preg_replace('/\bAlm\.?(?=\s|$)/i', 'Almarhum', $trimmed);
    }

    /**
     * Import student rows into a school from an array of associative rows.
     * Returns ['imported' => int, 'rejected' => int, 'errors' => array<int, array{row: int, nisn: string, reason: string}>]
     */
    public function importStudentsForSchool(School $school, array $rows, ?string $academicYear = null): array
    {
        $academicYear = $academicYear ?? $school->academic_year ?? Setting::getValue('active_academic_year', '2026/2027');
        $maxGrade = $school->level === 'SD' ? 6 : 3;

        $existingNisns = Student::where('academic_year', $academicYear)
            ->pluck('nisn')
            ->flip()
            ->all();

        $seenInBatch = [];
        $imported = 0;
        $errors = [];

        DB::transaction(function () use ($school, $rows, $academicYear, $maxGrade, &$existingNisns, &$seenInBatch, &$imported, &$errors) {
            foreach ($rows as $index => $raw) {
                $rowNumber = $index + 2; // assume header is row 1
                $nisn = trim((string) ($raw['nisn'] ?? ''));
                $name = trim((string) ($raw['name'] ?? ''));
                $grade = (int) ($raw['grade'] ?? 0);
                $gender = strtoupper(trim((string) ($raw['gender'] ?? '')));
                $isPip = filter_var($raw['is_pip_pkh'] ?? false, FILTER_VALIDATE_BOOLEAN);

                if ($nisn === '') {
                    $errors[] = ['row' => $rowNumber, 'nisn' => '', 'reason' => 'NISN wajib diisi.'];
                    continue;
                }

                if ($name === '') {
                    $errors[] = ['row' => $rowNumber, 'nisn' => $nisn, 'reason' => 'Nama siswa wajib diisi.'];
                    continue;
                }

                if ($grade < 1 || $grade > $maxGrade) {
                    $errors[] = ['row' => $rowNumber, 'nisn' => $nisn, 'reason' => "Kelas tidak valid untuk jenjang {$school->level} (harus 1-{$maxGrade})."];
                    continue;
                }

                if (! in_array($gender, ['L', 'P'], true)) {
                    $errors[] = ['row' => $rowNumber, 'nisn' => $nisn, 'reason' => 'Jenis kelamin harus L atau P.'];
                    continue;
                }

                if (isset($existingNisns[$nisn]) || isset($seenInBatch[$nisn])) {
                    $errors[] = ['row' => $rowNumber, 'nisn' => $nisn, 'reason' => 'NISN ganda pada tahun ajaran ini.'];
                    continue;
                }

                $seenInBatch[$nisn] = true;

                Student::create([
                    'school_id' => $school->id,
                    'academic_year' => $academicYear,
                    'nisn' => $nisn,
                    'name' => $name,
                    'grade' => $grade,
                    'gender' => $gender,
                    'birth_date' => ! empty($raw['birth_date']) ? $raw['birth_date'] : null,
                    'religion' => ! empty($raw['religion']) ? trim((string) $raw['religion']) : null,
                    'father_name' => $this->normalizeParentText($raw['father_name'] ?? null),
                    'father_job' => $this->normalizeParentText($raw['father_job'] ?? null),
                    'mother_name' => $this->normalizeParentText($raw['mother_name'] ?? null),
                    'mother_job' => $this->normalizeParentText($raw['mother_job'] ?? null),
                    'is_pip_pkh' => $isPip,
                    'status' => 'bebas',
                    'created_by' => Auth::id(),
                ]);

                $imported++;
            }
        });

        return [
            'imported' => $imported,
            'rejected' => count($errors),
            'errors' => $errors,
        ];
    }

    /**
     * Parse a CSV file path into associative rows keyed by lowercased header names.
     */
    public function parseCsvFile(string $filePath): array
    {
        $handle = fopen($filePath, 'r');
        if ($handle === false) {
            return [];
        }

        $header = fgetcsv($handle);
        if (! is_array($header)) {
            fclose($handle);
            return [];
        }

        $keys = array_map(fn ($h) => strtolower(trim((string) $h)), $header);
        $rows = [];

        while (($data = fgetcsv($handle)) !== false) {
            if (count($data) === 1 && trim((string) $data[0]) === '') {
                continue;
            }
            $row = [];
            foreach ($keys as $i => $key) {
                $row[$key] = $data[$i] ?? null;
            }
            $rows[] = $row;
        }

        fclose($handle);

        return $rows;
    }
}
