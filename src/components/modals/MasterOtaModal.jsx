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
        kodeAlokasi: initialDonor.kodeAlokasi || '',
        totalKomitmen: initialDonor.totalKomitmen || 0,
        employees: initialDonor.employees ? initialDonor.employees.map((e) => ({ ...e })) : [],
      };
    }
    const seq = String(donors.length + 1).padStart(3, '0');
    return {
      canonicalId: `OTA-IND-${seq}`,
      nama: '',
      kategori: 'INDIVIDU',
      pic: '',
      email: '',
      telepon: '',
      alamat: '',
      kota: '',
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
              <div className="text-[#64748b]">ID &amp; Kode Alokasi</div>
              <div className="font-bold text-[#0059a4] tabular-nums">{form.canonicalId} · {form.kodeAlokasi || '—'}</div>
            </div>
            <div>
              <div className="text-[#64748b]">Nama &amp; Kategori</div>
              <div className="font-bold text-[#1e293b]">{form.nama || '—'} ({form.kategori})</div>
            </div>
            <div>
              <div className="text-[#64748b]">Kontak &amp; Alamat</div>
              <div className="font-medium text-[#1e293b]">{form.telepon} · {form.email}</div>
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <GnotaInput label="Canonical Donor ID" value={form.canonicalId} disabled tabular />
          <div>
            <label className="block font-semibold text-[#1e293b] mb-1">
              Kategori Donatur / OTA <ModifiedTag visible={form.kategori !== initialSnap.kategori} />
            </label>
            <select
              value={form.kategori}
              onChange={(e) => handleCategoryChange(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
            >
              <option value="INDIVIDU">OTA Perorangan (Individu)</option>
              <option value="CSR_LANGSUNG">OTA Perusahaan / Badan (CSR Langsung)</option>
              <option value="PAYROLL_UMBRELLA">OTA Payroll Karyawan (Kolektif Korporasi)</option>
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

        <GnotaInput
          label={<span>Alamat Lengkap OTA (Untuk Kuitansi &amp; Korespondensi) <ModifiedTag visible={form.alamat !== initialSnap.alamat} /></span>}
          value={form.alamat}
          onChange={(e) => setForm({ ...form, alamat: e.target.value })}
          placeholder="Jl. Contoh Raya No. 12, Kel. Kebayoran..."
        />

        {form.kategori === 'PAYROLL_UMBRELLA' && (
          <div className="border border-[#e5e7eb] rounded-[8px] overflow-hidden">
            <div className="px-3 py-2 bg-[#f8fafc] border-b border-[#e5e7eb] flex items-center justify-between">
              <span className="font-bold text-[#1e293b]">Sub-Pool Karyawan Kolektif (REGULER / RESIGN / 10_UP)</span>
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
                <div className="text-[#64748b] p-2">Belum ada sub-pool terdaftar (opsional).</div>
              ) : (
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-[#e2e8f0]">
                    {form.employees.map((e) => (
                      <tr key={e.id}>
                        <td className="py-1.5 px-2 font-medium">{e.nama}</td>
                        <td className="py-1.5 px-2"><StatusBadge status="info">{e.subPool}</StatusBadge></td>
                        <td className="py-1.5 px-2 text-right tabular-nums font-bold">{formatRupiah(e.nominal)}</td>
                        <td className="py-1.5 px-2 text-right">
                          <button type="button" onClick={() => setEditingEmp({ ...e, isNew: false })} className="text-[#0059a4] p-1">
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
                  className="w-full px-2 py-1.5 border border-[#e2e8f0] rounded-[4px]"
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
