import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MASTER_PROVINCES,
  MASTER_REGENCIES,
  MASTER_DISTRICTS,
  getRegenciesByProvince,
  getDistrictsByRegency,
} from '../../data/masterWilayah';
import { StatusBadge } from '../ui/GnotaPrimitives';
import { MapPin, Search, ShieldCheck, Globe2 } from 'lucide-react';

export default function MasterWilayahView() {
  const { schools } = useApp();
  const [selectedProvId, setSelectedProvId] = useState(MASTER_PROVINCES[6].id); // Jawa Tengah
  const [selectedRegId, setSelectedRegId] = useState('3301');
  const [search, setSearch] = useState('');

  const filteredProvinces = MASTER_PROVINCES.filter(
    (p) => !search || p.nama.toLowerCase().includes(search.toLowerCase()) || p.id.includes(search)
  );
  const regencies = getRegenciesByProvince(selectedProvId);
  const districts = getDistrictsByRegency(selectedRegId);

  const countSchoolsInRegency = (regId) => schools.filter((s) => s.regencyId === regId).length;
  const countSchoolsInDistrict = (distId) => schools.filter((s) => s.districtId === distId).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-editorial text-[22px] sm:text-[25px] font-semibold text-[#1C1917] leading-tight">
            Tabel Referensi Master Wilayah Indonesia
          </h1>
          <p className="text-[12.5px] text-[#57534E] mt-0.5">
            Referensi baku Provinsi, Kabupaten/Kota, dan Kecamatan yang wajib dipilih pada input Sekolah Form A &amp; Form A-1 agar pelaporan nasional konsisten.
          </p>
        </div>
        <StatusBadge status="verified">
          <ShieldCheck className="w-3.5 h-3.5" />
          {MASTER_PROVINCES.length} Provinsi · {MASTER_REGENCIES.length} Kab/Kota · {MASTER_DISTRICTS.length} Kecamatan
        </StatusBadge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Kolom 1: Provinsi */}
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#FAF8F3] border-b border-[#E6E2D8] space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold text-[#1C1917] flex items-center gap-1.5">
                <Globe2 className="w-4 h-4 text-[#0E4172]" />
                Provinsi (Dati I)
              </h2>
              <span className="text-[11px] font-semibold text-[#78716C] tabular-nums">{filteredProvinces.length}</span>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-2.5 top-2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari provinsi / kode..."
                className="w-full pl-8 pr-2.5 py-1 text-[11.5px] border border-[#ECE8DF] rounded-[4px] bg-white"
              />
            </div>
          </div>
          <div className="divide-y divide-[#ECE8DF] max-h-[420px] overflow-y-auto">
            {filteredProvinces.map((prov) => {
              const active = prov.id === selectedProvId;
              const regList = getRegenciesByProvince(prov.id);
              return (
                <button
                  key={prov.id}
                  type="button"
                  onClick={() => {
                    setSelectedProvId(prov.id);
                    const firstReg = regList[0];
                    setSelectedRegId(firstReg?.id || '');
                  }}
                  className={`w-full px-4 py-2.5 text-left flex items-center justify-between text-[12px] transition-colors ${
                    active ? 'bg-[#EEF4FA] text-[#0E4172] font-bold' : 'hover:bg-[#FAF8F3] text-[#1C1917]'
                  }`}
                >
                  <span>
                    <span className="text-[10.5px] text-[#78716C] tabular-nums mr-2">[{prov.id}]</span>
                    {prov.nama}
                  </span>
                  <span className="text-[10.5px] px-1.5 py-0.5 rounded bg-slate-100 text-[#57534E] tabular-nums">
                    {regList.length} Kab/Kota
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Kolom 2: Kabupaten / Kota */}
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#FAF8F3] border-b border-[#E6E2D8] flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-[#1C1917] flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[#0E4172]" />
              Kabupaten / Kota (Dati II)
            </h2>
            <span className="text-[11px] font-semibold text-[#78716C] tabular-nums">{regencies.length} Wilayah</span>
          </div>
          <div className="divide-y divide-[#ECE8DF] max-h-[465px] overflow-y-auto">
            {regencies.map((reg) => {
              const active = reg.id === selectedRegId;
              const schCount = countSchoolsInRegency(reg.id);
              return (
                <button
                  key={reg.id}
                  type="button"
                  onClick={() => setSelectedRegId(reg.id)}
                  className={`w-full px-4 py-3 text-left flex items-center justify-between text-[12px] transition-colors ${
                    active ? 'bg-[#EEF4FA] text-[#0E4172] font-bold' : 'hover:bg-[#FAF8F3] text-[#1C1917]'
                  }`}
                >
                  <div>
                    <div>
                      <span className="text-[10.5px] text-[#78716C] tabular-nums mr-1.5">[{reg.id}]</span>
                      {reg.nama}
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      {reg.is3T && <StatusBadge status="warning">Prioritas 3T</StatusBadge>}
                      {schCount > 0 && <StatusBadge status="info">{schCount} Sekolah Terdaftar</StatusBadge>}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Kolom 3: Kecamatan */}
        <div className="bg-white border border-[#E6E2D8] rounded-[8px] shadow-1 overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#FAF8F3] border-b border-[#E6E2D8] flex items-center justify-between">
            <h2 className="text-[13px] font-bold text-[#1C1917]">Kecamatan Terstandarisasi</h2>
            <span className="text-[11px] font-semibold text-[#78716C] tabular-nums">{districts.length} Kecamatan</span>
          </div>
          <div className="divide-y divide-[#ECE8DF] max-h-[465px] overflow-y-auto">
            {districts.map((dist) => {
              const schCount = countSchoolsInDistrict(dist.id);
              return (
                <div key={dist.id} className="px-4 py-3 flex items-center justify-between text-[12px]">
                  <div>
                    <span className="text-[10.5px] text-[#78716C] tabular-nums mr-1.5">[{dist.id}]</span>
                    <span className="font-semibold text-[#1C1917]">{dist.nama}</span>
                  </div>
                  <StatusBadge status={schCount > 0 ? 'verified' : 'neutral'}>
                    {schCount > 0 ? `${schCount} Sekolah` : 'Siap Dipakai'}
                  </StatusBadge>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
