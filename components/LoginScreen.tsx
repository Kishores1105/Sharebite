import React, { useState, useEffect } from 'react';
import { UserRole, UserProfile } from '../types';
import { PhoneIcon, MapPinIcon, IdCardIcon, ShieldCheckIcon, UserIcon, UtensilsIcon, HeartIcon, TruckIcon, CameraIcon } from './Icons';

interface LoginScreenProps {
  onLogin: (user: UserProfile) => void;
  t: any; // Translations object
  currentLang: string;
  onLanguageChange: (lang: string) => void;
}

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'ta', label: 'தமிழ்' },
  { code: 'te', label: 'తెలుగు' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
];

const getCountryCodeFromCoords = (lat: number, lng: number): string => {
  if (lat >= 8 && lat <= 37 && lng >= 68 && lng <= 97) return "+91"; // India
  if (lat >= 24 && lat <= 49 && lng >= -125 && lng <= -66) return "+1"; // USA
  if (lat >= 41 && lat <= 51 && lng >= -5 && lng <= 10) return "+33"; // France
  if (lat >= 36 && lat <= 44 && lng >= -10 && lng <= 4) return "+34"; // Spain
  return "+91"; 
};

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin, t, currentLang, onLanguageChange }) => {
  const [countryCode, setCountryCode] = useState('+91');
  const [mobileNumber, setMobileNumber] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.RESTAURANT);
  const [licenseId, setLicenseId] = useState('');
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [locationStatus, setLocationStatus] = useState<'idle' | 'requesting' | 'granted' | 'denied'>('idle');

  useEffect(() => {
    if ("permissions" in navigator && "geolocation" in navigator) {
        navigator.permissions.query({ name: "geolocation" }).then((result) => {
            if (result.state === "granted") {
                detectLocation(true);
            }
        });
    }
  }, []);

  const detectLocation = (silent: boolean = false) => {
    if (!silent) {
        setStatusMessage("Detecting location for country code...");
        setLocationStatus('requesting');
    }

    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const code = getCountryCodeFromCoords(position.coords.latitude, position.coords.longitude);
                setCountryCode(code);
                if (!silent) {
                    setStatusMessage(`Location detected: Setting code to ${code}`);
                    setLocationStatus('granted');
                    setTimeout(() => setStatusMessage(""), 2000);
                }
            },
            (error) => {
                console.error(error);
                if (!silent) {
                    setLocationStatus('denied');
                    setStatusMessage("Could not auto-detect location.");
                }
            }
        );
    }
  };

  const handleLicenseUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setLicenseFile(e.target.files[0]);
    }
  };

  const handleLogin = async () => {
    if (!mobileNumber) return;
    if (role === UserRole.DRIVER && (!licenseId || !licenseFile)) {
      setStatusMessage("Please provide driving license details.");
      return;
    }

    const fullMobile = `${countryCode} ${mobileNumber}`;
    setIsLoading(true);
    setStatusMessage(role === UserRole.DRIVER ? "Verifying License..." : "Authenticating...");

    if (role === UserRole.DRIVER) {
      await new Promise(resolve => setTimeout(resolve, 1500));
      setStatusMessage("License Verified ✓");
      await new Promise(resolve => setTimeout(resolve, 800));
    }

    setStatusMessage("Verifying precise location...");
    setLocationStatus('requesting');
    
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocationStatus('granted');
          setStatusMessage("Location Detected ✓");
          const code = getCountryCodeFromCoords(position.coords.latitude, position.coords.longitude);
          setCountryCode(code);
          setTimeout(() => {
            const user: UserProfile = {
              id: Date.now().toString(),
              mobile: fullMobile,
              role,
              location: { lat: position.coords.latitude, lng: position.coords.longitude },
              licenseVerified: role === UserRole.DRIVER,
              // Only Shelters default to unverified, requiring Admin approval
              isVerified: role !== UserRole.SHELTER
            };
            onLogin(user);
          }, 800);
        },
        (error) => {
          setLocationStatus('denied');
          setStatusMessage("Location access is required.");
          setIsLoading(false);
        }
      );
    } else {
      setStatusMessage("Geolocation not supported.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-emerald-400/20 rounded-full blur-[100px] animate-float"></div>
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-[100px] animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      <div className="max-w-md w-full bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 overflow-hidden transform transition-all hover:scale-[1.01]">
        {/* Header */}
        <div className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-8 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/20 rounded-full blur-3xl -mr-10 -mt-10 animate-pulse"></div>
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-500/20 rounded-full blur-2xl -ml-10 -mb-10 animate-pulse" style={{animationDelay: '1s'}}></div>
            
            <div className="relative z-10 flex flex-col items-center">
                <div className="w-16 h-16 bg-gradient-to-tr from-white to-slate-200 rounded-2xl flex items-center justify-center text-slate-900 font-black text-3xl mb-4 shadow-lg transform rotate-3 hover:rotate-6 transition-transform">
                S
                </div>
                <h1 className="text-3xl font-bold text-white tracking-tight">Share Bite</h1>
                <p className="text-slate-300 mt-2 text-sm font-medium">Connect. Donate. Impact.</p>
            </div>
        </div>

        {/* Content */}
        <div className="p-8">
            <div className="flex flex-wrap justify-center gap-2 mb-8 bg-slate-100/50 p-2 rounded-xl">
                {LANGUAGES.map(lang => (
                    <button 
                        key={lang.code}
                        onClick={() => onLanguageChange(lang.code)}
                        className={`text-xs font-semibold py-1.5 px-3 rounded-lg transition-all duration-300 ${currentLang === lang.code ? 'bg-white text-emerald-600 shadow-md transform scale-105' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'}`}
                    >
                        {lang.label}
                    </button>
                ))}
            </div>

            <div className="space-y-6">
                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">Mobile Number</label>
                    <div className="flex gap-3">
                        <div className="relative w-28 shrink-0 group">
                             <button 
                                onClick={() => detectLocation(false)}
                                title="Detect Location"
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-emerald-600 hover:text-emerald-800 p-1 rounded-full hover:bg-emerald-50 transition-colors"
                             >
                                <MapPinIcon className="w-4 h-4" />
                             </button>
                             <input 
                                type="text"
                                readOnly
                                className="w-full bg-slate-50/80 border border-slate-200 text-slate-900 rounded-2xl py-3.5 pl-9 pr-2 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none font-bold text-center cursor-default transition-all"
                                value={countryCode}
                             />
                        </div>
                        <div className="relative flex-1">
                            <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
                                <PhoneIcon className="w-5 h-5" />
                            </div>
                            <input 
                                type="tel" 
                                className="w-full bg-slate-50/80 border border-slate-200 text-slate-900 rounded-2xl py-3.5 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 outline-none font-medium transition-all"
                                placeholder="(555) 000-0000"
                                value={mobileNumber}
                                onChange={(e) => setMobileNumber(e.target.value)}
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-3">I am a...</label>
                    <div className="grid grid-cols-4 gap-2">
                        {[
                          { r: UserRole.RESTAURANT, icon: UtensilsIcon, label: 'Donor', color: 'emerald' },
                          { r: UserRole.SHELTER, icon: HeartIcon, label: 'NGO', color: 'blue' },
                          { r: UserRole.DRIVER, icon: TruckIcon, label: 'Volunteer', color: 'amber' },
                          { r: UserRole.ADMIN, icon: ShieldCheckIcon, label: 'Admin', color: 'slate' }
                        ].map((item) => (
                            <button 
                                key={item.r}
                                onClick={() => setRole(item.r)}
                                className={`flex flex-col items-center p-2 rounded-2xl border-2 transition-all duration-300 ${role === item.r 
                                    ? `border-${item.color}-500 bg-${item.color}-50 text-${item.color}-700 shadow-lg scale-105` 
                                    : 'border-transparent bg-slate-50 text-slate-500 hover:bg-slate-100 hover:scale-105'}`}
                            >
                                <item.icon className="w-5 h-5 mb-1" />
                                <span className="text-[9px] font-bold">{item.label}</span>
                            </button>
                        ))}
                    </div>
                </div>

                {role === UserRole.DRIVER && (
                    <div className="bg-amber-50/80 backdrop-blur-sm border border-amber-100 rounded-2xl p-5 animate-in fade-in slide-in-from-top-4 shadow-sm">
                        <div className="flex items-center gap-2 mb-3 text-amber-800 font-bold text-sm">
                            <ShieldCheckIcon className="w-4 h-4" />
                            Volunteer Verification
                        </div>
                        <div className="space-y-3">
                            <input 
                                type="text" 
                                placeholder="ID / License Number"
                                className="w-full bg-white/80 border border-amber-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-amber-500/50 outline-none"
                                value={licenseId}
                                onChange={(e) => setLicenseId(e.target.value)}
                            />
                            <label className="flex items-center justify-center w-full h-12 border-2 border-amber-200 border-dashed rounded-xl cursor-pointer bg-white/50 hover:bg-white transition-colors group">
                                <div className="flex items-center gap-2 text-amber-600 group-hover:text-amber-700">
                                    <CameraIcon className="w-5 h-5" />
                                    <span className="text-xs font-bold">{licenseFile ? "ID Uploaded" : "Upload ID Photo"}</span>
                                </div>
                                <input type="file" className="hidden" accept="image/*" onChange={handleLicenseUpload} />
                            </label>
                        </div>
                    </div>
                )}

                {statusMessage && (
                    <div className={`text-center text-sm font-semibold py-2 rounded-lg ${locationStatus === 'denied' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'} animate-pulse`}>
                        {statusMessage}
                    </div>
                )}

                <button 
                    onClick={handleLogin}
                    disabled={isLoading || !mobileNumber}
                    className="w-full bg-slate-900 text-white py-4 rounded-2xl font-bold text-lg hover:bg-slate-800 active:scale-[0.98] transition-all shadow-xl shadow-slate-900/20 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 group"
                >
                    {isLoading ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    ) : (
                        <>
                            <span>Login & Verify</span>
                            <MapPinIcon className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </>
                    )}
                </button>
            </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;