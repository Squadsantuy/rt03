/* kredit-maliki: Template oleh Maliki Saputra (@malikisaputra) — https://malikisaputra.biz.id. Lisensi Nonkomersial Maliki Studio: wajib kredit, dilarang dijual (lihat LICENSE). */
/* GAMBAR — SATU tempat untuk semua logo & foto. Ganti = timpa berkas di img/ (nama sama) atau ubah path di sini.
   Kosongkan ('') untuk menyembunyikan. Bila gagal dimuat, otomatis kembali ke ikon/inisial. */
window.GAMBAR = {
  logo: 'img/logo.svg',                 // header + kop surat (persegi, mis. 256×256)
  hero: '',                             // foto lingkungan di beranda (1600×1000). Contoh: 'img/hero-lingkungan.svg'. Kosong = ilustrasi bawaan
  pengurus: ['img/pengurus-1.svg', 'img/pengurus-2.svg', 'img/pengurus-3.svg', 'img/pengurus-4.svg'], // urut sesuai daftar pengurus (1:1, 400×400)
  galeri: [                             // galeri kegiatan (4:3, 800×600)
    { src: 'img/galeri-1.svg', ket: 'Kerja bakti selokan' },
    { src: 'img/galeri-2.svg', ket: 'Ronda malam' },
    { src: 'img/galeri-3.svg', ket: 'Lomba 17 Agustus' },
    { src: 'img/galeri-4.svg', ket: 'Posyandu balita' }
  ]
};

/* Data bawaan RT 03 / RW 02 Kelurahan Ronggomulyo, Tuban. */
window.buatDataContoh = function () {
  var kini = new Date();
  function bk(offset) { var d = new Date(kini.getFullYear(), kini.getMonth() + offset, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }
  function tgl(offsetBulan, hari) { var d = new Date(kini.getFullYear(), kini.getMonth() + offsetBulan, hari); if (d > kini) d = new Date(kini); return d.toISOString().slice(0, 10); }
  function depan(hari) { var d = new Date(kini); d.setDate(d.getDate() + hari); return d.toISOString().slice(0, 10); }
  var seed = 7;
  function acak() { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; }

  var keluarga = [
    ['Imam Syafii', 'L', 'Jl. Basuki Rahmad, Gg. Kalibogo No. 1', 'tetap', [['Istri Ketua RT', 'P', 'Istri']]],
    ['Didin', 'L', 'Jl. Basuki Rahmad, Gg. Kalibogo No. 2', 'tetap', [['Anggota Keluarga', 'P', 'Istri']]],
    ['Zaini Widodo', 'L', 'Jl. Basuki Rahmad, Gg. Kalibogo No. 3', 'tetap', [['Anggota Keluarga', 'P', 'Istri']]],
    ['Siswikanto', 'L', 'Jl. Basuki Rahmad, Gg. Kalibogo No. 4', 'tetap', [['Anggota Keluarga', 'P', 'Istri']]]
  ];
  var kerja = ['Karyawan Swasta', 'Wiraswasta', 'PNS', 'Guru', 'Pedagang', 'Lainnya'];
  var tempat = ['Tuban', 'Bojonegoro', 'Lamongan', 'Surabaya'];
  function nik(jk, th) { var hari = 1 + Math.floor(acak() * 27); if (jk === 'P') hari += 40; return '3523' + '01' + '02' + String(hari).padStart(2, '0') + String(1 + Math.floor(acak() * 12)).padStart(2, '0') + String(th % 100).padStart(2, '0') + String(1 + Math.floor(acak() * 900)).padStart(4, '0'); }

  var kk = keluarga.map(function (k, i) {
    var thKepala = 1970 + Math.floor(acak() * 18);
    function orang(nama, jk, hub, th) {
      return {
        nama: nama,
        nik: nik(jk, th),
        jk: jk,
        hubungan: hub,
        tempatLahir: tempat[Math.floor(acak() * tempat.length)],
        tglLahir: th + '-' + String(1 + Math.floor(acak() * 12)).padStart(2, '0') + '-' + String(1 + Math.floor(acak() * 27)).padStart(2, '0'),
        agama: 'Islam',
        pekerjaan: kerja[Math.floor(acak() * kerja.length)],
        kawin: 'Kawin'
      };
    }
    var anggota = [orang(k[0], k[1], 'Kepala Keluarga', thKepala)];
    k[4].forEach(function (a) { anggota.push(orang(a[0], a[1], a[2], thKepala + 2)); });
    return {
      id: 'kk' + (i + 1),
      noKK: '35230102' + String(10 + i).padStart(2, '0') + String(4000 + i * 37).padStart(6, '0'),
      kepala: k[0],
      alamat: k[2],
      status: k[3],
      wa: '',
      anggota: anggota,
      dibuat: tgl(-2, 1)
    };
  });

  var nominal = 25000;
  var iuran = {};
  var kas = [];
  var info = [
    { id: 'in1', jenis: 'pengumuman', judul: 'Selamat datang di portal RT 03 / RW 02', isi: 'Pengumuman, agenda kegiatan, dan ringkasan kas warga Sambong, Kelurahan Ronggomulyo, Tuban.', tgl: depan(1), jam: '08:00', tempat: 'Sekretariat RT 03', sematkan: true }
  ];

  return {
    versi: 1,
    pengaturan: {
      rt: '03',
      rw: '02',
      kelurahan: 'Ronggomulyo',
      kecamatan: 'Tuban',
      kota: 'Kabupaten Tuban',
      provinsi: 'Jawa Timur',
      alamat: 'Jl. Basuki Rahmad, Gang Kalibogo, RT 03/RW 02, Sambong, Kelurahan Ronggomulyo, Tuban',
      iuran: nominal,
      iuranMulai: bk(0),
      caraBayar: 'Tunai ke Bendahara atau transfer sesuai kesepakatan pengurus.',
      pin: '1234'
    },
    pengurus: [
      { jabatan: 'Ketua RT', nama: 'Imam Syafi'i', wa: '' },
      { jabatan: 'Sekretaris', nama: 'Didin', wa: '' },
      { jabatan: 'Bendahara', nama: 'Zaini Widodo', wa: '' },
      { jabatan: 'Sie Keamanan', nama: 'Siswikanto', wa: '' }
    ],
    kk: kk,
    iuran: iuran,
    kas: kas,
    info: info,
    surat: [],
    nomorSurat: { tahun: kini.getFullYear(), urut: 0 }
  };
};
