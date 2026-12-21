<?php

namespace App\Support;

class FormatHelper
{
    private const SATUAN = [
        '', 'satu', 'dua', 'tiga', 'empat', 'lima',
        'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas',
    ];

    public static function terbilang(int $number): string
    {
        if ($number < 0) {
            return 'minus ' . self::terbilang(abs($number));
        }

        if ($number < 12) {
            return self::SATUAN[$number];
        }

        if ($number < 20) {
            return self::SATUAN[$number - 10] . ' belas';
        }

        if ($number < 100) {
            $rest = $number % 10;
            return self::SATUAN[intdiv($number, 10)] . ' puluh' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
        }

        if ($number < 200) {
            $rest = $number - 100;
            return 'seratus' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
        }

        if ($number < 1000) {
            $rest = $number % 100;
            return self::SATUAN[intdiv($number, 100)] . ' ratus' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
        }

        if ($number < 2000) {
            $rest = $number - 1000;
            return 'seribu' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
        }

        if ($number < 1_000_000) {
            $rest = $number % 1000;
            return self::terbilang(intdiv($number, 1000)) . ' ribu' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
        }

        if ($number < 1_000_000_000) {
            $rest = $number % 1_000_000;
            return self::terbilang(intdiv($number, 1_000_000)) . ' juta' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
        }

        if ($number < 1_000_000_000_000) {
            $rest = $number % 1_000_000_000;
            return self::terbilang(intdiv($number, 1_000_000_000)) . ' miliar' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
        }

        $rest = $number % 1_000_000_000_000;
        return self::terbilang(intdiv($number, 1_000_000_000_000)) . ' triliun' . ($rest > 0 ? ' ' . self::terbilang($rest) : '');
    }

    public static function terbilangRupiah(int $amount): string
    {
        if ($amount === 0) {
            return 'Nol rupiah';
        }

        $words = trim(self::terbilang($amount));

        return ucfirst($words) . ' rupiah';
    }

    public static function romanMonth(int $month): string
    {
        $map = [
            1 => 'I', 2 => 'II', 3 => 'III', 4 => 'IV',
            5 => 'V', 6 => 'VI', 7 => 'VII', 8 => 'VIII',
            9 => 'IX', 10 => 'X', 11 => 'XI', 12 => 'XII',
        ];

        return $map[$month] ?? 'I';
    }

    public static function maskName(string $name): string
    {
        $parts = preg_split('/\s+/', trim($name)) ?: [];
        $masked = array_map(function (string $part) {
            $len = mb_strlen($part);
            if ($len <= 1) {
                return $part;
            }
            if ($len === 2) {
                return mb_substr($part, 0, 1) . '*';
            }
            return mb_substr($part, 0, 1) . str_repeat('*', min(4, $len - 2)) . mb_substr($part, -1);
        }, $parts);

        return implode(' ', $masked);
    }
}
