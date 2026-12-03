import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FaGraduationCap,
  FaFlag,
  FaBuilding,
  FaWhatsapp,
  FaFileAlt,
  FaChevronDown,
  FaCommentDots,
  FaTimes,
  FaRobot,
  FaTrophy,
  FaAward,
  FaCheckCircle,
  FaArrowRight,
} from 'react-icons/fa';
import { motion, AnimatePresence } from 'framer-motion';
import Swal from 'sweetalert2';
import PageTransition from '../components/PageTransition';

// =====================================================================
// HALAMAN UTAMA (HOME)
// =====================================================================
export default function Home() {
  const [isChatMenuOpen, setIsChatMenuOpen] = useState(false);
  const [openSection, setOpenSection] = useState(null);
  const chatMenuRef = useRef(null);

  useEffect(() => {
    if (!isChatMenuOpen) return;

    const handleClickOutside = (event) => {
      if (chatMenuRef.current && !chatMenuRef.current.contains(event.target)) {
        setIsChatMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isChatMenuOpen]);

  const toggleSection = (id) => {
    setOpenSection((prev) => (prev === id ? null : id));
  };

  const handleDownloadSPTJM = () => {
    Swal.fire({
      icon: 'info',
      title: 'Formulir SPTJM',
      text: 'Dokumen SPTJM (Surat Pertanggung Jawaban Mutlak) bermaterai 10.000 dapat disiapkan dan diunggah pada tahap pengisian berkas di Portal Siswa.',
      confirmButtonColor: '#065f46',
      confirmButtonText: 'Mengerti',
    });
  };

  const infoItems = [
    {
      id: 'tata-cara',
      title: 'Tata Cara Pendaftaran',
      content: (
        <div className="space-y-3 text-sm text-slate-700">
          <ol className="list-decimal pl-5 space-y-1.5 font-medium">
            <li>Klik menu <strong>Portal Siswa</strong> atau daftar akun baru menggunakan Nomor HP aktif.</li>
            <li>Masukkan kode OTP yang dikirim untuk mengaktifkan akun pendaftaran.</li>
            <li>Login ke Portal Siswa menggunakan Nomor HP dan Password yang telah dibuat.</li>
            <li>Lengkapi formulir biodata, pilih jurusan, dan unggah seluruh berkas persyaratan.</li>
            <li>Pantau status verifikasi di Dashboard Siswa.</li>
            <li>Setelah verifikasi berhasil selanjutnya cetak kartu ujian.</li>
            <li>Ikuti proses ujian tes di sekolah.</li>
            <li>Tunggu hasil seleksi di halaman dahsboard.</li>
          </ol>
          <div className="pt-2">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 bg-[#065f46] hover:bg-[#047857] text-white text-xs font-bold px-4 py-2.5 transition-colors"
            >
              Buat Akun Pendaftaran <FaArrowRight />
            </Link>
          </div>
        </div>
      ),
    },
    {
      id: 'persyaratan',
      title: 'Persyaratan Pendaftaran',
      content: (
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700 font-medium">
          {[
            'Fotokopi Ijazah (Lulusan 2025) / SKL Asli (Lulusan 2026)',
            'Surat Keterangan Akreditasi Sekolah',
            'Pas Foto 3x4 Background Merah',
            'Fotokopi Kartu Keluarga (KK)',
            'Fotokopi Akta Kelahiran',
            'Fotokopi KTP Ayah & Ibu',
            'Fotokopi Raport (Identitas s.d Semester 5)',
            'SPTJM (Surat Pertanggung Jawaban Mutlak) Bermaterai',
            'SK Pengurus OSIS / Pramuka (Jika memiliki)',
          ].map((item, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <FaCheckCircle className="text-[#065f46] mt-1 shrink-0 text-xs" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ),
    },
    {
      id: 'alur',
      title: 'Alur Pendaftaran',
      content: (
        <div className="space-y-3 text-sm text-slate-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { event: 'Pendaftaran & Verifikasi Berkas', date: '15 - 19 Juni 2026' },
              { event: 'Tes Bakat dan Minat', date: '20 Juni 2026' },
              { event: 'Pengumuman Hasil Seleksi', date: '24 Juni 2026' },
              { event: 'Daftar Ulang Siswa', date: '24 - 25 Juni 2026' },
            ].map((j, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 p-3">
                <p className="font-bold text-slate-900">{j.event}</p>
                <p className="text-xs text-[#065f46] font-bold mt-0.5">{j.date}</p>
              </div>
            ))}
          </div>
          <div className="pt-1">
            <Link
              to="/alur"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#065f46] hover:underline"
            >
              Lihat Jadwal & Informasi Lengkap <FaArrowRight />
            </Link>
          </div>
        </div>
      ),
    },
    {
      id: 'jurusan',
      title: 'Daftar Jurusan',
      content: (
        <div className="space-y-3 text-sm text-slate-700">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { kode: 'ATP', nama: 'Agribisnis Tanaman Perkebunan' },
              { kode: 'TKRO', nama: 'Teknik Kendaraan Ringan Otomotif' },
              { kode: 'TKJ', nama: 'Teknik Komputer & Jaringan' },
              { kode: 'AKL', nama: 'Akuntansi & Keuangan Lembaga' },
            ].map((j, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 p-3 flex items-center gap-3">
                <span className="bg-[#065f46] text-[#facc15] text-xs font-black px-2.5 py-1">
                  {j.kode}
                </span>
                <span className="font-bold text-slate-800">{j.nama}</span>
              </div>
            ))}
          </div>
          <div className="pt-1">
            <Link
              to="/jurusan"
              className="inline-flex items-center gap-2 text-xs font-bold text-[#065f46] hover:underline"
            >
              Lihat Detail Program Keahlian <FaArrowRight />
            </Link>
          </div>
        </div>
      ),
    },
  ];

  return (
    <PageTransition>
      <div className="bg-slate-100 min-h-screen relative">
        {/* HERO SECTION */}
        <section className="relative bg-[#065f46] text-white overflow-hidden">
          {/* Dekorasi Bentuk Latar Belakang (Hijau & Kuning) */}
          <div className="pointer-events-none absolute -left-24 -bottom-24 w-72 h-72 bg-[#047857]/60 rotate-12" />
          <div className="pointer-events-none absolute right-0 top-0 w-1/2 h-full bg-[#064e3b]/55 -skew-x-12 translate-x-24" />

          {/* Ikon Dekoratif Garis di Pojok Kanan Atas */}
          <div className="pointer-events-none hidden md:flex items-center gap-8 absolute top-8 right-12 text-[#facc15]/25 z-10">
            <FaTrophy className="text-5xl -rotate-12" />
            <FaAward className="text-6xl rotate-12" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-8 pt-10 lg:pt-14">
              {/* KOLOM KIRI: JUDUL & HIGHLIGHTS */}
              <div className="lg:col-span-8 pb-10 lg:pb-14">
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black italic uppercase tracking-tight text-[#facc15] drop-shadow-[2px_3px_0px_rgba(0,0,0,0.45)] leading-tight">
                  PENERIMAAN PESERTA DIDIK BARU
                </h1>
                <p className="text-2xl sm:text-3xl font-extrabold italic text-white mt-1 mb-10">
                  2026/2027
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-6">
                  <div className="flex items-center gap-3">
                    <FaGraduationCap className="text-[#facc15] text-2xl shrink-0" />
                    <span className="text-xs sm:text-sm font-bold leading-snug">
                      Guru<br />Berkompeten
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FaFlag className="text-[#facc15] text-2xl shrink-0" />
                    <span className="text-xs sm:text-sm font-bold leading-snug">
                      4 Kompetensi<br />Keahlian
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FaBuilding className="text-[#facc15] text-2xl shrink-0" />
                    <span className="text-xs sm:text-sm font-bold leading-snug">
                      Fasilitas<br />Terbaik
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <FaWhatsapp className="text-[#facc15] text-2xl shrink-0" />
                    <span className="text-xs sm:text-sm font-bold leading-snug">
                      Info Pendaftaran :<br />0815-4117-9123
                    </span>
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN: FOTO SISWA SMK */}
              <div className="lg:col-span-4 flex justify-center lg:justify-end self-end">
                <img
                  src="/students-hero.jpg"
                  alt="Siswa SMKN 1 Simpang Pematang"
                  className="w-72 sm:w-80 lg:w-full max-w-sm object-contain object-bottom select-none"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION KARTU INFORMASI SPMB */}
        <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="bg-white border border-slate-200 shadow-lg p-6 sm:p-10">
            <h2 className="text-center text-base sm:text-lg font-extrabold text-slate-800 uppercase tracking-wide mb-8">
              PPDB SMKN 1 SIMPANG PEMATANG
            </h2>

            <div className="space-y-3">
              {infoItems.map((item) => {
                const isOpen = openSection === item.id;
                return (
                  <div key={item.id} className="border border-slate-200">
                    <button
                      type="button"
                      onClick={() => toggleSection(item.id)}
                      className="w-full bg-[#064e3b] hover:bg-[#065f46] text-white px-5 py-3.5 flex items-center justify-between text-left transition-colors"
                    >
                      <span className="flex items-center gap-3 font-bold text-sm sm:text-base">
                        <FaFileAlt className="text-[#facc15] shrink-0" />
                        <span>{item.title}</span>
                      </span>
                      <FaChevronDown
                        className={`text-xs text-white/80 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''
                          }`}
                      />
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden bg-white"
                        >
                          <div className="p-5 border-t border-slate-200">
                            {item.content}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>

            {/* GARIS PUTUS-PUTUS PEMISAH */}
            <div className="border-t-2 border-dashed border-slate-300 my-8" />

            {/* TOMBOL DOWNLOAD SPTJM */}
            <div className="text-center">
              <button
                type="button"
                onClick={handleDownloadSPTJM}
                className="inline-flex items-center gap-2.5 bg-[#fbbf24] hover:bg-[#f59e0b] text-white font-bold text-sm px-6 py-3 shadow-md transition-all active:scale-95"
              >
                <FaFileAlt />
                <span>Download SPTJM</span>
              </button>
            </div>
          </div>
        </section>

        {/* FLOATING MENU TOMBOL CHAT */}
        <div ref={chatMenuRef} className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
          <AnimatePresence>
            {isChatMenuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 15, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="mb-3 w-72 bg-white border border-slate-200 overflow-hidden"
              >
                <div className="bg-[#064e3b] text-white px-4 py-3 border-b border-emerald-900">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#facc15]">Layanan Bantuan</p>
                  <h4 className="text-sm font-extrabold">Pilih Saluran Chat</h4>
                </div>

                <div className="divide-y divide-slate-100">
                  {/* Opsi 1: Chat dengan Asisten AI */}
                  <Link
                    to="/chat-ai"
                    className="w-full flex items-center gap-3.5 p-4 text-left hover:bg-emerald-50 transition-colors group"
                  >
                    <div className="w-10 h-10 bg-emerald-100 text-emerald-700 flex items-center justify-center text-xl shrink-0 group-hover:bg-[#065f46] group-hover:text-[#facc15] transition-colors">
                      <FaRobot />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-800 group-hover:text-[#065f46] transition-colors">
                        Chat dengan Asisten AI
                      </p>
                      <p className="text-xs text-slate-500 font-medium">
                        Tanya jawab otomatis seputar SPMB
                      </p>
                    </div>
                  </Link>

                  {/* Opsi 2: Chat WA Panitia */}
                  <button
                    type="button"
                    className="w-full flex items-center gap-3.5 p-4 text-left hover:bg-amber-50 transition-colors group"
                  >
                    <div className="w-10 h-10 bg-amber-100 text-amber-600 flex items-center justify-center text-xl shrink-0 group-hover:bg-[#facc15] group-hover:text-slate-900 transition-colors">
                      <FaWhatsapp />
                    </div>
                    <div>
                      <p className="text-sm font-extrabold text-slate-800 group-hover:text-amber-600 transition-colors">
                        Chat WA Panitia
                      </p>
                      <p className="text-xs text-slate-500 font-medium">
                        Hubungi langsung panitia SPMB
                      </p>
                    </div>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Tombol Utama Toggle Chat */}
          <button
            type="button"
            onClick={() => setIsChatMenuOpen(!isChatMenuOpen)}
            className="flex items-center gap-2.5 bg-[#065f46] hover:bg-[#047857] text-white px-5 py-3.5 font-bold text-sm shadow-xl shadow-emerald-900/30 transition-all active:scale-95"
          >
            {isChatMenuOpen ? (
              <FaTimes className="text-lg" />
            ) : (
              <FaCommentDots className="text-lg" />
            )}
          </button>
        </div>
      </div>
    </PageTransition>
  );
}