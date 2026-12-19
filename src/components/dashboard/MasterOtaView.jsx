import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah } from '../../utils/gnotaMath';
import { StatusBadge, GnotaButton } from '../ui/GnotaPrimitives';
import MasterOtaModal from '../modals/MasterOtaModal';
import DonasiUtkModal from '../modals/DonasiUtkModal';
import {
  ChevronDown,
  ChevronRight,
  Building2,
  User,
  Edit3,
  Plus,
  Search,
  Wallet,
  Phone,
  MapPin,
} from 'lucide-react';

export default function MasterOtaView() {
  const { donors, donations, students } = useApp();
  const [expandedIds, setExpandedIds] = useState({ 'OTA-PAY-001': true });
  const [historyDonorId, setHistoryDonorId] = useState(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('ALL');
  const [otaModal, setOtaModal] = useState({ open: false, mode: 'create', donor: null });
  const [editDonation, setEditDonation] = useState(null);

  const toggleExpand = (id) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const normalizeCat = (k) => {
    if (k === 'INDIVIDU' || k === 'PERORANGAN') return 'PERORANGAN';
    if (k === 'CSR_LANGSUNG' || k === 'PAYROLL_UMBRELLA' || k === 'PERUSAHAAN') return 'PERUSAHAAN';
    if (k === 'BADAN_ORGANISASI') return 'BADAN_ORGANISASI';
    return k;
  };

  const filteredDonors = donors.filter((d) => {
    const matchCat = catFilter === 'ALL' || normalizeCat(d.kategori) === catFilter;
    const q = search.toLowerCase();
    const matchQ =
      !q ||
      d.nama.toLowerCase().includes(q) ||
      d.canonicalId.toLowerCase().includes(q) ||
      (d.email || '').toLowerCase().includes(q) ||
      (d.kodeAlokasi || '').toLowerCase().includes(q);
    return matchCat && matchQ;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Master Data Orang Tua Asuh (OTA) &amp; Donatur
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Tim Fundraising menginput dan mengelola identitas OTA (Nama, Email, Nomor HP, Alamat, Kategori &amp; Kode Alokasi).
          </p>
        </div>
        <GnotaButton
          variant="primary"
          size="sm"
          onClick={() => setOtaModal({ open: true, mode: 'create', donor: null })}
        >
          <Plus className="w-3.5 h-3.5" />
          Tambah OTA / Donatur Baru
        </GnotaButton>
      </div>

      <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E6E2D8] flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-2.5 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama OTA, email, ID, kode alokasi..."
              className="w-full pl-8 pr-3 py-1.5 text-[12px] border border-[#ECE8DF] rounded-[4px]"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'ALL', label: 'Semua' },
              { id: 'PERORANGAN', label: 'Perorangan' },
              { id: 'PERUSAHAAN', label: 'Perusahaan / Payroll' },
              { id: 'BADAN_ORGANISASI', label: 'Badan / Organisasi' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCatFilter(tab.id)}
                className={`px-2.5 py-1 text-[11px] font-semibold rounded-[4px] border transition-colors duration-150 ${
                  catFilter === tab.id
                    ? 'bg-[#0E4172] text-white border-[#0E4172]'
                    : 'bg-white text-[#78716C] border-[#ECE8DF] hover:bg-[#EEF4FA]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-[12px] min-w-[760px]">
            <thead className="bg-[#FAF8F3] border-b border-[#E6E2D8] text-[#78716C]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">ID OTA &amp; Kode</th>
                <th className="py-2.5 px-4 font-semibold">Nama Donatur / Perusahaan</th>
                <th className="py-2.5 px-4 font-semibold">Email &amp; Nomor Telepon</th>
                <th className="py-2.5 px-4 font-semibold">Alamat &amp; Kota</th>
                <th className="py-2.5 px-4 font-semibold text-right">Komitmen</th>
                <th className="py-2.5 px-4 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECE8DF]">
              {filteredDonors.map((d) => {
                const hasChildren = Boolean(d.employees && d.employees.length > 0);
                const isOpen = Boolean(expandedIds[d.canonicalId]);
                const linkedTrx = donations.find((trx) => trx.donorCanonicalId === d.canonicalId);
                return (
                  <React.Fragment key={d.canonicalId}>
                    <tr className="hover:bg-[#EEF4FA] transition-colors duration-150">
                      <td className="py-2.5 px-4 tabular-nums">
                        <div className="flex items-center gap-1.5 font-bold text-[#0E4172]">
                          {hasChildren ? (
                            <button
                              type="button"
                              onClick={() => toggleExpand(d.canonicalId)}
                              className="p-0.5 rounded-[4px] hover:bg-[#e0effe]"
                              aria-expanded={isOpen}
                              aria-label={`Ekspansi sub-pool ${d.nama}`}
                            >
                              {isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                            </button>
                          ) : (
                            <span className="w-5" />
                          )}
                          <span>{d.canonicalId}</span>
                        </div>
                        <div className="pl-6 mt-0.5">
                          <StatusBadge status="info">{d.kodeAlokasi}</StatusBadge>
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-semibold text-[#1C1917] flex items-center gap-1.5">
                          {d.kategori === 'INDIVIDU' ? (
                            <User className="w-3.5 h-3.5 text-[#78716C] shrink-0" />
                          ) : (
                            <Building2 className="w-3.5 h-3.5 text-[#0E4172] shrink-0" />
                          )}
                          <span>{d.nama}</span>
                        </div>
                        <div className="text-[11px] text-[#78716C] mt-0.5">
                          PIC: {d.pic} · {d.kategori === 'PAYROLL_UMBRELLA' ? 'Payroll Umbrella' : d.kategori === 'CSR_LANGSUNG' ? 'CSR' : 'Individu'}
                        </div>
                      </td>
                      <td className="py-2.5 px-4">
                        <div className="font-medium text-[#1C1917]">{d.email}</div>
                        <div className="text-[11px] text-[#78716C] flex items-center gap-1 mt-0.5 tabular-nums">
                          <Phone className="w-3 h-3" /> {d.telepon || '—'}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 max-w-xs">
                        <div className="text-[#1C1917] truncate" title={d.alamat}>{d.alamat || '—'}</div>
                        <div className="text-[11px] text-[#78716C] flex items-center gap-1 mt-0.5">
                          <MapPin className="w-3 h-3" /> {d.kota || 'Indonesia'}
                        </div>
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold tabular-nums text-[#166534]">
                        {formatRupiah(d.totalKomitmen)}
                      </td>
                      <td className="py-2.5 px-4 text-center whitespace-nowrap space-x-1">
                        <GnotaButton
                          size="xs"
                          variant="secondary"
                          onClick={() => setOtaModal({ open: true, mode: 'edit', donor: d })}
                        >
                          <Edit3 className="w-3 h-3" /> Profil OTA
                        </GnotaButton>
                        <GnotaButton
                          size="xs"
                          variant="ghost"
                          onClick={() => setHistoryDonorId((prev) => (prev === d.canonicalId ? null : d.canonicalId))}
                        >
                          <Wallet className="w-3 h-3" /> Riwayat
                        </GnotaButton>
                      </td>
                    </tr>

                    {historyDonorId === d.canonicalId && (
                      <tr className="bg-[#EEF4FA]/50 text-[11.5px]">
                        <td colSpan={6} className="px-6 py-3 border-t border-[#ECE8DF]">
                          {(() => {
                            const donorTrx = donations.filter((trx) => trx.donorCanonicalId === d.canonicalId);
                            const donorStudents = students.filter(
                              (st) => st.allocatedDonorId === d.canonicalId || st.allocatedCode === d.kodeAlokasi
                            );
                            return (
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                  <div className="font-bold text-[#0E4172] mb-1">
                                    Riwayat Donasi ({donorTrx.length} Transaksi)
                                  </div>
                                  {donorTrx.length === 0 ? (
                                    <div className="text-[#78716C]">Belum ada transaksi donasi tercatat.</div>
                                  ) : (
                                    <ul className="space-y-1 tabular-nums">
                                      {donorTrx.map((t) => (
                                        <li key={t.id} className="flex justify-between gap-2 bg-white px-2.5 py-1.5 rounded border border-[#ECE8DF]">
                                          <span>{t.kuitansiNo} · {t.tanggal}</span>
                                          <span className="font-bold text-[#166534]">{formatRupiah(t.grossNominal)}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                                <div>
                                  <div className="font-bold text-[#0E4172] mb-1">
                                    Anak Asuh Terkait ({donorStudents.length} Siswa)
                                  </div>
                                  {donorStudents.length === 0 ? (
                                    <div className="text-[#78716C]">Belum ada anak asuh teralokasi ke OTA ini.</div>
                                  ) : (
                                    <ul className="space-y-1">
                                      {donorStudents.map((st) => (
                                        <li key={st.id} className="flex justify-between gap-2 bg-white px-2.5 py-1.5 rounded border border-[#ECE8DF]">
                                          <span className="font-medium text-[#1C1917]">{st.nama} ({st.kelas})</span>
                                          <span className="text-[#78716C] tabular-nums">{st.schoolNpsn}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              </div>
                            );
                          })()}
                        </td>
                      </tr>
                    )}

                    {hasChildren &&
                      isOpen &&
                      d.employees.map((emp) => (
                        <tr key={emp.id} className="bg-[#FAF8F3] text-[12px]">
                          <td className="py-2 px-4 pl-10 text-[#78716C] tabular-nums">└ {emp.id}</td>
                          <td className="py-2 px-4 font-medium text-[#1C1917]">{emp.nama}</td>
                          <td className="py-2 px-4">
                            <StatusBadge
                              status={emp.subPool === 'RESIGN' ? 'warning' : emp.subPool === '10_UP' ? 'verified' : 'neutral'}
                            >
                              Sub-Pool: {emp.subPool}
                            </StatusBadge>
                          </td>
                          <td className="py-2 px-4 tabular-nums text-[#78716C]">
                            {emp.unitCount} Unit {emp.tier}
                          </td>
                          <td className="py-2 px-4 text-right font-semibold tabular-nums">
                            {formatRupiah(emp.nominal)}
                          </td>
                          <td />
                        </tr>
                      ))}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <MasterOtaModal
        isOpen={otaModal.open}
        mode={otaModal.mode}
        initialDonor={otaModal.donor}
        onClose={() => setOtaModal({ open: false, mode: 'create', donor: null })}
      />

      <DonasiUtkModal
        isOpen={Boolean(editDonation)}
        mode="edit"
        initialDonation={editDonation}
        onClose={() => setEditDonation(null)}
      />
    </div>
  );
}
