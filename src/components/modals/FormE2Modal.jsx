import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { calculateE2Realization, formatRupiah } from '../../utils/gnotaMath';
import GnotaFormModal from '../ui/GnotaFormModal';
import { ModifiedTag, computeFieldDiffs } from '../ui/FieldDiffHelper';
import { GnotaInput, StatusBadge } from '../ui/GnotaPrimitives';

export default function FormE2Modal({ isOpen, initialE2 = null, onClose }) {
  const { students, tahunAjaran, commitFormE2 } = useApp();

  const buildInitial = () => {
    if (!initialE2) {
      return { returnedCount: 0, signedE2Pdf: '', checklistNotes: '' };
    }
    return {
      returnedCount: initialE2.returnedCount || 0,
      signedE2Pdf: initialE2.signedE2Pdf || `FORM_E2_${initialE2.schoolNpsn}_SIGNED.pdf`,
      checklistNotes: 'Tanda terima lengkap diverifikasi sekolah.',
    };
  };

  const [initialSnap, setInitialSnap] = useState(buildInitial);
  const [form, setForm] = useState(buildInitial);
  const [studentStates, setStudentStates] = useState({});

  useEffect(() => {
    if (isOpen && initialE2) {
      const snap = buildInitial();
      setInitialSnap(snap);
      setForm(snap);
      const schoolKids = students.filter((s) => s.schoolNpsn === initialE2.schoolNpsn);
      const map = {};
      schoolKids.forEach((k) => {
        map[k.id] = k.e2Status === 'Belum Diambil' ? 'Retur/Tidak Diambil' : 'Diterima Lengkap';
      });
      setStudentStates(map);
    }
  }, [isOpen, initialE2]);

  const realization = useMemo(
    () =>
      calculateE2Realization(
        initialE2?.totalStudents || 0,
        form.returnedCount,
        initialE2?.tier || 'SD',
        tahunAjaran
      ),
    [initialE2, form.returnedCount, tahunAjaran]
  );

  const isDirty = JSON.stringify(initialSnap) !== JSON.stringify(form);
  const diffRows = useMemo(
    () =>
      computeFieldDiffs(initialSnap, form, [
        { key: 'returnedCount', label: 'Jumlah Paket Retur / Tidak Diambil' },
        { key: 'signedE2Pdf', label: 'Scan PDF Form E-2 Bertanda Tangan' },
        { key: 'checklistNotes', label: 'Catatan Verifikasi Lapangan' },
      ]),
    [initialSnap, form]
  );

  const handleChecklistChange = (studentId, val) => {
    const next = { ...studentStates, [studentId]: val };
    setStudentStates(next);
    const ret = Object.values(next).filter((v) => v === 'Retur/Tidak Diambil').length;
    setForm((prev) => ({ ...prev, returnedCount: ret }));
  };

  const handleSave = () => {
    if (!initialE2) return;
    commitFormE2({
      e2Record: {
        ...initialE2,
        receivedCount: realization.receivedCount,
        returnedCount: realization.returnedCount,
        returnedAmount: realization.returnedAmount,
        signedE2Pdf: form.signedE2Pdf || null,
        status: form.signedE2Pdf.trim() ? 'Terverifikasi' : initialE2.status,
      },
      diffSummary: {
        before: {
          status: initialE2.status,
          returnedCount: initialE2.returnedCount,
          signedE2Pdf: initialE2.signedE2Pdf,
        },
        after: {
          status: form.signedE2Pdf.trim() ? 'Terverifikasi' : initialE2.status,
          returnedCount: realization.returnedCount,
          signedE2Pdf: form.signedE2Pdf,
        },
      },
    });
    onClose();
  };

  const schoolStudents = initialE2
    ? students.filter((s) => s.schoolNpsn === initialE2.schoolNpsn)
    : [];

  return (
    <GnotaFormModal
      isOpen={isOpen && Boolean(initialE2)}
      mode="edit"
      title={`Verifikasi & Monitoring Form E-2 — ${initialE2?.schoolNama || ''}`}
      subtitle={`Memo: ${initialE2?.memoNo || ''} · SLA Pasca-Cair: ${initialE2?.daysElapsed || 0} / 30 Hari`}
      isDirty={isDirty}
      canProceedToStep2={Boolean(form.signedE2Pdf.trim())}
      onClose={onClose}
      onConfirmSave={handleSave}
      diffRows={diffRows}
      impactSummary={
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 tabular-nums">
          <div>
            <div className="text-[#64748b]">Tingkat Realisasi</div>
            <div className="text-[14px] font-bold text-[#15803d]">
              {realization.realizationPct}% ({realization.receivedCount}/{realization.totalStudents} AA)
            </div>
          </div>
          <div>
            <div className="text-[#64748b]">Dana Tersalur Efektif</div>
            <div className="text-[14px] font-bold text-[#1e293b]">{formatRupiah(realization.realizedNetAmount)}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Retur ke Saldo OTA</div>
            <div className="text-[14px] font-bold text-[#b91c1c]">{formatRupiah(realization.returnedAmount)}</div>
          </div>
          <div>
            <div className="text-[#64748b]">Status Surat LIAA</div>
            <div className="text-[14px] font-bold text-[#0059a4]">Terbuka Otomatis</div>
          </div>
        </div>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <GnotaInput
          label={<span>Jumlah Paket Retur / Tidak Diambil <ModifiedTag visible={Number(form.returnedCount) !== Number(initialSnap.returnedCount)} /></span>}
          type="number"
          min={0}
          max={initialE2?.totalStudents || 100}
          value={form.returnedCount}
          onChange={(e) => setForm({ ...form, returnedCount: Number(e.target.value) })}
          tabular
          hint={`Otomatis mengurangi nilai LIAA sebesar ${formatRupiah(realization.returnedAmount)}.`}
        />
        <GnotaInput
          label={<span>Scan PDF Form E-2 Bertanda Tangan <ModifiedTag visible={form.signedE2Pdf !== initialSnap.signedE2Pdf} /></span>}
          value={form.signedE2Pdf}
          onChange={(e) => setForm({ ...form, signedE2Pdf: e.target.value })}
        />
      </div>

      {/* Per-Student Receipt Checklist */}
      <div className="border border-[#e5e7eb] rounded-[8px] overflow-hidden">
        <div className="px-3 py-2 bg-[#f8fafc] border-b border-[#e5e7eb] flex items-center justify-between">
          <span className="font-bold text-[#1e293b]">Checklist Tanda Terima per Anak Asuh</span>
          <StatusBadge status={initialE2?.daysElapsed > 30 ? 'error' : 'info'}>
            SLA {initialE2?.daysElapsed || 0} Hari
          </StatusBadge>
        </div>
        <table className="w-full text-left border-collapse text-[11px]">
          <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
            <tr>
              <th className="py-1.5 px-3">NISN</th>
              <th className="py-1.5 px-3">Nama Anak Asuh</th>
              <th className="py-1.5 px-3">Status Penerimaan Lapangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e2e8f0]">
            {schoolStudents.map((st) => (
              <tr key={st.id}>
                <td className="py-1.5 px-3 tabular-nums">{st.nisn}</td>
                <td className="py-1.5 px-3 font-semibold">{st.nama}</td>
                <td className="py-1.5 px-3">
                  <select
                    value={studentStates[st.id] || 'Diterima Lengkap'}
                    onChange={(e) => handleChecklistChange(st.id, e.target.value)}
                    className="px-2 py-1 border border-[#e2e8f0] rounded-[4px] bg-white"
                  >
                    <option value="Diterima Lengkap">Diterima Lengkap</option>
                    <option value="Koreksi Data">Koreksi Data</option>
                    <option value="Retur/Tidak Diambil">Retur/Tidak Diambil</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </GnotaFormModal>
  );
}
