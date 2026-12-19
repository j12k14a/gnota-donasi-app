import { validateStudentRow } from './sopValidators';
import { parseNormalizedGradeNumber } from './gnotaMath';

/**
 * Parse file CSV / TSV hasil ekspor Excel Form A-1 dan validasi per baris (PRD FR-12 & 16.3)
 */
export function parseStudentCsvText(csvText, existingStudents, school, tahunAjaran) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { rows: [], errors: ['File CSV minimal harus memiliki baris header dan 1 baris data siswa.'] };
  }

  const sep = lines[0].includes(';') ? ';' : ',';
  const headers = lines[0].split(sep).map((h) => h.trim().toLowerCase());
  const rows = [];
  const rowErrors = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
    const getVal = (keys, fallbackIdx) => {
      const idx = headers.findIndex((h) => keys.some((k) => h.includes(k)));
      return idx >= 0 ? cols[idx] || '' : cols[fallbackIdx] || '';
    };

    const nama = getVal(['nama_lengkap', 'nama'], 1);
    const nisn = getVal(['nisn', 'nik'], 0);
    if (!nama && !nisn) continue;

    const student = {
      id: `AA-CSV-${Date.now().toString().slice(-4)}-${i}`,
      schoolNpsn: school.npsn,
      tahunAjaran,
      nisn,
      nama: nama || `Siswa Baris ${i}`,
      namaPanggilan: getVal(['panggilan'], 2),
      gender: getVal(['jk', 'gender', 'l/p'], 3).toUpperCase().startsWith('P') ? 'P' : 'L',
      kelas: getVal(['kelas'], 4) || 'Kelas 1',
      usia: Number(getVal(['usia', 'umur'], 5)) || (school.jenjang === 'SD' ? 9 : school.jenjang === 'SMP' ? 14 : 17),
      tempatLahir: getVal(['tempat_lahir', 'tempat'], 6),
      tglLahir: getVal(['tgl_lahir', 'tanggal_lahir'], 7) || '2016-05-10',
      agama: getVal(['agama'], 8) || 'Islam',
      namaAyah: getVal(['nama_ayah', 'ayah'], 9) || 'Orang Tua',
      pekerjaanOrtu: getVal(['pekerjaan_ayah', 'pekerjaan'], 10) || 'Buruh',
      namaIbu: getVal(['nama_ibu', 'ibu'], 11) || 'Ibu',
      pekerjaanIbu: getVal(['pekerjaan_ibu'], 12) || 'IRT',
      alamatOrtu: getVal(['alamat_ortu', 'alamat'], 13) || '',
      isAlm: false,
      hasPipPkh: ['ya', 'true', '1', 'pip', 'pkh'].includes(getVal(['beasiswa', 'pip', 'pkh'], 14).toLowerCase()),
      allocatedCode: null,
      statusSiswa: 'Aktif',
      e2Status: 'Menunggu',
    };

    const check = validateStudentRow(
      student,
      [...existingStudents, ...rows],
      school.jenjang,
      tahunAjaran,
      Boolean(school.isBlacklisted)
    );
    rows.push({ ...student, _validation: check });
    if (check.status === 'ERROR') {
      rowErrors.push(`Baris ${i + 1} (${student.nama}): ${check.errors.join('; ')}`);
    }
  }

  return { rows, errors: rowErrors };
}

export function downloadCsvTemplateFormA1() {
  const header = 'nisn,nama_lengkap,nama_panggilan,jk,kelas,usia,tempat_lahir,tgl_lahir,agama,nama_ayah,pekerjaan_ayah,nama_ibu,pekerjaan_ibu,alamat_ortu,beasiswa_lain';
  const sample = '0199900123,Ahmad Fauzan,Fauzan,L,Kelas 3,9,Cilacap,2017-03-14,Islam,Suparman,Buruh Tani,Siti Aminah,IRT,Ds. Majenang RT 02/01,Tidak';
  const blob = new Blob([`${header}\n${sample}\n`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Template-Impor-Form-A1-GNOTA.csv';
  a.click();
  URL.revokeObjectURL(url);
}

const escXml = (v) =>
  String(v ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

const makeCell = (val, type = 'String') =>
  `<Cell><Data ss:Type="${type}">${escXml(val)}</Data></Cell>`;

/**
 * Ekspor Workbook Excel 3 Sheet Kerja Pusat Data (PRD Bag. 16.3):
 * 1. Rekap
 * 2. Daftar Sekolah Penerima
 * 3. Daftar OTA
 */
export function exportPusatDataExcel3Sheets({ schools, students, donors, tahunAjaran }) {
  const activeStudents = students.filter((st) => st.tahunAjaran === tahunAjaran && st.statusSiswa !== 'Lulus');
  const schoolMap = Object.fromEntries(schools.map((s) => [s.npsn, s]));

  // Sheet 1: Rekap per Provinsi
  const provMap = {};
  schools.forEach((sch) => {
    const p = sch.provinsi || 'Lainnya';
    if (!provMap[p]) {
      provMap[p] = { provinsi: p, kabSet: new Set(), kecSet: new Set(), sd: 0, smp: 0, sma: 0, kelas: {} };
    }
    provMap[p].kabSet.add(sch.kabupaten);
    provMap[p].kecSet.add(sch.kecamatan);
    if (sch.jenjang === 'SD') provMap[p].sd += 1;
    else if (sch.jenjang === 'SMP') provMap[p].smp += 1;
    else provMap[p].sma += 1;
  });
  activeStudents.forEach((st) => {
    const sch = schoolMap[st.schoolNpsn];
    const p = sch?.provinsi || 'Lainnya';
    if (!provMap[p]) return;
    const g = `${sch?.jenjang || 'SD'} Kls ${parseNormalizedGradeNumber(st.kelas, sch?.jenjang || 'SD')}`;
    provMap[p].kelas[g] = (provMap[p].kelas[g] || 0) + 1;
  });

  const rekapRows = Object.values(provMap).map((r) => {
    const totalSiswa = Object.values(r.kelas).reduce((s, n) => s + n, 0);
    return `<Row>${[
      makeCell(r.provinsi),
      makeCell(r.kabSet.size, 'Number'),
      makeCell(r.kecSet.size, 'Number'),
      makeCell(r.sd, 'Number'),
      makeCell(r.smp, 'Number'),
      makeCell(r.sma, 'Number'),
      makeCell(totalSiswa, 'Number'),
    ].join('')}</Row>`;
  });

  // Sheet 2: Daftar Sekolah Penerima
  const sekolahRows = schools.map((sch, idx) => {
    const cnt = activeStudents.filter((st) => st.schoolNpsn === sch.npsn).length;
    return `<Row>${[
      makeCell(idx + 1, 'Number'),
      makeCell(sch.provinsi),
      makeCell(sch.kabupaten),
      makeCell(sch.kecamatan),
      makeCell(sch.nama),
      makeCell(sch.alamat),
      makeCell(sch.kepalaSekolah),
      makeCell(sch.telp || '-'),
      makeCell(sch.jenjang),
      makeCell(cnt, 'Number'),
    ].join('')}</Row>`;
  });

  // Sheet 3: Daftar OTA
  const otaRows = donors.map((dn, idx) => {
    const cnt = activeStudents.filter(
      (st) => st.allocatedDonorId === dn.canonicalId || st.allocatedCode === dn.kodeAlokasi
    ).length;
    return `<Row>${[
      makeCell(idx + 1, 'Number'),
      makeCell(dn.kategori),
      makeCell(dn.kodeAlokasi),
      makeCell(dn.nama),
      makeCell(dn.wilayah || dn.kota || '-'),
      makeCell(cnt, 'Number'),
    ].join('')}</Row>`;
  });

  const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Worksheet ss:Name="Rekap">
  <Table>
   <Row>${['Provinsi', 'Kab/Kota', 'Kecamatan', 'Sekolah SD', 'Sekolah SMP', 'Sekolah SMA', 'Total Siswa'].map((h) => makeCell(h)).join('')}</Row>
   ${rekapRows.join('\n   ')}
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Daftar Sekolah Penerima">
  <Table>
   <Row>${['No', 'Provinsi', 'Kab/Kota', 'Kecamatan', 'Nama Sekolah', 'Alamat', 'Kepala Sekolah', 'Telepon', 'Jenjang', 'Jumlah AA'].map((h) => makeCell(h)).join('')}</Row>
   ${sekolahRows.join('\n   ')}
  </Table>
 </Worksheet>
 <Worksheet ss:Name="Daftar OTA">
  <Table>
   <Row>${['No', 'Kategori OTA', 'Kode Alokasi', 'Donatur', 'Wilayah', 'Jumlah Anak Asuh'].map((h) => makeCell(h)).join('')}</Row>
   ${otaRows.join('\n   ')}
  </Table>
 </Worksheet>
</Workbook>`;

  const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Pusat-Data-GNOTA-${tahunAjaran.replace(/[^a-zA-Z0-9]/g, '_')}.xls`;
  a.click();
  URL.revokeObjectURL(url);
}
