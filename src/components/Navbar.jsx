import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaBars, FaTimes, FaSignInAlt } from 'react-icons/fa';
// Import logo dari folder assets
import logoSekolah from '../assets/logo.png';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const navRef = useRef(null);
  const isLoggedIn = Boolean(localStorage.getItem('token'));
  const portalPath = isLoggedIn ? '/siswa/dashboard' : '/login';

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (navRef.current && !navRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
    };
  }, [isOpen]);

  const menuItems = [
    { name: 'Beranda', path: '/' },
    { name: 'Alur & Info', path: '/alur' },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav ref={navRef} className="fixed w-full z-50 shadow-sm">
      {/* Top Bar (Info Kontak) */}
      <div className="bg-[#064e3b] text-white py-2 px-4 hidden md:block">
        <div className="max-w-7xl mx-auto flex justify-between text-xs font-medium">
          <div className="flex gap-6">
            <span className="flex items-center gap-2"><FaEnvelope className="text-[#facc15]" /> smknsatusp@gmail.com</span>
            <span className="flex items-center gap-2"><FaPhoneAlt className="text-[#facc15]" /> 0815-4117-9123</span>
          </div>
          <span className="flex items-center gap-2"><FaMapMarkerAlt className="text-[#facc15]" /> Mesuji, Lampung</span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20">

            {/* Logo & Branding */}
            <Link to="/" className="flex items-center gap-3 group">
              <img
                src={logoSekolah}
                alt="Logo SMKN 1 Simpang Pematang"
                className="w-12 h-12 object-contain group-hover:rotate-3 transition-transform duration-300"
              />
              <div>
                <h1 className="text-xl font-extrabold text-slate-800 leading-tight">PPDB SMKN 1</h1>
                <p className="text-[10px] text-[#065f46] font-bold uppercase tracking-widest">Simpang Pematang</p>
              </div>
            </Link>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-8">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`text-sm font-bold transition-colors ${isActive(item.path) ? 'text-[#065f46]' : 'text-slate-600 hover:text-[#065f46]'
                    }`}
                >
                  {item.name}
                </Link>
              ))}
              <Link
                to={portalPath}
                className="flex items-center gap-2 bg-[#065f46] text-white px-5 py-2.5 font-bold text-sm hover:bg-[#047857] transition-all shadow-md shadow-emerald-200"
              >
                <FaSignInAlt /> Portal Siswa
              </Link>
            </div>

            {/* Mobile Toggle */}
            <div className="md:hidden flex items-center">
              <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600 text-2xl">
                {isOpen ? <FaTimes /> : <FaBars />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-100 py-4 px-4 space-y-3 shadow-xl">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={`block py-3 px-4 font-bold ${isActive(item.path) ? 'bg-emerald-50 text-[#065f46]' : 'text-slate-600'
                }`}
            >
              {item.name}
            </Link>
          ))}
          <Link
            to={portalPath}
            onClick={() => setIsOpen(false)}
            className="block w-full bg-[#065f46] text-white text-center py-3 font-bold"
          >
            Masuk ke Portal
          </Link>
        </div>
      )}
    </nav>
  );
}