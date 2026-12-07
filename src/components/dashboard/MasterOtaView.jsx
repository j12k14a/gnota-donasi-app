import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import DonasiUtkModal from '../modals/DonasiUtkModal';
import { ChevronDown, ChevronRight, Building2, User, Edit3 } from 'lucide-react';

export default function MasterOtaView() {
  const { donors, donations } = useApp();
  const [expandedIds, setExpandedIds] = useState({ 'OTA-PAY-001': true });
  const [editDonation, setEditDonation] = useState(null);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-[20px] font-bold text-[#1e293b]">
          Master Data Orang Tua Asuh (Hierarki 3-Tier &amp; Payroll Umbrella)
        </h1>
        <p className="text-[12px] text-[#64748b]">
          Mendukung OTA Individu, CSR Korporasi Langsung, dan Payroll Karyawan Korporasi (termasuk sub-pool RESIGN dan 10 UP).
        </p>
      </div>

      <div className="bg-white border border-[#e5e7eb] rounded-[8px] shadow-1 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px]">
            <thead className="bg-[#f8fafc] border-b border-[#e5e7eb] text-[#64748b]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">Canonical Donor ID</th>
                <th className="py-2.5 px-4 font-semibold">Nama Donatur / Perusahaan</th>
                <th className="py-2.5 px-4 font-semibold">Kategori Hierarki</th>
                <th className="py-2.5 px-4 font-semibold">Kode Alokasi</th>
                <th className="py-2.5 px-4 font-semibold">PIC &amp; Kontak</th>
                <th className="py-2.5 px-4 font-semibold text-right">Total Komitmen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e2e8f0]">
              {donors.map((d) => {
                const hasChildren = Boolean(d.employees && d.employees.length > 0);
                const isOpen = Boolean(expandedIds[d.canonicalId]);
                return (
                  <React.Fragment key={d.canonicalId}>
                    <tr className="hover:bg-[#f0f7ff] transition-colors duration-150">
                      <td className="py-2.5 px-4 tabular-nums font-bold text-[#0059a4]">
                        <div className="flex items-center gap-1.5">
                          {hasChildren ? (
                            <button
                              type="button"
                              onClick={() => toggleExpand(d.canonicalId)}
                              className="p-0.5 rounded-[4px] hover:bg-[#e0effe]"
                              aria-expanded={isOpen}
                              aria-label={`Ekspansi sub-pool ${d.nama}`}
                            >
                              {isOpen ? (
                                <ChevronDown className="w-4 h-4" />
                              ) : (
                                <ChevronRight className="w-4 h-4" />
                              )}
                            </button>
                          ) : (
                            <span className="w-5" />
                          )}
                          <span>{d.canonicalId}</span>
                        </div>
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-[#1e293b] flex items-center gap-2">
                        {d.kategori === 'INDIVIDU' ? (
                          <User className="w-3.5 h-3.5 text-[#64748b]" />
                        ) : (
                          <Building2 className="w-3.5 h-3.5 text-[#0059a4]" />
                        )}
                        <span>{d.nama}</span>
                      </td>
                      <td className="py-2.5 px-4">
                        <StatusBadge status={d.kategori === 'PAYROLL_UMBRELLA' ? 'info' : 'neutral'}>
                          {d.kategori === 'PAYROLL_UMBRELLA'
                            ? 'Payroll Umbrella'
                            : d.kategori === 'CSR_LANGSUNG'
                              ? 'CSR Langsung'
                              : 'Individu'}
                        </StatusBadge>
                      </td>
                      <td className="py-2.5 px-4 tabular-nums font-bold">{d.kodeAlokasi}</td>
                      <td className="py-2.5 px-4">
                        <div>{d.pic}</div>
                        <div className="text-[11px] text-[#64748b]">{d.email}</div>
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold tabular-nums">
                        <div>{formatRupiah(d.totalKomitmen)}</div>
                        <GnotaButton
                          size="xs"
                          variant="ghost"
                          onClick={() => {
                            const linked = donations.find((trx) => trx.donorCanonicalId === d.canonicalId);
                            if (linked) setEditDonation(linked);
                          }}
                        >
                          <Edit3 className="w-3 h-3" /> Kelola
                        </GnotaButton>
                      </td>
                    </tr>

                    {hasChildren &&
                      isOpen &&
                      d.employees.map((emp) => (
                        <tr key={emp.id} className="bg-[#f8fafc] text-[12px]">
                          <td className="py-2 px-4 pl-10 text-[#64748b] tabular-nums">└ {emp.id}</td>
                          <td className="py-2 px-4 font-medium text-[#1e293b]">{emp.nama}</td>
                          <td className="py-2 px-4">
                            <StatusBadge
                              status={
                                emp.subPool === 'RESIGN'
                                  ? 'warning'
                                  : emp.subPool === '10_UP'
                                    ? 'verified'
                                    : 'neutral'
                              }
                            >
                              Sub-Pool: {emp.subPool}
                            </StatusBadge>
                          </td>
                          <td className="py-2 px-4 tabular-nums text-[#64748b]">{d.kodeAlokasi}</td>
                          <td className="py-2 px-4 tabular-nums text-[#64748b]">
                            {emp.unitCount} Unit {emp.tier}
                          </td>
                          <td className="py-2 px-4 text-right font-semibold tabular-nums">
                            {formatRupiah(emp.nominal)}
                          </td>
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <DonasiUtkModal
        isOpen={Boolean(editDonation)}
        mode="edit"
        initialDonation={editDonation}
        onClose={() => setEditDonation(null)}
      />
    </div>
  );
}
