import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  FaEdit, FaPrint, FaClock, FaExclamationTriangle, 
  FaCheckCircle, FaSignOutAlt, FaInfoCircle, 
  FaTimesCircle, FaFileSignature, FaArrowRight,
  FaBullhorn
} from 'react-icons/fa';
import Swal from 'sweetalert2';
import api from '../../services/api';

export default function DashboardSiswa() {
  const navigate = useNavigate();
  const userData = JSON.parse(localStorage.getItem('user')) || { name: 'Siswa' };

  const [statusData, setStatusData] = useState({
    status: 'LOADING',
    notes: []
  });

  // =========================================================================
  // 🛡️ EFFECT DIPERBARUI: DILENGKAPI "SATPAM" PENJAGA TOKEN
  // =========================================================================
  useEffect(() => {
    let isMounted = true;

    // SATPAM 1: Cek apakah token masih ada di Local Storage saat halaman dibuka?
    const token = localStorage.getItem('token');
    if (!token) {
      // Jika token tidak ada (sudah dihapus), langsung usir ke halaman login!
      navigate('/login', { replace: true });
      return; 
    }

    const fetchStatus = async () => {
      try {
        const response = await api.get('/users/registration-status');
        
        if (isMounted) {
          const currentStatus = response.data?.data?.verification_status?.toUpperCase();
          setStatusData({
            status: currentStatus ? currentStatus : 'BELUM_DAFTAR',
            notes: response.data?.data?.documents_need_revision || []
          });
        }
      } catch (error) {
        if (isMounted) {
          // SATPAM 2: Deteksi jika API Arief menolak karena token kadaluarsa/salah (Error 401)
          if (error.response && error.response.status === 401) {
            console.log("Sesi tidak valid! Mengeluarkan paksa...");
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login', { replace: true });
          } else {
            // Jika error lain (misal server down), set ke belum daftar
            setStatusData({ status: 'BELUM_DAFTAR', notes: [] });
          }
        }
      }
    };

    fetchStatus();

    return () => {
      isMounted = false;
    };
  }, [navigate]); // Pastikan navigate masuk di sini

  const handleLogout = () => {
    Swal.fire({
      title: 'Keluar dari Portal?',
      text: 'Sesi Anda akan diakhiri.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, Keluar',
      cancelButtonText: 'Batal'
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
      }
    });
  };

  const renderStatusAndMenu = () => {
    if (statusData.status === 'LOADING') {
      return (
        <div className="bg-white border border-slate-200 p-8 sm:p-12 text-center shadow-lg shadow-slate-200/50">
          <div className="animate-spin w-9 h-9 sm:w-10 sm:h-10 border-4 border-[#065f46] border-t-transparent mx-auto mb-4"></div>
          <p className="text-sm sm:text-base text-slate-500 font-bold">Memuat sinkronisasi data...</p>
        </div>
      );
    }

    switch (statusData.status) {
      
      case 'BELUM_DAFTAR':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-white border border-slate-200 border-t-4 border-t-[#facc15] p-5 sm:p-8 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 shadow-sm">
              <div className="w-14 h-14 sm:w-20 sm:h-20 bg-emerald-50 text-[#065f46] border border-emerald-200 flex items-center justify-center text-2xl sm:text-4xl shrink-0">
                <FaFileSignature />
              </div>
              <div className="text-center sm:text-left flex-1">
                <h3 className="text-lg sm:text-2xl font-black text-slate-800 mb-1.5 sm:mb-2 tracking-tight">
                  Status: Segera Upload Berkas
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                  Data Anda belum masuk ke sistem kami. Silakan isi formulir biodata dan unggah dokumen persyaratan untuk melanjutkan proses seleksi.
                </p>
              </div>
            </div>

            {/* SINYAL PENDAFTARAN BARU */}
            <Link
              to="/siswa/daftar"
              className="group bg-white hover:bg-[#065f46] border border-slate-200 hover:border-transparent transition-all duration-300 p-4 sm:p-8 flex items-center justify-between gap-3 shadow-lg shadow-slate-200/50 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 sm:gap-6 min-w-0">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-emerald-50 text-[#065f46] flex items-center justify-center text-xl sm:text-3xl shrink-0 group-hover:bg-[#facc15] group-hover:text-[#064e3b] transition-colors">
                  <FaEdit />
                </div>
                <div className="min-w-0">
                  <h4 className="font-black text-slate-900 group-hover:text-white text-base sm:text-xl tracking-tight transition-colors">
                    Formulir Biodata Pendaftaran
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 group-hover:text-emerald-100 font-medium mt-0.5 sm:mt-1 transition-colors">
                    Isi data diri &amp; unggah berkas pendaftaran asli.
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-slate-300 group-hover:text-[#facc15] text-lg sm:text-2xl shrink-0 transition-colors" />
            </Link>
          </div>
        );

      case 'REVISI':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-amber-50 border border-amber-200 border-t-4 border-t-[#fbbf24] p-5 sm:p-8 shadow-sm">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
                <div className="w-14 h-14 sm:w-20 sm:h-20 bg-amber-200 text-amber-800 flex items-center justify-center text-2xl sm:text-4xl shrink-0">
                  <FaExclamationTriangle />
                </div>
                <div className="flex-1 w-full">
                  <h3 className="text-lg sm:text-2xl font-black text-amber-900 mb-1.5 sm:mb-2 tracking-tight text-center sm:text-left">
                    Status: Revisi Berkas Dibutuhkan!
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-800 font-medium mb-4 text-center sm:text-left">
                    Panitia menemukan ketidaksesuaian pada dokumen yang Anda unggah. Perbaiki segera berdasarkan catatan berikut:
                  </p>
                  
                  <div className="bg-white/80 p-4 sm:p-5 border border-amber-200">
                    <ul className="list-disc pl-4 sm:pl-5 text-xs sm:text-sm text-amber-900 font-bold space-y-2">
                      {statusData.notes.map((note, idx) => (
                        <li key={idx}>
                          <span className="uppercase text-amber-700">{note.type.replace(/_/g, ' ')}</span>: {note.keterangan}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <Link 
              to="/siswa/daftar" 
              state={{ isRevisi: true, notes: statusData.notes }} 
              className="group bg-white hover:bg-amber-600 border border-slate-200 hover:border-transparent transition-all duration-300 p-4 sm:p-8 flex items-center justify-between gap-3 shadow-lg shadow-slate-200/50 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 sm:gap-6 min-w-0">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-amber-50 text-amber-600 flex items-center justify-center text-xl sm:text-3xl shrink-0 group-hover:bg-white transition-colors">
                  <FaEdit />
                </div>
                <div className="min-w-0">
                  <h4 className="font-black text-slate-900 group-hover:text-white text-base sm:text-xl tracking-tight transition-colors">
                    Perbaiki &amp; Upload Ulang Berkas
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 group-hover:text-amber-100 font-medium mt-0.5 sm:mt-1 transition-colors">
                    Ganti berkas yang ditandai salah dengan file baru.
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-slate-300 group-hover:text-white text-lg sm:text-2xl shrink-0 transition-colors" />
            </Link>
          </div>
        );

      case 'TERVERIFIKASI':
      case 'VERIFIED':
      case 'APPROVED':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="bg-emerald-50 border border-emerald-200 border-t-4 border-t-[#065f46] p-5 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
              <div className="w-14 h-14 sm:w-20 sm:h-20 bg-[#065f46] text-[#facc15] flex items-center justify-center text-2xl sm:text-4xl shrink-0">
                <FaCheckCircle />
              </div>
              <div className="text-center sm:text-left flex-1">
                <h3 className="text-lg sm:text-2xl font-black text-emerald-950 mb-1.5 sm:mb-2 tracking-tight">
                  Status: Berkas Terverifikasi!
                </h3>
                <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed font-medium">
                  Selamat! Data dan dokumen pendaftaran Anda telah disetujui. Langkah Anda selanjutnya adalah mencetak Kartu Peserta Ujian.
                </p>
              </div>
            </div>

            <Link
              to="/siswa/pengumuman"
              className="group bg-white hover:bg-[#065f46] border border-slate-200 hover:border-transparent transition-all duration-300 p-4 sm:p-8 flex items-center justify-between gap-3 shadow-lg shadow-slate-200/50 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 sm:gap-6 min-w-0">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-emerald-50 text-[#065f46] flex items-center justify-center text-xl sm:text-3xl shrink-0 group-hover:bg-[#facc15] group-hover:text-[#064e3b] transition-colors">
                  <FaPrint />
                </div>
                <div className="min-w-0">
                  <h4 className="font-black text-slate-900 group-hover:text-white text-base sm:text-xl tracking-tight transition-colors">
                    Cetak Kartu Ujian
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 group-hover:text-emerald-100 font-medium mt-0.5 sm:mt-1 transition-colors">
                    Unduh PDF Kartu Peserta dan ketahui lokasi tes Anda.
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-slate-300 group-hover:text-[#facc15] text-lg sm:text-2xl shrink-0 transition-colors" />
            </Link>

            <Link
              to="/siswa/hasil-seleksi"
              className="group bg-white hover:bg-[#064e3b] border border-slate-200 hover:border-transparent transition-all duration-300 p-4 sm:p-8 flex items-center justify-between gap-3 shadow-lg shadow-slate-200/50 cursor-pointer"
            >
              <div className="flex items-center gap-3.5 sm:gap-6 min-w-0">
                <div className="w-12 h-12 sm:w-16 sm:h-16 bg-amber-50 text-amber-600 flex items-center justify-center text-xl sm:text-3xl shrink-0 group-hover:bg-[#facc15] group-hover:text-[#064e3b] transition-colors">
                  <FaBullhorn />
                </div>
                <div className="min-w-0">
                  <h4 className="font-black text-slate-900 group-hover:text-white text-base sm:text-xl tracking-tight transition-colors">
                    Pengumuman Kelulusan
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-500 group-hover:text-emerald-100 font-medium mt-0.5 sm:mt-1 transition-colors">
                    Cek hasil akhir seleksi tes masuk SPMB di sini.
                  </p>
                </div>
              </div>
              <FaArrowRight className="text-slate-300 group-hover:text-[#facc15] text-lg sm:text-2xl shrink-0 transition-colors" />
            </Link>
          </div>
        );

      case 'REJECTED':
        return (
          <div className="bg-red-50 border border-red-200 border-t-4 border-t-red-600 p-6 sm:p-10 text-center shadow-lg shadow-red-100">
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-white text-red-600 flex items-center justify-center text-3xl sm:text-5xl mx-auto mb-4 sm:mb-6 shadow-sm">
              <FaTimesCircle />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-red-900 mb-2 sm:mb-3 tracking-tight">
              Status: Pendaftaran Ditolak
            </h3>
            <p className="text-xs sm:text-sm text-red-800 leading-relaxed font-medium max-w-2xl mx-auto">
              Berdasarkan hasil verifikasi Panitia, mohon maaf Anda tidak memenuhi syarat atau kualifikasi pendaftaran SPMB tahun ini.
            </p>
          </div>
        );

      default:
        return (
          <div className="bg-emerald-50 border border-emerald-200 p-6 sm:p-10 text-center shadow-md relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-[#facc15] animate-pulse"></div>
            <div className="w-16 h-16 sm:w-24 sm:h-24 bg-white text-[#065f46] flex items-center justify-center text-3xl sm:text-5xl mx-auto mb-4 sm:mb-6 shadow-sm border border-emerald-100">
              <FaClock />
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-emerald-950 mb-2 sm:mb-3 tracking-tight">
              Status: Menunggu Verifikasi
            </h3>
            <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed font-medium max-w-2xl mx-auto">
              Berkas pendaftaran Anda telah kami terima dan saat ini masuk ke dalam antrean pengecekan oleh Panitia Admin. Mohon cek halaman ini secara berkala.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="bg-slate-100 min-h-screen py-6 sm:py-10 font-sans">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* HEADER DASHBOARD */}
        <div className="mb-6 sm:mb-8 bg-white border border-slate-200 border-t-4 border-t-[#065f46] p-5 sm:p-7 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-[11px] sm:text-xs font-extrabold tracking-[0.2em] text-[#065f46] uppercase mb-1.5">
              Portal Calon Siswa SPMB
            </h2>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 tracking-tight leading-tight break-words">
              Halo, {userData.name}!
            </h1>
          </div>
          <button
            onClick={handleLogout}
            className="self-start sm:self-center inline-flex items-center gap-2 text-xs sm:text-sm text-red-600 hover:text-white font-bold transition-all px-4 py-2.5 border border-red-200 bg-red-50 hover:bg-red-600 shrink-0"
          >
            <FaSignOutAlt /> Keluar Sistem
          </button>
        </div>

        {/* KONTEN UTAMA */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-8">
          <div className="lg:col-span-2">
            {renderStatusAndMenu()}
          </div>
          <div className="space-y-6">
            <div className="bg-[#064e3b] text-white p-5 sm:p-8 shadow-xl border-t-4 border-t-[#facc15] relative overflow-hidden group">
              <div className="pointer-events-none absolute -top-10 -right-10 w-40 h-40 bg-[#047857] blur-3xl opacity-40"></div>
              <div className="relative z-10">
                <h4 className="font-black text-lg sm:text-xl mb-3 sm:mb-5 flex items-center gap-2.5 text-white">
                  <FaInfoCircle className="text-[#facc15]" /> Pusat Bantuan
                </h4>
                <p className="text-xs sm:text-sm text-emerald-100 leading-relaxed mb-5 font-medium">
                  Pastikan nomor telepon/WhatsApp Anda selalu aktif selama masa pendaftaran. Jika mengalami kendala teknis sistem, segera hubungi admin.
                </p>
                <div className="space-y-4">
                  <div className="bg-[#065f46] p-4 sm:p-5 border border-emerald-700">
                    <p className="text-[10px] text-[#facc15] font-bold uppercase tracking-wider mb-1">
                      WhatsApp Panitia (CS)
                    </p>
                    <p className="text-lg sm:text-xl font-black tracking-tight text-white">
                      0815-4117-9123
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}