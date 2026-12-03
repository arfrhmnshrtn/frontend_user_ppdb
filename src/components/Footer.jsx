import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaFacebook, FaInstagram, FaYoutube } from 'react-icons/fa';
// Import logo dari folder assets
import logoSekolah from '../assets/logo.png';

export default function Footer({ minimal = false }) {
  return (
    <footer className={`bg-[#064e3b] text-emerald-100 font-sans ${minimal ? 'py-6' : 'pt-20 pb-10'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {!minimal && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-12 mb-16">
            
            {/* Brand & Logo Section */}
            <div className="md:col-span-7 space-y-6">
              <div className="flex items-center gap-4">
                <div className="bg-white p-1.5 shadow-lg">
                  <img 
                    src={logoSekolah} 
                    alt="Logo SMKN 1" 
                    className="w-14 h-14 object-contain" 
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-black text-white leading-tight">SMKN 1</h2>
                  <p className="text-sm font-bold text-[#facc15] tracking-[0.2em] uppercase">Simpang Pematang</p>
                </div>
              </div>
              <p className="text-emerald-200/80 leading-relaxed max-w-sm">
                Mewujudkan tenaga kerja tingkat menengah yang profesional, berakhlak mulia, dan siap bersaing di era industri global.
              </p>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 bg-emerald-800 flex items-center justify-center hover:bg-[#facc15] hover:text-slate-900 transition-all"><FaFacebook /></a>
                <a href="#" className="w-10 h-10 bg-emerald-800 flex items-center justify-center hover:bg-[#facc15] hover:text-slate-900 transition-all"><FaInstagram /></a>
                <a href="#" className="w-10 h-10 bg-emerald-800 flex items-center justify-center hover:bg-[#facc15] hover:text-slate-900 transition-all"><FaYoutube /></a>
              </div>
            </div>

            {/* Contact Info */}
            <div className="md:col-span-5">
              <h3 className="text-white font-bold text-lg mb-6">Hubungi Kami</h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4">
                  <FaMapMarkerAlt className="mt-1 text-[#facc15]" />
                  <p className="text-sm leading-relaxed">Jl. Jendral Sudirman, Simpang Pematang, Kec. Simpang Pematang, Kab. Mesuji, Lampung.</p>
                </div>
                <div className="flex items-center gap-4">
                  <FaPhoneAlt className="text-[#facc15]" />
                  <p className="text-sm">0815-4117-9123</p>
                </div>
                <div className="flex items-center gap-4">
                  <FaEnvelope className="text-[#facc15]" />
                  <p className="text-sm">smknsatusp@gmail.com</p>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* Bottom Copyright */}
        <div className={`${minimal ? '' : 'border-t border-emerald-800 pt-10'} text-center`}>
          <p className="text-xs font-medium text-emerald-200/70 tracking-widest uppercase">
            © {new Date().getFullYear()} SMKN 1 SIMPANG PEMATANG. ALL RIGHTS RESERVED.
          </p>
        </div>
      </div>
    </footer>
  );
}