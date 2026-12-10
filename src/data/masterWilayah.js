/**
 * Tabel Referensi Master Wilayah Indonesia (Fixed / Terstandarisasi untuk Form A-1 & Pelaporan Nasional).
 * Memastikan input Provinsi, Kabupaten/Kota, dan Kecamatan konsisten dan tidak diketik bebas.
 */

export const MASTER_PROVINCES = [
  { id: '11', nama: 'Nanggroe Aceh Darussalam', kodeIso: 'AC' },
  { id: '12', nama: 'Sumatera Utara', kodeIso: 'SU' },
  { id: '13', nama: 'Sumatera Barat', kodeIso: 'SB' },
  { id: '14', nama: 'Riau', kodeIso: 'RI' },
  { id: '31', nama: 'DKI Jakarta', kodeIso: 'JK' },
  { id: '32', nama: 'Jawa Barat', kodeIso: 'JB' },
  { id: '33', nama: 'Jawa Tengah', kodeIso: 'JT' },
  { id: '34', nama: 'DI Yogyakarta', kodeIso: 'YO' },
  { id: '35', nama: 'Jawa Timur', kodeIso: 'JI' },
  { id: '36', nama: 'Banten', kodeIso: 'BT' },
  { id: '52', nama: 'Nusa Tenggara Barat', kodeIso: 'NB' },
  { id: '53', nama: 'Nusa Tenggara Timur', kodeIso: 'NT' },
  { id: '64', nama: 'Kalimantan Timur', kodeIso: 'KI' },
  { id: '71', nama: 'Sulawesi Utara', kodeIso: 'SA' },
  { id: '73', nama: 'Sulawesi Selatan', kodeIso: 'SN' },
  { id: '81', nama: 'Maluku', kodeIso: 'MA' },
  { id: '82', nama: 'Maluku Utara', kodeIso: 'MU' },
  { id: '91', nama: 'Papua', kodeIso: 'PA' },
];

export const MASTER_REGENCIES = [
  { id: '1101', provinceId: '11', nama: 'Kab. Simeulue', is3T: true },
  { id: '1116', provinceId: '11', nama: 'Kab. Aceh Tamiang', is3T: false },
  { id: '1209', provinceId: '12', nama: 'Kab. Deli Serdang', is3T: false },
  { id: '1211', provinceId: '12', nama: 'Kab. Dairi', is3T: false },
  { id: '1225', provinceId: '12', nama: 'Kab. Nias Barat', is3T: true },
  { id: '1306', provinceId: '13', nama: 'Kab. Agam', is3T: false },
  { id: '1305', provinceId: '13', nama: 'Kab. Padang Pariaman', is3T: false },
  { id: '1407', provinceId: '14', nama: 'Kab. Rokan Hilir', is3T: false },
  { id: '3171', provinceId: '31', nama: 'Kota Jakarta Pusat', is3T: false },
  { id: '3174', provinceId: '31', nama: 'Kota Jakarta Selatan', is3T: false },
  { id: '3201', provinceId: '32', nama: 'Kab. Bogor', is3T: false },
  { id: '3203', provinceId: '32', nama: 'Kab. Cianjur', is3T: false },
  { id: '3215', provinceId: '32', nama: 'Kab. Karawang', is3T: false },
  { id: '3216', provinceId: '32', nama: 'Kab. Bekasi', is3T: false },
  { id: '3301', provinceId: '33', nama: 'Kab. Cilacap', is3T: false },
  { id: '3318', provinceId: '33', nama: 'Kab. Pati', is3T: false },
  { id: '3471', provinceId: '34', nama: 'Kota Yogyakarta', is3T: false },
  { id: '3507', provinceId: '35', nama: 'Kab. Malang', is3T: false },
  { id: '3510', provinceId: '35', nama: 'Kab. Banyuwangi', is3T: false },
  { id: '3525', provinceId: '35', nama: 'Kab. Gresik', is3T: false },
  { id: '3602', provinceId: '36', nama: 'Kab. Lebak', is3T: false },
  { id: '3603', provinceId: '36', nama: 'Kab. Tangerang', is3T: false },
  { id: '5206', provinceId: '52', nama: 'Kab. Bima', is3T: false },
  { id: '5208', provinceId: '52', nama: 'Kab. Lombok Utara', is3T: false },
  { id: '5302', provinceId: '53', nama: 'Kab. Timor Tengah Selatan', is3T: true },
  { id: '5303', provinceId: '53', nama: 'Kab. Timor Tengah Utara', is3T: true },
  { id: '5305', provinceId: '53', nama: 'Kab. Alor', is3T: true },
  { id: '5314', provinceId: '53', nama: 'Kab. Rote Ndao', is3T: true },
  { id: '6402', provinceId: '64', nama: 'Kab. Kutai Kartanegara', is3T: false },
  { id: '7103', provinceId: '71', nama: 'Kab. Kepulauan Sangihe', is3T: true },
  { id: '7302', provinceId: '73', nama: 'Kab. Bulukumba', is3T: false },
  { id: '8101', provinceId: '81', nama: 'Kab. Maluku Tengah', is3T: true },
  { id: '8102', provinceId: '81', nama: 'Kab. Maluku Tenggara', is3T: true },
  { id: '8204', provinceId: '82', nama: 'Kab. Halmahera Selatan', is3T: true },
  { id: '8271', provinceId: '82', nama: 'Kota Ternate', is3T: false },
  { id: '9103', provinceId: '91', nama: 'Kab. Jayapura', is3T: true },
];

export const MASTER_DISTRICTS = [
  { id: '110101', regencyId: '1101', nama: 'Teluk Dalam' },
  { id: '111601', regencyId: '1116', nama: 'Kota Kuala Simpang' },
  { id: '120901', regencyId: '1209', nama: 'Lubuk Pakam' },
  { id: '121101', regencyId: '1211', nama: 'Siempat Nempu' },
  { id: '122501', regencyId: '1225', nama: 'Mandrehe' },
  { id: '130601', regencyId: '1306', nama: 'Tanjung Mutiara' },
  { id: '130501', regencyId: '1305', nama: 'Batang Anai' },
  { id: '140701', regencyId: '1407', nama: 'Tanjung Medan' },
  { id: '317101', regencyId: '3171', nama: 'Kemayoran' },
  { id: '317401', regencyId: '3174', nama: 'Kebayoran Lama' },
  { id: '317402', regencyId: '3174', nama: 'Pancoran' },
  { id: '320101', regencyId: '3201', nama: 'Babakan Madang' },
  { id: '320102', regencyId: '3201', nama: 'Ciseeng' },
  { id: '320103', regencyId: '3201', nama: 'Rumpin' },
  { id: '320301', regencyId: '3203', nama: 'Cianjur' },
  { id: '320302', regencyId: '3203', nama: 'Cugenang' },
  { id: '321501', regencyId: '3215', nama: 'Cikampek' },
  { id: '321601', regencyId: '3216', nama: 'Tarumajaya' },
  { id: '330101', regencyId: '3301', nama: 'Karanganyar' },
  { id: '330102', regencyId: '3301', nama: 'Kroya' },
  { id: '331801', regencyId: '3318', nama: 'Pati' },
  { id: '347101', regencyId: '3471', nama: 'Jetis' },
  { id: '350701', regencyId: '3507', nama: 'Turen' },
  { id: '350702', regencyId: '3507', nama: 'Kepanjen' },
  { id: '351001', regencyId: '3510', nama: 'Genteng' },
  { id: '352501', regencyId: '3525', nama: 'Kebomas' },
  { id: '360201', regencyId: '3602', nama: 'Leuwidamar' },
  { id: '360301', regencyId: '3603', nama: 'Legok' },
  { id: '520601', regencyId: '5206', nama: 'Monta' },
  { id: '520801', regencyId: '5208', nama: 'Tanjung' },
  { id: '530201', regencyId: '5302', nama: 'Kota Soe' },
  { id: '530202', regencyId: '5302', nama: 'Fautmolo' },
  { id: '530301', regencyId: '5303', nama: 'Kota Kefamenanu' },
  { id: '530501', regencyId: '5305', nama: 'Pantar' },
  { id: '531401', regencyId: '5314', nama: 'Rote Barat Daya' },
  { id: '640201', regencyId: '6402', nama: 'Muara Jawa' },
  { id: '710301', regencyId: '7103', nama: 'Tatoareng' },
  { id: '730201', regencyId: '7302', nama: 'Bonto Tiro' },
  { id: '810101', regencyId: '8101', nama: 'Pulau Haruku' },
  { id: '810201', regencyId: '8102', nama: 'Kei Besar Selatan Barat' },
  { id: '820401', regencyId: '8204', nama: 'Obi Selatan' },
  { id: '827101', regencyId: '8271', nama: 'Kota Ternate Selatan' },
  { id: '910301', regencyId: '9103', nama: 'Nimbokrang' },
];

export function getRegenciesByProvince(provinceId) {
  return MASTER_REGENCIES.filter((r) => r.provinceId === provinceId);
}

export function getDistrictsByRegency(regencyId) {
  return MASTER_DISTRICTS.filter((d) => d.regencyId === regencyId);
}

export function resolveWilayahNames({ provinceId, regencyId, districtId }) {
  const prov = MASTER_PROVINCES.find((p) => p.id === provinceId);
  const reg = MASTER_REGENCIES.find((r) => r.id === regencyId);
  const dist = MASTER_DISTRICTS.find((d) => d.id === districtId);
  return {
    provinsi: prov?.nama || '',
    kabupaten: reg?.nama || '',
    kecamatan: dist?.nama || '',
    is3T: Boolean(reg?.is3T),
  };
}

export function findWilayahIdsByNames({ provinsi, kabupaten, kecamatan }) {
  const prov = MASTER_PROVINCES.find((p) => p.nama.toLowerCase() === String(provinsi || '').toLowerCase());
  const reg = MASTER_REGENCIES.find(
    (r) =>
      (!prov || r.provinceId === prov.id) &&
      r.nama.toLowerCase() === String(kabupaten || '').toLowerCase()
  );
  const dist = MASTER_DISTRICTS.find(
    (d) =>
      (!reg || d.regencyId === reg.id) &&
      d.nama.toLowerCase() === String(kecamatan || '').toLowerCase()
  );
  return {
    provinceId: prov?.id || MASTER_PROVINCES[6].id, // Jawa Tengah default
    regencyId: reg?.id || (prov ? getRegenciesByProvince(prov.id)[0]?.id : '3301'),
    districtId: dist?.id || (reg ? getDistrictsByRegency(reg.id)[0]?.id : '330101'),
  };
}
