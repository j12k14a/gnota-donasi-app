import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BUCKET_LABELS } from '../../data/mockGnotaData';
import { calculateDonationSplit, formatRupiah, terbilangRupiah } from '../../utils/gnotaMath';
import GnotaFormModal, { NestedRowModal } from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaButton, GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { Plus, Edit3, Users, ShieldCheck } from 'lucide-react';

export default function DonasiUtkModal({ isOpen, mode = 'create', initialDonation = null, onClose, onOpenPrint }) {
  const { donors, donations, tahunAjaran, tahap, featureFlags, commitDonasiUtk } = useApp();

  const buildInitial = () => {
    if (mode === 'edit' && initialDonation) {
      const donorObj = donors.find((d) => d.canonicalId === initialDonation.donorCanonicalId);
      return {
        id: initialDonation.id,
        utkNo: initialDonation.utkNo,
        kuitansiNo: initialDonation.kuitansiNo,
        donorCanonicalId: initialDonation.donorCanonicalId,
        donorNama: initialDonation.donorNama,
        kodeAlokasi: initialDonation.kodeAlokasi,
        tanggal: initialDonation.tanggal || '2026-07-20',
        tier: initialDonation.tier || 'SD',
        bucket: initialDonation.bucket || 'RESTRICTED_AID',
        grossNominal: Number(initialDonation.grossNominal) || 0,
        verifikasiKeuangan: initialDonation.verifikasiKeuangan || 'Menunggu Verifikasi Keuangan',
        verifikatorKeuangan: initialDonation.verifikatorKeuangan || 'Divisi Keuangan GNOTA',
        tglVerifikasiKeuangan: initialDonation.tglVerifikasiKeuangan || '',
        buktiTransferRef: initialDonation.buktiTransferRef || '',
        keterangan: initialDonation.keterangan || '',
        employees: donorObj?.employees ? donorObj.employees.map((e) => ({ ...e })) : null,
      };
    }

    const firstDonor = donors[0] || {};
    const seqNum = donations.length + 1;
    const utkSeq = 607 + seqNum;
    const kwSeq = 24600 + seqNum;
    return {
      id: `TRX-2026-${String(seqNum).padStart(3, '0')}`,
      utkNo: `${utkSeq}/PP/YLGN-OTA/VII/2026`,
      kuitansiNo: `${kwSeq}/BDH/PP/VII/2026`,
      donorCanonicalId: firstDonor.canonicalId || 'OTA-IND-001',
      donorNama: firstDonor.nama || '',
      kodeAlokasi: firstDonor.kodeAlokasi || 'DON26',
      tanggal: new Date().toISOString().split('T')[0],
      tier: 'SD',
      bucket: 'RESTRICTED_AID',
      grossNominal: 2500000,
      verifikasiKeuangan: 'Menunggu Verifikasi Keuangan',
      verifikatorKeuangan: 'Divisi Keuangan GNOTA',
      tglVerifikasiKeuangan: '',
      buktiTransferRef: '',
      keterangan: `Donasi Bantuan Anak Asuh ${tahunAjaran}`,
      employees: firstDonor.employees ? firstDonor.employees.map((e) => ({ ...e })) : null,
    };
  };

  const [initialSnap, setInitialSnap] = useState(buildInitial);
  const [form, setForm] = useState(buildInitial);
  const [editingEmp, setEditingEmp] = useState(null);

  useEffect(() => {
    if (isOpen) {
      const snap = buildInitial();
      setInitialSnap(snap);
      setForm(snap);
      setEditingEmp(null);
    }
  }, [isOpen, mode, initialDonation]);

  const handleSelectDonor = (canonicalId) => {
    const found = donors.find((d) => d.canonicalId === canonicalId);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      donorCanonicalId: found.canonicalId,
      donorNama: found.nama,
      kodeAlokasi: found.kodeAlokasi,
      employees: found.employees ? found.employees.map((e) => ({ ...e })) : null,
    }));
  };

  const split = useMemo(
    () => calculateDonationSplit(form.grossNominal, form.tier, form.bucket, tahunAjaran),
    [form.grossNominal, form.tier, form.bucket, tahunAjaran]
  );

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const canProceed = Boolean(form.donorNama.trim() && form.kodeAlokasi.trim() && Number(form.grossNominal) > 0);

  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'donorNama', label: 'Nama OTA / Donatur' },
        { key: 'kodeAlokasi', label: 'Kode Alokasi' },
        { key: 'tier', label: 'Peruntukan Jenjang' },
        { key: 'bucket', label: 'Kantong Dana' },
        { key: 'grossNominal', label: 'Nominal Bruto Transfer', type: 'currency' },
        { key: 'verifikasiKeuangan', label: 'Status Verifikasi Keuangan' },
        { key: 'buktiTransferRef', label: 'Ref Mutasi Rekening' },
        { key: 'keterangan', label: 'Keterangan Donasi' },
      ]),
    [initialSnap, form]
  );

  const handleSave = () => {
    const today = new Date().toISOString().split('T')[0];
    const isVerified = form.verifikasiKeuangan === 'Terverifikasi Keuangan';
    const record = {
      id: form.id,
      utkNo: form.utkNo,
      kuitansiNo: form.kuitansiNo,
      donorCanonicalId: form.donorCanonicalId,
      donorNama: form.donorNama.trim(),
      kodeAlokasi: form.kodeAlokasi.trim().toUpperCase(),
      tahunAjaran,
      tahap,
      tanggal: form.tanggal,
      tier: form.tier,
      bucket: form.bucket,
      grossNominal: Number(form.grossNominal) || 0,
      unitCount: split.unitCount,
      netAid: split.netAid,
      opsFee: split.opsFee,
      sisaOps: split.sisaOps,
      verifikasiKeuangan: form.verifikasiKeuangan,
      verifikatorKeuangan: isVerified ? form.verifikatorKeuangan || 'Divisi Keuangan GNOTA' : 'Menunggu Divisi Keuangan',
      tglVerifikasiKeuangan: isVerified ? form.tglVerifikasiKeuangan || today : null,
      buktiTransferRef: form.buktiTransferRef.trim() || 'TRF-PENDING',
      keterangan: form.keterangan.trim() || `Donasi ${form.tier} ${tahunAjaran}`,
      status: isVerified ? 'Terverifikasi' : 'Menunggu Verifikasi Keuangan',
    };

    commitDonasiUtk({
      mode,
      donationRecord: record,
      updatedEmployees: form.employees,
      diffSummary: {
        before: mode === 'edit' ? { grossNominal: initialSnap.grossNominal, verifikasiKeuangan: initialSnap.verifikasiKeuangan } : null,
        after: { grossNominal: record.grossNominal, verifikasiKeuangan: record.verifikasiKeuangan, unitCount: record.unitCount },
      },
    });
    onClose();
    if (onOpenPrint) {
      onOpenPrint(record);
    }
  };

  return (
    <>
      <GnotaFormModal
        isOpen={isOpen}
        mode={mode}
        title={mode === 'edit' ? `Edit Donasi & Verifikasi Keuangan — ${form.kuitansiNo}` : 'Input Donasi, Verifikasi Keuangan & UTK/Kuitansi'}
        subtitle="Tim Keuangan memverifikasi dana masuk bank, kemudian Tim Fundraising/Program menerbitkan Surat Ucapan Terima Kasih (UTK) & Kuitansi."
        isDirty={isDirty}
        isPaused={Boolean(editingEmp)}
        canProceedToStep2={canProceed}
        onClose={onClose}
        onConfirmSave={handleSave}
        diffRows={diffRows}
        impactSummary={
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
            <div>
              <div className="text-[#78716C]">No. UTK &amp; Kuitansi</div>
              <div className="font-bold text-[#0E4172] tabular-nums">{form.utkNo}</div>
              <div className="text-[11px] text-[#78716C]">{form.kuitansiNo}</div>
            </div>
            <div>
              <div className="text-[#78716C]">Nominal &amp; Alokasi Unit</div>
              <div className="font-bold text-[#1C1917] tabular-nums">
                {formatRupiah(form.grossNominal)} ({split.unitCount} AA {form.tier})
              </div>
              <div className="text-[11px] text-[#166534] font-semibold">
                Bersih: {formatRupiah(split.netAid)} · Ops+Sisa: {formatRupiah(split.opsFee + split.sisaOps)}
              </div>
            </div>
            <div>
              <div className="text-[#78716C]">Status Tim Keuangan</div>
              <div className="mt-0.5">
                <StatusBadge status={form.verifikasiKeuangan === 'Terverifikasi Keuangan' ? 'verified' : 'warning'}>
                  {form.verifikasiKeuangan}
                </StatusBadge>
              </div>
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-[#1C1917] mb-1">
              Pilih OTA / Donatur Terdaftar <ModifiedTag visible={form.donorCanonicalId !== initialSnap.donorCanonicalId} />
            </label>
            <select
              value={form.donorCanonicalId}
              onChange={(e) => handleSelectDonor(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white"
            >
              {donors.map((d) => (
                <option key={d.canonicalId} value={d.canonicalId}>
                  {d.nama} ({d.kodeAlokasi})
                </option>
              ))}
            </select>
          </div>
          <GnotaInput
            label={<span>Tanggal Transfer Masuk <ModifiedTag visible={form.tanggal !== initialSnap.tanggal} /></span>}
            type="date"
            value={form.tanggal}
            onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
            tabular
          />
          <GnotaInput
            label={<span>Kode Alokasi OTA <ModifiedTag visible={form.kodeAlokasi !== initialSnap.kodeAlokasi} /></span>}
            value={form.kodeAlokasi}
            onChange={(e) => setForm({ ...form, kodeAlokasi: e.target.value.toUpperCase() })}
            tabular
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-[#1C1917] mb-1">
              Peruntukan Jenjang <ModifiedTag visible={form.tier !== initialSnap.tier} />
            </label>
            <select
              value={form.tier}
              onChange={(e) => setForm({ ...form, tier: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white"
            >
              <option value="SD">SD / Sederajat (Bruto Rp 250k / Bersih 225k)</option>
              <option value="SMP">SMP / Sederajat (Bruto Rp 300k / Bersih 275k)</option>
              <option value="SMA">SMA / SMK (Bruto Rp 450k / Bersih 425k)</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#1C1917] mb-1">
              Kantong Dana <ModifiedTag visible={form.bucket !== initialSnap.bucket} />
            </label>
            <select
              value={form.bucket}
              onChange={(e) => setForm({ ...form, bucket: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white"
            >
              <option value="RESTRICTED_AID">{BUCKET_LABELS.RESTRICTED_AID.short}</option>
              {featureFlags.enableZakatAndGeneral && (
                <>
                  <option value="ZAKAT">{BUCKET_LABELS.ZAKAT.short} (0% Ops)</option>
                  <option value="DONASI_UMUM">{BUCKET_LABELS.DONASI_UMUM.short}</option>
                </>
              )}
            </select>
          </div>
          <GnotaInput
            label={<span>Jumlah Donasi (Rp) <ModifiedTag visible={Number(form.grossNominal) !== Number(initialSnap.grossNominal)} /></span>}
            type="number"
            value={form.grossNominal}
            onChange={(e) => setForm({ ...form, grossNominal: Number(e.target.value) })}
            tabular
          />
        </div>

        <div className="px-3 py-2.5 bg-[#EEF4FA] border border-[#C6DAEC] rounded-[6px] text-[11.5px] space-y-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold text-[#0E4172]">
              Otomatisasi 5 Kantong ({tahunAjaran}) · {split.unitCount} Anak Asuh ({form.tier})
            </span>
            <span className="font-semibold text-[#166534] tabular-nums">
              Net AA: {formatRupiah(split.netAid)} | Ops: {formatRupiah(split.opsFee)} | Sisa Ops: {formatRupiah(split.sisaOps)}
            </span>
          </div>
          <div className="text-[#57534E] italic">Terbilang: {terbilangRupiah(form.grossNominal)}</div>
        </div>

        {/* Panel Verifikasi Tim Keuangan */}
        <div className="border border-[#E6E2D8] rounded-[6px] p-3 bg-[#FAF8F3] space-y-3">
          <div className="flex items-center gap-2 text-[12px] font-bold text-[#1C1917]">
            <ShieldCheck className="w-4 h-4 text-[#0E4172]" />
            Verifikasi Dana Masuk (Tim Keuangan) &amp; Keterangan Donasi
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-[#1C1917] mb-1">
                Status Dana Masuk <ModifiedTag visible={form.verifikasiKeuangan !== initialSnap.verifikasiKeuangan} />
              </label>
              <select
                value={form.verifikasiKeuangan}
                onChange={(e) => setForm({ ...form, verifikasiKeuangan: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white font-semibold"
              >
                <option value="Menunggu Verifikasi Keuangan">Menunggu Verifikasi Keuangan</option>
                <option value="Terverifikasi Keuangan">Terverifikasi Keuangan (Dana Sudah Masuk Rekening)</option>
              </select>
            </div>
            <GnotaInput
              label={<span>No. Referensi Mutasi Rekening <ModifiedTag visible={form.buktiTransferRef !== initialSnap.buktiTransferRef} /></span>}
              value={form.buktiTransferRef}
              onChange={(e) => setForm({ ...form, buktiTransferRef: e.target.value })}
              placeholder="MUTASI-BCA-2026xxxx"
              tabular
            />
            <GnotaInput
              label="Nama Verifikator Keuangan"
              value={form.verifikatorKeuangan}
              onChange={(e) => setForm({ ...form, verifikatorKeuangan: e.target.value })}
              placeholder="Divisi Keuangan GNOTA"
            />
          </div>
          <GnotaInput
            label={<span>Keterangan / Catatan Donasi <ModifiedTag visible={form.keterangan !== initialSnap.keterangan} /></span>}
            value={form.keterangan}
            onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            placeholder="Keterangan peruntukan program, akad, atau catatan pengiriman UTK/Kuitansi"
          />
        </div>

        {/* Sub-Pool Karyawan Payroll */}
        {Array.isArray(form.employees) && (
          <div className="border border-[#E6E2D8] rounded-[6px] overflow-hidden">
            <div className="px-3 py-2 bg-[#FAF8F3] border-b border-[#E6E2D8] flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-[#1C1917] text-[11.5px]">
                <Users className="w-3.5 h-3.5 text-[#0E4172]" />
                Rincian Sub-Pool Payroll OTA ({form.employees.length} pool)
              </div>
              <GnotaButton
                size="xs"
                variant="secondary"
                onClick={() =>
                  setEditingEmp({
                    isNew: true,
                    id: `EMP-${Date.now().toString().slice(-3)}`,
                    nama: '',
                    subPool: 'REGULER',
                    nominal: 300000,
                    unitCount: 1,
                    tier: form.tier,
                  })
                }
              >
                <Plus className="w-3 h-3" /> Tambah Pool
              </GnotaButton>
            </div>
            <div className="p-2 text-[11px] divide-y divide-[#ECE8DF]">
              {form.employees.map((emp) => (
                <div key={emp.id} className="py-1.5 px-2 flex items-center justify-between gap-2">
                  <div>
                    <span className="font-semibold text-[#1C1917]">{emp.nama}</span>
                    <span className="ml-2 text-[#78716C]">({emp.subPool} · {emp.unitCount} unit)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold tabular-nums">{formatRupiah(emp.nominal)}</span>
                    <button
                      type="button"
                      onClick={() => setEditingEmp({ ...emp, isNew: false })}
                      className="text-[#0E4172] p-1"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </GnotaFormModal>

      <NestedRowModal
        isOpen={Boolean(editingEmp)}
        title="Input / Edit Sub-Pool Payroll"
        onClose={() => setEditingEmp(null)}
        onSave={() => {
          const { isNew, ...clean } = editingEmp;
          const nextEmps = isNew
            ? [...(form.employees || []), clean]
            : (form.employees || []).map((e) => (e.id === clean.id ? clean : e));
          const sumNom = nextEmps.reduce((s, e) => s + Number(e.nominal || 0), 0);
          setForm((prev) => ({
            ...prev,
            employees: nextEmps,
            grossNominal: sumNom > 0 ? sumNom : prev.grossNominal,
          }));
          setEditingEmp(null);
        }}
      >
        {editingEmp && (
          <div className="space-y-3">
            <GnotaInput
              label="Nama Karyawan / Sub-Pool"
              value={editingEmp.nama}
              onChange={(e) => setEditingEmp({ ...editingEmp, nama: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Status Pool</label>
                <select
                  value={editingEmp.subPool}
                  onChange={(e) => setEditingEmp({ ...editingEmp, subPool: e.target.value })}
                  className="w-full px-2 py-1.5 border border-[#ECE8DF] rounded-[4px]"
                >
                  <option value="REGULER">REGULER</option>
                  <option value="RESIGN">RESIGN</option>
                  <option value="10_UP">10 UP</option>
                </select>
              </div>
              <GnotaInput
                label="Nominal (Rp)"
                type="number"
                value={editingEmp.nominal}
                onChange={(e) => setEditingEmp({ ...editingEmp, nominal: Number(e.target.value) })}
                tabular
              />
            </div>
          </div>
        )}
      </NestedRowModal>
    </>
  );
}
