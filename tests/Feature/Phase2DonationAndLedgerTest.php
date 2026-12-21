<?php

namespace Tests\Feature;

use App\Models\Donor;
use App\Models\FundLedgerEntry;
use App\Models\User;
use App\Services\DocumentService;
use App\Services\DonationService;
use App\Services\LedgerService;
use App\Services\PublicVerificationService;
use App\Support\FormatHelper;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Storage;
use LogicException;
use Tests\TestCase;

class Phase2DonationAndLedgerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    private function userWith2FA(string $email): User
    {
        $user = User::where('email', $email)->firstOrFail();
        $user->forceFill([
            'two_factor_secret' => encrypt('JBSWY3DPEHPK3PXP'),
            'two_factor_confirmed_at' => now(),
        ])->save();

        return $user;
    }

    public function test_terbilang_rupiah_and_mask_name(): void
    {
        $this->assertSame('Dua ratus lima puluh ribu rupiah', FormatHelper::terbilangRupiah(250000));
        $this->assertSame('Satu juta dua ratus ribu rupiah', FormatHelper::terbilangRupiah(1200000));
        $this->assertSame('Nol rupiah', FormatHelper::terbilangRupiah(0));
        $this->assertSame('B**i S****o', FormatHelper::maskName('Budi Santoso'));
    }

    public function test_donation_items_sum_equals_total_and_ledger_balances_match(): void
    {
        $keuangan = $this->userWith2FA('keuangan@gnota.example');
        $this->actingAs($keuangan);

        $donor = Donor::create([
            'code' => 'OTA-TEST-001',
            'category' => 'Perorangan',
            'name' => 'Budi Santoso',
            'email' => 'budi@example.com',
        ]);

        $service = app(DonationService::class);
        $ledger = app(LedgerService::class);

        $donation = $service->createDonation([
            'donor_id' => $donor->id,
            'received_date' => '2026-12-18',
            'packages' => [
                ['level' => 'SD', 'child_count' => 2],  // 450k aid + 50k ops = 500k
                ['level' => 'SMP', 'child_count' => 1], // 275k aid + 25k ops = 300k
            ],
            'zakat_amount' => 100000,
            'donasi_umum_amount' => 50000,
            'sisa_ops_amount' => 15000,
        ]);

        $expectedTotal = 500000 + 300000 + 100000 + 50000 + 15000;
        $this->assertSame($expectedTotal, $donation->total_amount);
        $this->assertSame($expectedTotal, (int) $donation->items->sum('amount'));
        $this->assertSame('menunggu_verifikasi', $donation->status);
        $this->assertCount(0, $donation->documents);

        $verified = $service->verifyDonation($donation, 'MUTASI-001');
        $this->assertSame('terverifikasi', $verified->status);
        $this->assertSame(725000, $ledger->balanceForDonation($verified, LedgerService::BUCKET_RESTRICTED_AID));
        $this->assertSame(75000, $ledger->balanceForDonation($verified, LedgerService::BUCKET_OPS_FEE));
        $this->assertSame(100000, $ledger->balanceForDonation($verified, LedgerService::BUCKET_ZAKAT));
        $this->assertSame(50000, $ledger->balanceForDonation($verified, LedgerService::BUCKET_DONASI_UMUM));
        $this->assertSame(15000, $ledger->balanceForDonation($verified, LedgerService::BUCKET_SISA_OPS));
        $this->assertSame($expectedTotal, $ledger->balanceForDonation($verified));

        // Both UTK and KUITANSI are issued
        $this->assertCount(2, $verified->documents);
        $kuitansi = $verified->documents->firstWhere('doc_type', 'KUITANSI');
        $utk = $verified->documents->firstWhere('doc_type', 'UTK');
        $this->assertNotNull($kuitansi);
        $this->assertNotNull($utk);
        $this->assertMatchesRegularExpression('/^\d{3}\/BDH\/PP\/[IVX]+\/\d{4}$/', $kuitansi->document_number);
        $this->assertMatchesRegularExpression('/^\d{3}\/PP\/YLGN-OTA\/[IVX]+\/\d{4}$/', $utk->document_number);

        // Public verification masks donor name
        $verify = app(PublicVerificationService::class)->verify('KUITANSI', $kuitansi->document_number);
        $this->assertNotNull($verify);
        $this->assertSame('B**i S****o', $verify['masked_name']);
        $this->assertSame($expectedTotal, $verify['amount']);

        // Cancel reverses ledger balances to zero
        $service->cancelDonation($verified, 'Koreksi input');
        $this->assertSame(0, $ledger->balanceForDonation($verified));
    }

    public function test_ledger_entries_are_append_only(): void
    {
        $keuangan = $this->userWith2FA('keuangan@gnota.example');
        $this->actingAs($keuangan);

        $donor = Donor::create([
            'code' => 'OTA-TEST-002',
            'category' => 'Perorangan',
            'name' => 'Siti Aminah',
        ]);

        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $donor->id,
            'packages' => [['level' => 'SD', 'child_count' => 1]],
        ]);
        app(DonationService::class)->verifyDonation($donation);

        $entry = FundLedgerEntry::firstOrFail();

        $this->expectException(LogicException::class);
        $entry->update(['amount' => 999999]);
    }

    public function test_atomic_document_numbering_has_no_duplicates(): void
    {
        $docs = app(DocumentService::class);
        $numbers = [];

        for ($i = 0; $i < 15; $i++) {
            $numbers[] = $docs->nextNumber('KUITANSI', now());
        }

        $this->assertCount(15, array_unique($numbers));
    }

    public function test_only_keuangan_or_super_admin_can_verify_donation(): void
    {
        $fundraising = $this->userWith2FA('fundraising@gnota.example');
        $keuangan = $this->userWith2FA('keuangan@gnota.example');

        $donor = Donor::create([
            'code' => 'OTA-TEST-003',
            'category' => 'Perusahaan',
            'name' => 'PT Contoh Sejahtera',
        ]);

        $donation = app(DonationService::class)->createDonation([
            'donor_id' => $donor->id,
            'packages' => [['level' => 'SD', 'child_count' => 1]],
        ]);

        $this->actingAs($fundraising)
            ->post("/staff/donasi/{$donation->id}/verifikasi")
            ->assertForbidden();

        $this->actingAs($keuangan)
            ->post("/staff/donasi/{$donation->id}/verifikasi")
            ->assertRedirect('/staff/donasi');

        $this->assertSame('terverifikasi', $donation->fresh()->status);
    }

    public function test_public_donation_submits_as_pending_and_does_not_issue_docs(): void
    {
        $response = $this->post('/donasi', [
            'category' => 'Perorangan',
            'name' => 'Andi Wijaya',
            'email' => 'andi@example.com',
            'whatsapp' => '081234567890',
            'level' => 'SMA',
            'child_count' => 2,
        ]);

        $response->assertRedirect('/donasi');
        $this->assertDatabaseHas('donations', [
            'total_amount' => 900000,
            'status' => 'menunggu_verifikasi',
        ]);
        $this->assertDatabaseCount('documents', 0);
    }
}
