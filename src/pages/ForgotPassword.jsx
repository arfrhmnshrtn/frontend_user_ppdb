import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaPhoneAlt,
  FaLock,
  FaEye,
  FaEyeSlash,
  FaArrowLeft,
  FaShieldAlt,
  FaCheckCircle,
  FaRedo,
} from 'react-icons/fa';
import Swal from 'sweetalert2';

function maskIdentifierPhone(identifier) {
  const trimmed = String(identifier || '').trim();
  const digitsOnly = trimmed.replace(/[\s\-().+]/g, '');
  if (!/^(62|0)?8\d{6,}$/.test(digitsOnly)) {
    return 'nomor WhatsApp yang terdaftar pada akun Anda';
  }
  const local = digitsOnly.startsWith('62')
    ? `0${digitsOnly.slice(2)}`
    : digitsOnly.startsWith('8')
      ? `0${digitsOnly}`
      : digitsOnly;
  const prefix = local.slice(0, 2);
  const suffix = local.slice(-4);
  return `${prefix}${'*'.repeat(Math.max(4, local.length - 6))}${suffix}`;
}

export default function ForgotPassword() {
  const navigate = useNavigate();
  const apiBaseUrl = import.meta.env.VITE_API_URL;

  const [step, setStep] = useState(1); // 1: identifier, 2: verify OTP, 3: new password
  const [identifier, setIdentifier] = useState('');
  const [otp, setOtp] = useState('');
  const [resetToken, setResetToken] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const [otpExpiresIn, setOtpExpiresIn] = useState(300); // 5 menit
  const [resendCooldown, setResendCooldown] = useState(60); // 60 detik

  useEffect(() => {
    if (step !== 2) return;
    const timer = setInterval(() => {
      setOtpExpiresIn((prev) => (prev > 0 ? prev - 1 : 0));
      setResendCooldown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [step]);

  const formatSeconds = (totalSec) => {
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Tahap 1: Request OTP
  const handleRequestOtp = async (e) => {
    e.preventDefault();
    const cleanId = identifier.trim();
    if (!cleanId) {
      setErrorMsg('Nomor HP atau username wajib diisi.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(`${apiBaseUrl}/auth/forgot-password`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ identifier: cleanId }),
      });

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success) {
        throw new Error(
          resData?.message || 'Gagal mengirim permintaan lupa password.',
        );
      }

      setOtp('');
      setOtpExpiresIn(300);
      setResendCooldown(60);
      setStep(2);

      Swal.fire({
        icon: 'info',
        title: 'Permintaan Diproses',
        text: resData.message,
        confirmButtonColor: '#2563eb',
      });
    } catch (error) {
      setErrorMsg(
        error?.message || 'Terjadi kesalahan saat menghubungi server.',
      );
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP setelah cooldown 60 detik
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(
        `${apiBaseUrl}/auth/forgot-password/resend-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
          body: JSON.stringify({ identifier: identifier.trim() }),
        },
      );

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success) {
        throw new Error(resData?.message || 'Gagal mengirim ulang kode OTP.');
      }

      setOtp('');
      setOtpExpiresIn(300);
      setResendCooldown(60);

      Swal.fire({
        icon: 'success',
        title: 'OTP Dikirim Ulang',
        text: resData.message,
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      setErrorMsg(
        error?.message || 'Gagal mengirim ulang kode OTP. Coba lagi nanti.',
      );
    } finally {
      setLoading(false);
    }
  };

  // Tahap 2: Verifikasi OTP 6 digit
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const cleanOtp = otp.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMsg('Kode OTP harus berupa 6 digit angka.');
      return;
    }

    setLoading(true);
    setErrorMsg('');
    try {
      const response = await fetch(
        `${apiBaseUrl}/auth/forgot-password/verify-otp`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
          body: JSON.stringify({
            identifier: identifier.trim(),
            otp: cleanOtp,
          }),
        },
      );

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success || !resData.data?.resetToken) {
        throw new Error(resData?.message || 'Kode OTP yang kamu masukkan salah.');
      }

      setResetToken(resData.data.resetToken);
      setStep(3);
    } catch (error) {
      setErrorMsg(error?.message || 'Gagal memverifikasi kode OTP.');
    } finally {
      setLoading(false);
    }
  };

  // Tahap 3: Simpan Password Baru
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (newPassword.length < 8) {
      setErrorMsg('Password minimal 8 karakter.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    if (!resetToken) {
      setErrorMsg('Sesi reset tidak valid. Silakan minta kode OTP baru.');
      setStep(1);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${apiBaseUrl}/auth/forgot-password/reset-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'ngrok-skip-browser-warning': 'true',
          },
          body: JSON.stringify({
            resetToken,
            newPassword,
            confirmPassword,
          }),
        },
      );

      const resData = await response.json().catch(() => ({}));
      if (!response.ok || !resData.success) {
        const msg = resData?.message || 'Gagal memperbarui password.';
        if (
          msg.toLowerCase().includes('kedaluwarsa') ||
          msg.toLowerCase().includes('tidak valid') ||
          msg.toLowerCase().includes('digunakan')
        ) {
          setResetToken('');
          setStep(1);
        }
        throw new Error(msg);
      }

      setResetToken('');
      setNewPassword('');
      setConfirmPassword('');

      await Swal.fire({
        icon: 'success',
        title: 'Password Diperbarui',
        text: 'Password berhasil diubah. Silakan login menggunakan password baru.',
        confirmButtonColor: '#2563eb',
      });

      navigate('/login', { replace: true });
    } catch (error) {
      setErrorMsg(error?.message || 'Gagal menyimpan password baru.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md px-4">
        <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
          Lupa Password
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Atur ulang password akun PPDB Anda melalui verifikasi OTP WhatsApp.
        </p>

        {/* Stepper */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs font-bold">
          <span
            className={`px-3 py-1 border ${
              step === 1
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            1. Akun
          </span>
          <span className="text-slate-300">-</span>
          <span
            className={`px-3 py-1 border ${
              step === 2
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            2. OTP
          </span>
          <span className="text-slate-300">-</span>
          <span
            className={`px-3 py-1 border ${
              step === 3
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-500 border-slate-200'
            }`}
          >
            3. Password Baru
          </span>
        </div>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="bg-white py-8 px-6 shadow-xl shadow-slate-200/50 sm:px-10 border border-slate-100">
          {errorMsg && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold">
              {errorMsg}
            </div>
          )}

          {/* TAHAP 1: INPUT NOMOR HP / USERNAME */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  No. HP / WhatsApp Terdaftar
                </label>
                <div className="relative shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <FaPhoneAlt />
                  </div>
                  <input
                    type="text"
                    required
                    disabled={loading}
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-3 sm:text-sm border-slate-200 py-3 border transition-all"
                    placeholder="Contoh: 081234567890"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                  />
                </div>
                <p className="text-xs text-slate-500 mt-2">
                  Kode OTP 6 digit akan dikirimkan ke nomor WhatsApp yang terdaftar pada akun Anda.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                {loading ? 'Mengirim OTP...' : 'Kirim OTP'}
              </button>

              <div className="text-center pt-2">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-600"
                >
                  <FaArrowLeft /> Kembali ke Halaman Login
                </Link>
              </div>
            </form>
          )}

          {/* TAHAP 2: VERIFIKASI OTP 6 DIGIT */}
          {step === 2 && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="bg-blue-50 border border-blue-100 p-4 text-xs text-blue-800 font-semibold flex items-start gap-2.5">
                <FaShieldAlt className="text-blue-600 text-base shrink-0 mt-0.5" />
                <div>
                  <p>
                    Kode OTP telah dikirim ke WhatsApp{' '}
                    <span className="font-black">
                      {maskIdentifierPhone(identifier)}
                    </span>
                    .
                  </p>
                  <p className="mt-1 text-blue-700">
                    Masa berlaku OTP:{' '}
                    <span className="font-black">
                      {otpExpiresIn > 0
                        ? formatSeconds(otpExpiresIn)
                        : 'Kedaluwarsa'}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Kode OTP (6 Digit)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  disabled={loading}
                  value={otp}
                  onChange={(e) =>
                    setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  }
                  placeholder="000000"
                  className="w-full text-center tracking-[0.6em] text-xl font-black py-3 px-4 border border-slate-300 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loading || otp.length !== 6 || otpExpiresIn <= 0}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <FaCheckCircle />
                <span>{loading ? 'Memverifikasi...' : 'Verifikasi OTP'}</span>
              </button>

              <div className="flex items-center justify-between pt-2 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setErrorMsg('');
                  }}
                  className="text-slate-500 hover:text-blue-600"
                >
                  Ubah Akun
                </button>

                <button
                  type="button"
                  disabled={resendCooldown > 0 || loading}
                  onClick={handleResendOtp}
                  className="inline-flex items-center gap-1.5 text-blue-600 hover:text-blue-700 disabled:text-slate-400 disabled:cursor-not-allowed"
                >
                  <FaRedo className={loading ? 'animate-spin' : ''} />
                  <span>
                    {resendCooldown > 0
                      ? `Kirim Ulang (${resendCooldown}d)`
                      : 'Kirim Ulang OTP'}
                  </span>
                </button>
              </div>
            </form>
          )}

          {/* TAHAP 3: FORM PASSWORD BARU */}
          {step === 3 && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Password Baru
                </label>
                <div className="relative shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <FaLock />
                  </div>
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    disabled={loading}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter"
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-10 sm:text-sm border-slate-200 py-3 border"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1">
                  Konfirmasi Password Baru
                </label>
                <div className="relative shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <FaLock />
                  </div>
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    disabled={loading}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi password baru"
                    className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 pr-10 sm:text-sm border-slate-200 py-3 border"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((v) => !v)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                  >
                    {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3 px-4 text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors disabled:opacity-60"
              >
                {loading ? 'Menyimpan...' : 'Simpan Password'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
