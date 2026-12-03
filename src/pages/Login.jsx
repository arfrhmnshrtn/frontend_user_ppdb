import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaPhoneAlt, FaLock, FaSignInAlt, FaEye, FaEyeSlash } from 'react-icons/fa';
import Swal from 'sweetalert2';
import api from '../services/api'; // 1. Tambahkan import API

export default function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ no_hp: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);

  // Redirect langsung ke dashboard jika token masih ada di localStorage
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/siswa/dashboard', { replace: true });
    }
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // 2. Ubah fungsi menjadi async
  const handleSubmit = async (e) => {
    e.preventDefault();

    Swal.fire({
      title: 'Menghubungkan...',
      text: 'Mohon tunggu sebentar',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    try {
      // 1. Tembak API Login
      const response = await api.post('/auth/login', {
        no_hp: formData.no_hp,
        password: formData.password
      });

      // 2. Gunakan tanda tanya (?.) agar aman dan tidak bikin web crash jika data belum dikirim server
      const token = response?.data?.data?.token;
      
      if (token) {
        localStorage.setItem('token', token);
        
        const userData = {
          id: response?.data?.data?.id,
          name: response?.data?.data?.name,
          no_hp: response?.data?.data?.no_hp
        };
        localStorage.setItem('user', JSON.stringify(userData));

        Swal.fire({
          icon: 'success',
          title: 'Login Berhasil',
          text: response?.data?.message || 'Selamat datang kembali di Portal SPMB!',
          confirmButtonColor: '#065f46',
          timer: 1500,
          showConfirmButton: false
        }).then(() => {
          navigate('/siswa/dashboard');
        });
        
      } else {
        // Jika login berhasil di sistem tapi token tidak mendarat dengan benar
        throw new Error("Token tidak ditemukan dalam respon server.");
      }

    } catch (error) {
      // 3. Menangkap pesan error dari NestJS dengan aman
      const pesanError = error.response?.data?.message || error.message || 'Nomor HP atau password salah. Silakan coba lagi.';
      
      Swal.fire({
        icon: 'error',
        title: 'Login Gagal',
        text: typeof pesanError === 'object' ? pesanError[0] : pesanError,
        confirmButtonColor: '#ef4444'
      });
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] bg-slate-50 flex flex-col justify-center py-6 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Masuk Portal SPMB
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Belum punya akun?{' '}
          <Link to="/register" className="font-bold text-[#065f46] hover:text-[#047857] transition-colors">
            Daftar di sini
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-4 shadow-xl shadow-slate-200/50 sm:px-10 border border-slate-200 border-t-4 border-t-[#065f46]">
          <form className="space-y-6" onSubmit={handleSubmit}>
            
            {/* INPUT NO HP */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">No. HP / WhatsApp</label>
              <div className="relative shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaPhoneAlt />
                </div>
                <input
                  type="tel" name="no_hp" required
                  className="focus:ring-[#065f46] focus:border-[#065f46] focus:outline-none block w-full pl-10 sm:text-sm border-slate-200 py-3 border transition-all"
                  placeholder="Masukkan nomor HP terdaftar"
                  value={formData.no_hp} onChange={handleChange}
                />
              </div>
            </div>

            {/* INPUT PASSWORD */}
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-1">Password</label>
              <div className="relative shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <FaLock />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'} name="password" required
                  className="focus:ring-[#065f46] focus:border-[#065f46] focus:outline-none block w-full pl-10 pr-10 sm:text-sm border-slate-200 py-3 border transition-all"
                  placeholder="Masukkan password"
                  value={formData.password} onChange={handleChange}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-[#065f46] transition-colors"
                  tabIndex={-1}
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              <div className="mt-2 text-right">
                <Link
                  to="/forgot-password"
                  className="text-xs font-bold text-[#065f46] hover:text-[#047857] transition-colors"
                >
                  Lupa Password?
                </Link>
              </div>
            </div>

            <div>
              <button 
                type="submit" 
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent shadow-md text-sm font-bold text-white bg-[#065f46] hover:bg-[#047857] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#065f46] transition-all active:scale-95 shadow-emerald-200"
              >
                <FaSignInAlt /> Masuk Ke Portal
              </button>
            </div>

            <div className="text-center">
              <Link to="/alur" className="text-xs text-slate-400 hover:text-[#065f46] transition-colors">
                Lupa password atau kendala teknis? Hubungi Panitia
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}