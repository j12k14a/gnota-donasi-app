import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateDonationSplit, formatRupiah } from '../../utils/gnotaMath';
import GnotaFormModal, { NestedRowModal } from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaButton, GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';
import { Edit3, Plus } from 'lucide-react';

export default function DonasiUtkModal({ isOpen, mode = 'create', initialDonation = null, onClose, onOpenPrint }) {
  const { donors, donations, tahunAjaran, tahap, commitDonasiUtk } = useApp();

  const buildInitial = () => {
    if (mode === 'edit' && initialDonation) {
      const donor = donors.find((d) => d.canonicalId === initialDonation.donorCanonicalId);
      return {
        donorCanonicalId: initialDonation.donorCanonicalId,
        tier: initialDonation.tier,
        bucket: initialDonation.bucket,
        grossNominal: initialDonation.grossNominal,
        tanggal: initialDonation.tanggal,
        kodeAlokasi: initialDonation.kodeAlokasi,
        employees: donor?.employees ? donor.employees.map((e) => ({ ...e })) : [],
      };
    }
    const defaultDonor = donors[0];
    return {
      donorCanonicalId: defaultDonor?.canonicalId || 'OTA-PAY-001',
      tier: 'SD',
      bucket: 'RESTRICTED_AID',
      grossNominal: 2500000,
      tanggal: '2026-08-12',
      kodeAlokasi: defaultDonor?.kodeAlokasi || 'GFSL26',
      employees: defaultDonor?.employees ? defaultDonor.employees.map((e) => ({ ...e })) : [],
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

  const selectedDonor = donors.find((d) => d.canonicalId === form.donorCanonicalId);
  const split = useMemo(
    () => calculateDonationSplit(form.grossNominal, form.tier, form.bucket, tahunAjaran),
    [form.grossNominal, form.tier, form.bucket, tahunAjaran]
  );

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'donorCanonicalId', label: 'Canonical Donor ID' },
        { key: 'tier', label: 'Jenjang Target' },
        { key: 'bucket', label: 'Kantong Dana' },
        { key: 'grossNominal', label: 'Nominal Bruto Transfer', type: 'currency' },
        { key: 'tanggal', label: 'Tanggal Transfer' },
        { key: 'employees', label: 'Payroll Umbrella Sub-Pools', type: 'array', itemNoun: 'pool' },
      ]),
    [initialSnap, form]
  );

  const handleDonorChange = (id) => {
    const dn = donors.find((d) => d.canonicalId === id);
    setForm((prev) => ({
      ...prev,
      donorCanonicalId: id,
      kodeAlokasi: dn?.kodeAlokasi || prev.kodeAlokasi,
      employees: dn?.employees ? dn.employees.map((e) => ({ ...e })) : [],
    }));
  };

  const handleSave = () => {
    const seq = String(donations.length + 1).padStart(3, '0');
    const record = {
      id: mode === 'edit' && initialDonation ? initialDonation.id : `TRX-2026-${seq}`,
      utkNo: mode === 'edit' && initialDonation ? initialDonation.utkNo : `UTK/2026/08/${seq}`,
      kuitansiNo: mode === 'edit' && initialDonation ? initialDonation.kuitansiNo : `KWT/GNOTA/2026/${seq}`,
      donorCanonicalId: form.donorCanonicalId,
      donorNama: selectedDonor?.nama || 'Donatur GNOTA',
      kodeAlokasi: form.kodeAlokasi,
      tahunAjaran,
      tahap,
      tanggal: form.tanggal,
      tier: form.tier,
      bucket: form.bucket,
      grossNominal: Number(form.grossNominal),
      unitCount: split.unitCount,
      netAid: split.netAid,
      opsFee: split.opsFee,
      sisaOps: split.sisaOps,
      status: 'Terverifikasi',
    };
    commitDonasiUtk({
      mode,
      donationRecord: record,
      updatedEmployees: selectedDonor?.kategori === 'PAYROLL_UMBRELLA' ? form.employees : null,
      diffSummary: {
        before: mode === 'edit' ? { grossNominal: initialSnap.grossNominal, bucket: initialSnap.bucket } : null,
        after: { grossNominal: record.grossNominal, bucket: record.bucket, unitCount: record.unitCount },
      },
    });
    if (onOpenPrint) onOpenPrint(record);
    onClose();
  };

  return (
    <>
      <GnotaFormModal
        isOpen={isOpen}
        mode={mode}
        title={
          mode === 'edit'
            ? `Edit Penerimaan Dana — ${initialDonation?.kuitansiNo}`
            : 'Catat Penerimaan Donasi, Surat UTK & Kuitansi'
        }
        subtitle="Segregasi otomatis ke 5 Kantong Dana dengan isolasi Zakat (0% Ops) dan Sisa Dana ke Operasional."
        isDirty={isDirty}
        isPaused={Boolean(editingEmp)}
        canProceedToStep2={Number(form.grossNominal) > 0}
        onClose={onClose}
        onConfirmSave={handleSave}
        diffRows={diffRows}
        impactSummary={
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
            <div>
              <div className="text-[#64748b]">Unit Anak Asuh ({form.tier})</div>
              <div className="text-[14px] font-bold text-[#1e293b]">{split.unitCount} Anak</div>
            </div>
            <div>
              <div className="text-[#64748b]">Net Aid ({form.bucket})</div>
              <div className="text-[14px] font-bold text-[#15803d]">{formatRupiah(split.netAid)}</div>
            </div>
            <div>
              <div className="text-[#64748b]">Kantong 2: Operasional</div>
              <div className="text-[14px] font-bold text-[#1e293b]">{formatRupiah(split.opsFee)}</div>
            </div>
            <div>
              <div className="text-[#64748b]">Kantong 5: Sisa ke Ops</div>
              <div className="text-[14px] font-bold text-[#0059a4]">{formatRupiah(split.sisaOps)}</div>
            </div>
          </div>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block font-semibold text-[#1e293b] mb-1">
              Orang Tua Asuh (Canonical Donor ID) <ModifiedTag visible={form.donorCanonicalId !== initialSnap.donorCanonicalId} />
            </label>
            <select
              value={form.donorCanonicalId}
              onChange={(e) => handleDonorChange(e.target.value)}
              className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
            >
              {donors.map((d) => (
                <option key={d.canonicalId} value={d.canonicalId}>
                  {d.canonicalId} — {d.nama}
                </option>
              ))}
            </select>
          </div>
          <GnotaInput
            label={<span>Tanggal Transfer <ModifiedTag visible={form.tanggal !== initialSnap.tanggal} /></span>}
            type="date"
            value={form.tanggal}
            onChange={(e) => setForm({ ...form, tanggal: e.target.value })}
            tabular
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-[#1e293b] mb-1">
              Jenjang <ModifiedTag visible={form.tier !== initialSnap.tier} />
            </label>
            <select
              value={form.tier}
              onChange={(e) => setForm({ ...form, tier: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
            >
              <option value="SD">SD (225k + 25k)</option>
              <option value="SMP">SMP (275k + 25k)</option>
              <option value="SMA">SMA (425k + 25k)</option>
            </select>
          </div>
          <div>
            <label className="block font-semibold text-[#1e293b] mb-1">
              Kantong Dana <ModifiedTag visible={form.bucket !== initialSnap.bucket} />
            </label>
            <select
              value={form.bucket}
              onChange={(e) => setForm({ ...form, bucket: e.target.value })}
              className="w-full px-2.5 py-1.5 border border-[#e2e8f0] rounded-[4px] bg-white"
            >
              <option value="RESTRICTED_AID">1. Restricted Student Aid</option>
              <option value="ZAKAT">3. Zakat (0% Ops Lock)</option>
              <option value="DONASI_UMUM">4. Donasi Umum</option>
            </select>
          </div>
          <GnotaInput
            label={<span>Nominal Bruto (IDR) <ModifiedTag visible={Number(form.grossNominal) !== Number(initialSnap.grossNominal)} /></span>}
            type="number"
            value={form.grossNominal}
            onChange={(e) => setForm({ ...form, grossNominal: Number(e.target.value) })}
            tabular
          />
        </div>

        {/* Corporate Payroll Umbrella Sub-Pool Table */}
        {selectedDonor?.kategori === 'PAYROLL_UMBRELLA' && (
          <div className="border border-[#e5e7eb] rounded-[8px] overflow-hidden">
            <div className="px-3 py-2 bg-[#f8fafc] border-b border-[#e5e7eb] flex items-center justify-between">
              <span className="font-bold text-[#1e293b]">
                Rincian Sub-Pool Payroll Karyawan (`REGULER`, `RESIGN`, `10_UP`)
              </span>
              <GnotaButton
                size="xs"
                variant="secondary"
                onClick={() =>
                  setEditingEmp({
                    isNew: true,
                    id: `EMP-${Date.now().toString().slice(-3)}`,
                    nama: '',
                    subPool: 'RESIGN',
                    nominal: 300000,
                    unitCount: 1,
                    tier: form.tier,
                  })
                }
              >
                <Plus className="w-3 h-3" /> Tambah Sub-Pool
              </GnotaButton>
            </div>
            <table className="w-full text-left border-collapse text-[11px]">
              <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
                <tr>
                  <th className="py-1.5 px-3">Nama Pool / Karyawan</th>
                  <th className="py-1.5 px-3">Sub-Pool</th>
                  <th className="py-1.5 px-3 text-right">Nominal</th>
                  <th className="py-1.5 px-3 text-center">Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e2e8f0] tabular-nums">
                {form.employees.map((emp) => (
                  <tr key={emp.id}>
                    <td className="py-1.5 px-3 font-medium">{emp.nama}</td>
                    <td className="py-1.5 px-3">
                      <StatusBadge status={emp.subPool === 'RESIGN' ? 'warning' : 'info'}>{emp.subPool}</StatusBadge>
                    </td>
                    <td className="py-1.5 px-3 text-right font-semibold">{formatRupiah(emp.nominal)}</td>
                    <td className="py-1.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setEditingEmp({ ...emp, isNew: false })}
                        className="p-1 text-[#0059a4] hover:bg-[#e0effe] rounded-[4px]"
                        aria-label={`Edit ${emp.nama}`}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GnotaFormModal>

      {/* Nested Row Sub-Modal for Payroll Employee / Sub-Pool */}
      <NestedRowModal
        isOpen={Boolean(editingEmp)}
        title={editingEmp?.isNew ? 'Tambah Baris Sub-Pool Payroll' : `Edit Baris Payroll — ${editingEmp?.nama || ''}`}
        onClose={() => setEditingEmp(null)}
        onSave={() => {
          const { isNew, ...clean } = editingEmp;
          setForm((prev) => ({
            ...prev,
            employees: isNew
              ? [...prev.employees, clean]
              : prev.employees.map((e) => (e.id === clean.id ? clean : e)),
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
                <label className="block font-semibold mb-1">Kategori Sub-Pool</label>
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
                label="Nominal Kontribusi (IDR)"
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
