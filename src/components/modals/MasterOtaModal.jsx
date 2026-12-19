import React, { useState, useEffect, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import GnotaFormModal, { NestedRowModal } from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaButton, GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { formatRupiah } from '../../utils/gnotaMath';
import { Plus, Edit3 } from 'lucide-react';

export default function MasterOtaModal({ isOpen, mode = 'create', initialDonor = null, onClose }) {
  const { donors, commitMasterOta } = useApp();

  const buildInitial = () => {
    if (mode === 'edit' && initialDonor) {
      return {
        canonicalId: initialDonor.canonicalId,
        nama: initialDonor.nama || '',
        kategori: initialDonor.kategori || 'INDIVIDU',
        pic: initialDonor.pic || '',
        email: initialDonor.email || '',
        telepon: initialDonor.telepon || '',
        alamat: initialDonor.alamat || '',
        kota: initialDonor.kota || '',
        wilayah: initialDonor.wilayah || initialDonor.kota || '',
        catatan: initialDonor.catatan || '',
        kodeAlokasi: initialDonor.kodeAlokasi || '',
        totalKomitmen: initialDonor.totalKomitmen || 0,
        employees: initialDonor.employees ? initialDonor.employees.map((e) => ({ ...e })) : [],
      };
    }
    const seq = String(donors.length + 1).padStart(3, '0');
    return {
      canonicalId: `OTA-IND-${seq}`,
      nama: '',
      kategori: 'PERORANGAN',
      pic: '',
      email: '',
      telepon: '',
      alamat: '',
      kota: '',
      wilayah: '',
      catatan: '',
      kodeAlokasi: `OTA26${seq}`,
      totalKomitmen: 0,
      employees: [],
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
  }, [isOpen, mode, initialDonor]);

  const handleCategoryChange = (kategori) => {
    if (mode === 'create') {
      const prefix = kategori === 'PAYROLL_UMBRELLA' ? 'OTA-PAY' : kategori === 'CSR_LANGSUNG' ? 'OTA-CSR' : 'OTA-IND';
      const seq = String(donors.length + 1).padStart(3, '0');
      setForm((prev) => ({
        ...prev,
        kategori,
        canonicalId: `${prefix}-${seq}`,
      }));
    } else {
      setForm((prev) => ({ ...prev, kategori }));
    }
  };

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const canProceed = Boolean(form.nama.trim() && form.email.trim() && form.telepon.trim() && form.kodeAlokasi.trim());

  // PRD FR-02: Peringatan duplikat nama / email / telepon OTA
  const duplicateCandidates = useMemo(() => {
    const cleanName = form.nama.trim().toLowerCase();
    const cleanEmail = form.email.trim().toLowerCase();
    const cleanPhone = form.telepon.replace(/\D/g, '');
    return donors.filter((d) => {
      if (d.canonicalId === form.canonicalId) return false;
      const sameName = cleanName.length >= 3 && d.nama.toLowerCase() === cleanName;
      const sameEmail = cleanEmail.length >= 5 && (d.email || '').toLowerCase() === cleanEmail;
      const samePhone = cleanPhone.length >= 8 && (d.telepon || '').replace(/\D/g, '') === cleanPhone;
      return sameName || sameEmail || samePhone;
    });
  }, [donors, form.canonicalId, form.nama, form.email, form.telepon]);

  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'nama', label: 'Nama OTA / Perusahaan' },
        { key: 'kategori', label: 'Kategori OTA' },
        { key: 'pic', label: 'PIC / Kontak Utama' },
        { key: 'email', label: 'Email Resmi' },
        { key: 'telepon', label: 'Nomor Telepon / WA' },
        { key: 'alamat', label: 'Alamat Lengkap' },
        { key: 'kota', label: 'Kota / Wilayah' },
        { key: 'kodeAlokasi', label: 'Kode Alokasi' },
      ]),
    [initialSnap, form]
  );

  const handleSave = () => {
    const record = {
      canonicalId: form.canonicalId,
      nama: form.nama.trim(),
      kategori: form.kategori,
      pic: form.pic.trim() || form.nama.trim(),
      email: form.email.trim(),
      telepon: form.telepon.trim(),
      alamat: form.alamat.trim() || '—',
      kota: form.kota.trim() || 'Jakarta',
      wilayah: form.wilayah.trim() || form.kota.trim() || 'DKI Jakarta',
      catatan: form.catatan.trim(),
      kodeAlokasi: form.kodeAlokasi.trim().toUpperCase(),
      totalKomitmen: Number(form.totalKomitmen) || 0,
      ...(form.kategori === 'PAYROLL_UMBRELLA' ? { employees: form.employees } : {}),
    };

    commitMasterOta({
      mode,
      donorRecord: record,
      diffSummary: {
        before: mode === 'edit' ? { nama: initialSnap.nama, email: initialSnap.email, telepon: initialSnap.telepon } : null,
        after: { nama: record.nama, email: record.email, telepon: record.telepon, kodeAlokasi: record.kodeAlokasi },
      },
    });
    onClose();
  };

  return (
    <>
      <GnotaFormModal
        isOpen={isOpen}
        mode={mode}
        title={mode === 'edit' ? `Edit Profil OTA — ${form.canonicalId}` : 'Stage 1 — Input Master Orang Tua Asuh (OTA) / Donatur'}
        subtitle="Pencatatan identitas donatur oleh Tim Fundraising (Nama, Email, Telepon/WA, Alamat, Kategori & Kode Alokasi)."
        isDirty={isDirty}
        isPaused={Boolean(editingEmp)}
        canProceedToStep2={canProceed}
        onClose={onClose}
        onConfirmSave={handleSave}
        diffRows={diffRows}
        impactSummary={
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
            <div>
              <div className="text-[#78716C]">ID &amp; Kode Alokasi</div>
              <div className="font-bold text-[#0E4172] tabular-nums">{form.canonicalId} · {form.kodeAlokasi || '—'}</div>
            </div>
            <div>
              <div className="text-[#78716C]">Nama &amp; Kategori</div>
              <div className="font-bold text-[#1C1917]">{form.nama || '—'} ({form.kategori})</div>
            </div>
            <div>
              <div className="text-[#78716C]">Kontak &amp; Alamat</div>
              <div className="font-medium text-[#1C1917]">{form.telepon} · {form.email}</div>
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GnotaInput label="Canonical Donor ID" value={form.canonicalId} disabled tabular />
          <div>
            <label className="block font-semibold text-[#1C1917] mb-1">
              Kategori Donatur / OTA <ModifiedTag visible={form.kategori !== initialSnap.kategori} />
            </label>
            <select
              value={form.kategori}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#ECE8DF] rounded-[4px] bg-white"
            >
              <option value="PERORANGAN">Perorangan (Individu)</option>
              <option value="INDIVIDU">Perorangan (Individu — Legacy)</option>
              <option value="PERUSAHAAN">Perusahaan</option>
              <option value="BADAN_ORGANISASI">Badan / Organisasi</option>
              <option value="CSR_LANGSUNG">Perusahaan / CSR Langsung</option>
              <option value="PAYROLL_UMBRELLA">Perusahaan — Payroll Karyawan</option>
            </select>
          </div>
          <GnotaInput
            label={<span>Kode Alokasi OTA <ModifiedTag visible={form.kodeAlokasi !== initialSnap.kodeAlokasi} /></span>}
            value={form.kodeAlokasi}
            onChange={(e) => setForm({ ...form, kodeAlokasi: e.target.value.toUpperCase() })}
            placeholder="Misal: GFSL26 / T1SL26"
            tabular
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <GnotaInput
            label={<span>Nama Lengkap OTA / Perusahaan <ModifiedTag visible={form.nama !== initialSnap.nama} /></span>}
            value={form.nama}
            onChange={(e) => setForm({ ...form, nama: e.target.value })}
            placeholder="Contoh: Ibu Rina / PT Makmur Jaya"
          />
          <GnotaInput
            label={<span>Nama PIC / Kontak Utama <ModifiedTag visible={form.pic !== initialSnap.pic} /></span>}
            value={form.pic}
            onChange={(e) => setForm({ ...form, pic: e.target.value })}
            placeholder="Jika perusahaan, isi nama PIC HR/CSR"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GnotaInput
            label={<span>Email (Untuk Kirim UTK &amp; LIAA) <ModifiedTag visible={form.email !== initialSnap.email} /></span>}
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="nama@email.com"
          />
          <GnotaInput
            label={<span>Nomor HP / WhatsApp <ModifiedTag visible={form.telepon !== initialSnap.telepon} /></span>}
            value={form.telepon}
            onChange={(e) => setForm({ ...form, telepon: e.target.value })}
            placeholder="0812-xxxx-xxxx"
            tabular
          />
          <GnotaInput
            label={<span>Kota / Kabupaten <ModifiedTag visible={form.kota !== initialSnap.kota} /></span>}
            value={form.kota}
            onChange={(e) => setForm({ ...form, kota: e.target.value })}
            placeholder="Jakarta Selatan"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <GnotaInput
            label={<span>Alamat Lengkap OTA (Untuk Kuitansi &amp; Korespondensi) <ModifiedTag visible={form.alamat !== initialSnap.alamat} /></span>}
            value={form.alamat}
            onChange={(e) => setForm({ ...form, alamat: e.target.value })}
            placeholder="Jl. Contoh Raya No. 12, Kel. Kebayoran..."
          />
          <GnotaInput
            label="Wilayah / Catatan Khusus OTA"
            value={form.catatan}
            onChange={(e) => setForm({ ...form, catatan: e.target.value })}
            placeholder="Misal: Preferensi wilayah 3T / catatan korespondensi"
          />
        </div>

        {duplicateCandidates.length > 0 && (
          <div className="p-3 rounded-[8px] bg-[#FDF6E9] border border-[#EED3A7] text-[#9A5B13] text-[12px]">
            <div className="font-bold">Peringatan Kemungkinan Duplikat OTA (FR-02)</div>
            <div className="mt-0.5">
              Ditemukan kesamaan nama/email/telepon dengan:{' '}
              {duplicateCandidates.map((c) => `${c.nama} (${c.canonicalId})`).join(', ')}.
            </div>
          </div>
        )}

        {form.kategori === 'PAYROLL_UMBRELLA' && (
          <div className="border border-[#E6E2D8] rounded-[8px] overflow-hidden">
            <div className="px-3 py-2 bg-[#FAF8F3] border-b border-[#E6E2D8] flex items-center justify-between">
              <span className="font-bold text-[#1C1917]">Sub-Pool Karyawan Kolektif (REGULER / RESIGN / 10_UP)</span>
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
                    tier: 'SMP',
                  })
                }
              >
                <Plus className="w-3 h-3" /> Tambah Sub-Pool
              </GnotaButton>
            </div>
            <div className="p-2 text-[11px]">
              {form.employees.length === 0 ? (
                <div className="text-[#78716C] p-2">Belum ada sub-pool terdaftar (opsional).</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-[#ECE8DF]">
                    {form.employees.map((e) => (
                      <tr key={e.id}>
                        <td className="py-1.5 px-2 font-medium">{e.nama}</td>
                        <td className="py-1.5 px-2"><StatusBadge status="info">{e.subPool}</StatusBadge></td>
                        <td className="py-1.5 px-2 text-right tabular-nums font-bold">{formatRupiah(e.nominal)}</td>
                        <td className="py-1.5 px-2 text-right">
                          <button type="button" onClick={() => setEditingEmp({ ...e, isNew: false })} className="text-[#0E4172] p-1">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </GnotaFormModal>

      <NestedRowModal
        isOpen={Boolean(editingEmp)}
        title="Input / Edit Sub-Pool Payroll OTA"
        onClose={() => setEditingEmp(null)}
        onSave={() => {
          const { isNew, ...clean } = editingEmp;
          setForm((prev) => ({
            ...prev,
            employees: isNew ? [...prev.employees, clean] : prev.employees.map((e) => (e.id === clean.id ? clean : e)),
          }));
          setEditingEmp(null);
        }}
      >
        {editingEmp && (
          <div className="space-y-3">
            <GnotaInput
              label="Nama Karyawan / Pool"
              value={editingEmp.nama}
              onChange={(e) => setEditingEmp({ ...editingEmp, nama: e.target.value })}
            />
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Sub-Pool</label>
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
