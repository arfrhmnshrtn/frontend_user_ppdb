import {
  FaCalendarAlt,
  FaFileSignature,
  FaUserPlus,
  FaCloudUploadAlt,
  FaIdCard,
  FaBullhorn,
  FaRegCheckCircle,
  FaClock,
  FaArrowRight,
} from 'react-icons/fa';
import { Link } from 'react-router-dom';

// 1. IMPORT HOOKS UNTUK GARIS LOADING DARI FRAMER MOTION
import { motion, useScroll, useSpring } from 'framer-motion';

// Import Komponen Custom untuk Animasi
import ScrollReveal from '../components/ScrollReveal';
import PageTransition from '../components/PageTransition';

export default function Alur() {
  // ==========================================================
  // 2. SETUP EFEK GARIS LOADING (SCROLL PROGRESS)
  // ==========================================================
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  const alurLangkah = [
    {
      step: '01',
      title: 'Buat Akun & OTP',
      desc: 'Daftar akun menggunakan Nama Lengkap, No. HP aktif, dan verifikasi kode OTP.',
      icon: <FaUserPlus />,
    },
    {
      step: '02',
      title: 'Isi Biodata & Berkas',
      desc: 'Login ke Portal Siswa, lengkapi formulir biodata, pilih jurusan, dan unggah dokumen.',
      icon: <FaCloudUploadAlt />,
    },
    {
      step: '03',
      title: 'Verifikasi & Kartu Tes',
      desc: 'Pantau status verifikasi panitia di dashboard, lalu cetak Kartu Peserta Ujian.',
      icon: <FaIdCard />,
    },
    {
      step: '04',
      title: 'Tes & Pengumuman',
      desc: 'Ikuti Tes Bakat & Minat di sekolah dan cek hasil kelulusan di Portal Siswa.',
      icon: <FaBullhorn />,
    },
  ];

  const persyaratan = [
    'Fotokopi Ijazah (Lulusan 2025) / SKL Asli (Lulusan 2026)',
    'Surat Keterangan Akreditasi Sekolah',
    'Pas Foto 3x4 Background Merah (2 Lembar)',
    'Fotokopi Kartu Keluarga (KK)',
    'Fotokopi Akte Kelahiran',
    'Fotokopi KTP Ayah & Ibu',
    'Fotokopi Raport (Identitas s.d Semester 5)',
    'SPTJM (Surat Pertanggung Jawaban Mutlak)',
    'Materai 10.000 (3 Lembar)',
    'Fotokopi KIP/KIS (Bagi yang memiliki)',
    'Sertifikat / Piagam Prestasi (Bagi yang memiliki)',
    'SK Pengurus OSIS/Pramuka (Bagi yang memiliki)',
    'Map Snel',
  ];

  const jadwal = [
    { event: 'Pendaftaran & Verifikasi Berkas', date: '15 - 19 Juni 2026', time: '07.30 - 15.00 WIB' },
    { event: 'Tes Bakat dan Minat', date: '20 Juni 2026', time: 'Sesuai Jadwal' },
    { event: 'Pengumuman Hasil Seleksi', date: '24 Juni 2026', time: 'Online / Sekolah' },
    { event: 'Daftar Ulang Siswa', date: '24 - 25 Juni 2026', time: '08.00 - 14.00 WIB' },
    { event: 'Hari Pertama Masuk Sekolah', date: '13 Juli 2026', time: '07.15 WIB' },
    { event: 'MPLS', date: '13 - 17 Juli 2026', time: 'Sesuai Jadwal' },
  ];

  return (
    <PageTransition>
      <div className="bg-slate-100 min-h-screen flex flex-col justify-between relative">
        {/* GARIS LOADING (SCROLL PROGRESS) */}
        <motion.div
          className="fixed top-0 left-0 right-0 h-1.5 bg-[#facc15] origin-left z-[60]"
          style={{ scaleX }}
        />

        <div>
          {/* HEADER BANNER HIJAU & KUNING */}
          <section className="bg-[#065f46] text-white py-14 sm:py-16 relative overflow-hidden">
            <div className="pointer-events-none absolute -right-16 -top-16 w-64 h-64 bg-[#047857]/60 rotate-12" />
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
              <span className="inline-block bg-[#064e3b] border border-[#facc15]/40 text-white text-xs font-extrabold tracking-widest uppercase px-4 py-1.5 mb-4">
                Informasi Resmi PPDB
              </span>
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-black italic uppercase tracking-tight text-[#facc15] drop-shadow-[2px_2px_0px_rgba(0,0,0,0.35)] mb-3">
                Alur, Jadwal & Persyaratan
              </h1>
              <p className="text-white text-base sm:text-lg font-medium">
                Tahun Pelajaran 2026/2027 — SMKN 1 Simpang Pematang
              </p>
            </div>
          </section>

          {/* SECTION 1: ALUR PENDAFTARAN (4 LANGKAH) */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6">
            <ScrollReveal direction="up" delay={0.1}>
              <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-widest text-[#065f46] mb-1">
                    Tahapan Seleksi
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                    Alur Pendaftaran Online
                  </h2>
                </div>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 bg-[#065f46] hover:bg-[#047857] text-white text-xs sm:text-sm font-bold px-5 py-3 transition-colors shadow-md"
                >
                  Mulai Daftar Sekarang <FaArrowRight />
                </Link>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {alurLangkah.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-slate-200 border-t-4 border-t-[#065f46] p-6 shadow-md hover:shadow-xl transition-shadow flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div className="w-11 h-11 bg-[#065f46] text-white flex items-center justify-center text-xl">
                          {item.icon}
                        </div>
                        <span className="text-2xl font-black text-slate-200">
                          {item.step}
                        </span>
                      </div>
                      <h3 className="text-lg font-extrabold text-slate-900 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed font-medium">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollReveal>
          </section>

          {/* SECTION 2: JADWAL & PERSYARATAN */}
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 pb-20 grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Kolom Kiri: Jadwal (Table Style) */}
            <div className="space-y-5">
              <ScrollReveal direction="right" delay={0.2}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-[#065f46] flex items-center justify-center text-[#facc15] shadow-md">
                    <FaCalendarAlt size={20} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    Jadwal Pelaksanaan
                  </h3>
                </div>

                <div className="bg-white border border-slate-200 border-t-4 border-t-[#065f46] overflow-hidden shadow-lg shadow-slate-200/50">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#064e3b] text-white">
                        <th className="p-4 sm:p-5 text-xs font-bold uppercase tracking-widest">
                          Kegiatan
                        </th>
                        <th className="p-4 sm:p-5 text-xs font-bold text-[#facc15] uppercase tracking-widest">
                          Tanggal
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {jadwal.map((item, i) => (
                        <tr key={i} className="hover:bg-emerald-50/40 transition-colors group">
                          <td className="p-4 sm:p-5">
                            <p className="font-bold text-slate-800 text-sm group-hover:text-[#065f46] transition-colors">
                              {item.event}
                            </p>
                            <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-1.5">
                              <FaClock className="text-[#065f46]" /> {item.time}
                            </p>
                          </td>
                          <td className="p-4 sm:p-5 text-sm font-bold text-slate-700 whitespace-nowrap">
                            {item.date}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </ScrollReveal>
            </div>

            {/* Kolom Kanan: Persyaratan (Checklist Style) */}
            <div className="space-y-5">
              <ScrollReveal direction="left" delay={0.3}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-[#fbbf24] flex items-center justify-center text-slate-900 shadow-md">
                    <FaFileSignature size={20} />
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                    Persyaratan Berkas
                  </h3>
                </div>

                <div className="bg-white border border-slate-200 border-t-4 border-t-[#fbbf24] p-6 md:p-8 shadow-lg shadow-slate-200/50">
                  <div className="grid grid-cols-1 gap-2">
                    {persyaratan.map((item, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-3.5 p-3 hover:bg-emerald-50/50 transition-colors border border-transparent hover:border-emerald-100 group"
                      >
                        <FaRegCheckCircle className="text-[#065f46] mt-0.5 shrink-0 text-lg group-hover:scale-110 transition-transform" />
                        <span className="text-sm md:text-base font-semibold text-slate-700 leading-relaxed group-hover:text-slate-900">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <ScrollReveal direction="up" delay={0.4}>
          <div className="bg-[#065f46] border-t-4 border-[#facc15] py-14 text-center relative z-10 -mb-1 select-none px-4">
            <h3 className="text-white font-black text-2xl md:text-3xl mb-6 tracking-tight">
              Siap Bergabung Bersama Kami?
            </h3>
            <Link
              to="/register"
              className="inline-block bg-[#facc15] text-slate-900 px-10 py-4 font-extrabold hover:bg-[#fbbf24] transition-all duration-300 shadow-xl hover:-translate-y-1"
            >
              Daftar Sekarang
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </PageTransition>
  );
}