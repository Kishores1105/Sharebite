import React, { useState, useEffect, useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { generateLogisticsPlan, identifyFoodRisks } from './services/geminiService';
import LiveMap from './components/LiveMap';
import TrackingPanel from './components/TrackingPanel';
import LoginScreen from './components/LoginScreen';
import { DonationItem, DonationStatus, Location, UserProfile, UserRole } from './types';
import { BrainIcon, HeartIcon, UtensilsIcon, BoxIcon, MicIcon, GlobeIcon, CameraIcon, UserIcon, ShieldCheckIcon, TruckIcon, MapPinIcon } from './components/Icons';

// --- Multi-language Support ---
type Language = 'en' | 'es' | 'fr' | 'hi' | 'ta' | 'te';

const GROCERY_CATEGORIES = {
  daal: ['toor', 'moong', 'chana', 'urad', 'masoor'],
  grains: ['rice_basmati', 'rice_raw', 'wheat_flour', 'rava'],
  spices: ['salt', 'sugar', 'chilli_powder', 'oil'],
  veg: ['potato', 'onion', 'tomato']
};

const TRANSLATIONS: Record<string, any> = {
  en: {
    dashboard: "Dashboard",
    donate: "Donate Food",
    browse: "Browse Food",
    tasks: "Tasks",
    admin: "Admin",
    totalRescued: "Total Rescued",
    mealsProvided: "Meals Provided",
    partnerShelters: "Partner Shelters",
    wastePrevented: "Waste Prevented",
    liveNetwork: "Live Network",
    weeklyImpact: "Weekly Impact",
    smartLogistics: "Smart Logistics",
    optimize: "Optimize Distribution",
    processing: "Processing...",
    listDonation: "List a Donation",
    connectSurplus: "Connect your surplus food with those who need it.",
    foodDesc: "Food Description",
    descPlaceholder: "e.g., 5kg of cooked rice, 10 loaves of bread...",
    category: "Category",
    prepared: "Prepared Food",
    groceries: "Groceries / Produce",
    postDonation: "Post Donation",
    safetyCheck: "Safety Check (AI Verified)",
    nutritionFacts: "Nutrition Estimates (Per Serving)",
    expiryDate: "Expiry Date",
    uploadProof: "Upload Food Photo",
    proofUploaded: "Photo Uploaded",
    analyzing: "Analyzing food safety and nutrition...",
    listening: "Listening...",
    speakNow: "Speak now to fill description...",
    voiceNav: "Say 'Dashboard' or 'Donate' to navigate",
    welcome: "Welcome",
    verifiedDriver: "Verified Volunteer",
    logout: "Logout",
    offlineMode: "You are offline. AI features are unavailable.",
    claim: "Claim Donation",
    acceptTask: "Accept Task",
    startDelivery: "Start Delivery",
    completeDelivery: "Complete Delivery",
    openMap: "Navigate",
    safetyChecklist: "Food Safety Checklist",
    safety1: "Food is fresh & within expiry",
    safety2: "Packed in hygienic containers",
    safety3: "Stored at correct temperature",
    safety4: "No prohibited ingredients",
    adminPanel: "Admin Panel",
    verifyUsers: "Verify NGOs & Volunteers",
    pendingVerification: "Pending Verification",
    verify: "Verify",
    noPendingUsers: "No pending verification requests.",
    verificationRequiredMsg: "Your account is pending verification. You cannot claim donations yet.",
    cat_daal: "Daal & Pulses",
    cat_grains: "Rice & Grains",
    cat_spices: "Oil & Spices",
    cat_veg: "Vegetables",
    item_toor: "Toor Dal",
    item_moong: "Moong Dal",
    item_chana: "Chana Dal",
    item_urad: "Urad Dal",
    item_masoor: "Masoor Dal",
    item_rice_basmati: "Basmati Rice",
    item_rice_raw: "Raw Rice",
    item_wheat_flour: "Wheat Flour",
    item_rava: "Semolina (Rava)",
    item_salt: "Salt",
    item_sugar: "Sugar",
    item_chilli_powder: "Chilli Powder",
    item_oil: "Cooking Oil",
    item_potato: "Potato",
    item_onion: "Onion",
    item_tomato: "Tomato",
    qty_placeholder: "Qty (e.g. 1kg)",
    other_items: "Other Items / Notes"
  },
  // Brief Fallbacks for other langs
  hi: { dashboard: "डैशबोर्ड", donate: "दान करें", browse: "भोजन देखें", tasks: "कार्य", admin: "एडमिन", claim: "दावा करें", acceptTask: "कार्य स्वीकारें", startDelivery: "डिलीवरी शुरू", completeDelivery: "पूर्ण करें", openMap: "मैप खोलें", safetyChecklist: "खाद्य सुरक्षा चेकलिस्ट", safety1: "ताज़ा है", safety2: "साफ पैक किया है", safety3: "सही तापमान", safety4: "सुरक्षित सामग्री", welcome: "स्वागत है" },
  ta: { dashboard: "முகப்பு", donate: "நன்கொடை", browse: "உணவை பார்", tasks: "பணிகள்", admin: "நிர்வாகம்", claim: "உரிமை கோருங்கள்", acceptTask: "ஏற்கவும்", startDelivery: "தொடங்கவும்", completeDelivery: "முடிக்கவும்", openMap: "வரைபடம்", safetyChecklist: "பாதுகாப்பு பட்டியல்", safety1: "புதிய உணவு", safety2: "சுத்தமான பேக்கிங்", safety3: "சரியான வெப்பம்", safety4: "பாதுகாப்பானது", welcome: "வணக்கம்" }
};

const MOCK_DONATIONS: DonationItem[] = [
  { id: '1', donorName: "Joe's Bistro", donorId: 'd1', items: ['10kg Sourdough Bread', '5kg Vegetable Soup'], type: 'prepared_food', expiryTime: new Date(Date.now() + 86400000).toISOString(), status: DonationStatus.AVAILABLE, location: { id: 'l1', x: 20, y: 30, lat: 40.7128, lng: -74.0060, name: "Joe's Bistro", type: 'restaurant' }, weightKg: 15 },
  { id: '2', donorName: "City Market", donorId: 'd2', items: ['Groceries:', 'Moong Dal (10kg)', 'Basmati Rice (25kg)'], type: 'groceries', expiryTime: new Date(Date.now() + 48 * 3600000).toISOString(), status: DonationStatus.AVAILABLE, location: { id: 'l2', x: 65, y: 60, lat: 40.7580, lng: -73.9855, name: "City Market", type: 'store' }, weightKg: 35 },
  { id: '3', donorName: "Green Grocer", donorId: 'd3', items: ['Vegetables:', 'Potato (20kg)', 'Onion (10kg)'], type: 'groceries', expiryTime: new Date(Date.now() + 72 * 3600000).toISOString(), status: DonationStatus.AVAILABLE, location: { id: 'l3', x: 40, y: 80, lat: 40.7829, lng: -73.9654, name: "Green Grocer", type: 'store' }, weightKg: 30 }
];

const INITIAL_DB_USERS: UserProfile[] = [
  { id: 'u_pending_1', mobile: '+91 9000000001', role: UserRole.SHELTER, location: { lat: 0, lng: 0 }, isVerified: false, licenseVerified: false },
  { id: 'u_pending_2', mobile: '+91 9000000002', role: UserRole.SHELTER, location: { lat: 0, lng: 0 }, isVerified: false, licenseVerified: false },
];

const IMPACT_DATA = [
  { name: 'Mon', meals: 120 }, { name: 'Tue', meals: 132 }, { name: 'Wed', meals: 101 }, { name: 'Thu', meals: 154 }, { name: 'Fri', meals: 190 }, { name: 'Sat', meals: 230 }, { name: 'Sun', meals: 210 },
];

function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [allUsers, setAllUsers] = useState<UserProfile[]>(INITIAL_DB_USERS); // Simulate User Database
  const [donations, setDonations] = useState<DonationItem[]>(MOCK_DONATIONS);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'donate' | 'browse' | 'tasks' | 'admin'>('dashboard');
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [language, setLanguage] = useState<string>('en');
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [notifications, setNotifications] = useState<{id: number, msg: string, type: 'success' | 'info' | 'error'}[]>([]);
  
  // Forms
  const [newItems, setNewItems] = useState('');
  const [newType, setNewType] = useState<'prepared_food' | 'groceries'>('prepared_food');
  const [safetyCheck, setSafetyCheck] = useState<any>(null);
  const [expiryDate, setExpiryDate] = useState('');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [groceryQuantities, setGroceryQuantities] = useState<Record<string, string>>({});
  const [openCategory, setOpenCategory] = useState<string | null>('daal');
  const [isListening, setIsListening] = useState(false);
  
  // Checklist State
  const [checklist, setChecklist] = useState({ s1: false, s2: false, s3: false, s4: false });
  
  const t = TRANSLATIONS[language] || TRANSLATIONS['en'];

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const notify = (msg: string, type: 'success' | 'info' | 'error' = 'info') => {
      const id = Date.now();
      setNotifications(prev => [...prev, { id, msg, type }]);
      setTimeout(() => setNotifications(prev => prev.filter(n => n.id !== id)), 4000);
  };

  const handleAppLogin = (newUser: UserProfile) => {
    // Check if user already exists in our mock DB (by mobile and role)
    // This allows verification status to persist during the "session" lifetime of the app
    const existing = allUsers.find(u => u.mobile === newUser.mobile && u.role === newUser.role);
    
    if (existing) {
        setUser(existing);
    } else {
        // New user registration (mock)
        const updatedUsers = [...allUsers, newUser];
        setAllUsers(updatedUsers);
        setUser(newUser);
    }
  };

  const verifyUser = (userId: string) => {
      setAllUsers(prev => prev.map(u => u.id === userId ? { ...u, isVerified: true } : u));
      notify("User Verified Successfully", 'success');
  };

  const handleVoiceCommand = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("Voice control not supported in this browser.");
      return;
    }
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    let langCode = 'en-US';
    if(language === 'hi') langCode = 'hi-IN';
    recognition.lang = langCode;
    recognition.continuous = false;
    recognition.interimResults = false;
    setIsListening(true);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript.toLowerCase();
      if (transcript.includes("dashboard")) setActiveTab('dashboard');
      else if (transcript.includes("donate")) setActiveTab('donate');
      else if (activeTab === 'donate') {
        setNewItems((prev) => prev ? prev + " " + transcript : transcript);
        if(isOnline && newType === 'prepared_food') setTimeout(() => handleAnalyzeFood(transcript), 500);
      }
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleGenerateInsight = async () => {
    if (!isOnline) return;
    setIsAnalyzing(true);
    const result = await generateLogisticsPlan(donations);
    setAiInsight(result);
    setIsAnalyzing(false);
  };

  const handleAnalyzeFood = async (textOverride?: string) => {
    if (!isOnline) return;
    const textToAnalyze = textOverride || newItems;
    if(!textToAnalyze) return;
    setIsAnalyzing(true);
    const result = await identifyFoodRisks(textToAnalyze);
    if (result) setSafetyCheck(JSON.parse(result));
    setIsAnalyzing(false);
  }

  const handleGroceryQtyChange = (itemKey: string, qty: string) => setGroceryQuantities(prev => ({...prev, [itemKey]: qty}));
  const toggleCategory = (cat: string) => setOpenCategory(openCategory === cat ? null : cat);

  const handleDonate = () => {
    let finalItems: string[] = [];
    if (newType === 'groceries') {
      Object.entries(groceryQuantities).forEach(([key, qty]) => {
        if (qty && qty.trim() !== '') {
          const itemName = t[`item_${key}`] || key;
          finalItems.push(`${itemName} (${qty})`);
        }
      });
      if (newItems.trim()) finalItems.push(`${t.other_items}: ${newItems}`);
      if (finalItems.length === 0) { alert("Please add items."); return; }
    } else finalItems = [newItems];

    const newDonation: DonationItem = {
      id: Date.now().toString(),
      donorName: user?.role === UserRole.RESTAURANT ? `My Restaurant (${user?.mobile})` : 'Anonymous',
      donorId: user?.id || 'me',
      items: finalItems,
      type: newType,
      expiryTime: expiryDate ? new Date(expiryDate).toISOString() : new Date(Date.now() + 24 * 3600000).toISOString(),
      status: DonationStatus.AVAILABLE,
      location: { id: 'me_loc', x: 50, y: 50, lat: user?.location.lat, lng: user?.location.lng, name: "My Location", type: 'restaurant' },
      weightKg: 10,
      nutrition: safetyCheck?.nutrition,
      proofProvided: !!proofFile
    };
    setDonations([newDonation, ...donations]);
    setNewItems('');
    setGroceryQuantities({});
    setSafetyCheck(null);
    setExpiryDate('');
    setProofFile(null);
    setChecklist({ s1: false, s2: false, s3: false, s4: false });
    notify("Donation posted successfully!", 'success');
    setActiveTab('dashboard');
  };

  const handleClaimDonation = (id: string) => {
    if (!user?.isVerified) {
        notify(t.verificationRequiredMsg, 'error');
        return;
    }
    setDonations(prev => prev.map(d => d.id === id ? { ...d, status: DonationStatus.ASSIGNED, claimedBy: user?.id } : d));
    notify("Donation claimed! A volunteer will be notified.", 'success');
  };

  const handleTaskAction = (id: string, action: 'accept' | 'pickup' | 'complete') => {
      if (action === 'accept') {
          setDonations(prev => prev.map(d => d.id === id ? { ...d, courierId: user?.id } : d));
          notify("Task Accepted. Navigate to pickup location.", 'success');
      } else if (action === 'pickup') {
          setDonations(prev => prev.map(d => d.id === id ? { ...d, status: DonationStatus.IN_TRANSIT } : d));
          notify("Pickup Confirmed. En route to shelter.", 'info');
      } else if (action === 'complete') {
          setDonations(prev => prev.map(d => d.id === id ? { ...d, status: DonationStatus.DELIVERED } : d));
          notify("Delivery Completed. Thank you!", 'success');
      }
  };

  const openMap = (lat?: number, lng?: number) => {
      if(lat && lng) window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
      else notify("Location coordinates unavailable", 'info');
  };

  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) setProofFile(e.target.files[0]);
  };

  if (!user) return <LoginScreen onLogin={handleAppLogin} t={t} currentLang={language} onLanguageChange={setLanguage} />;

  return (
    <div className="min-h-screen text-slate-800 font-sans selection:bg-emerald-200 selection:text-emerald-900 bg-slate-50">
      {!isOnline && (
        <div className="bg-slate-900 text-white text-center py-3 text-sm font-semibold tracking-wide">
            {t.offlineMode}
        </div>
      )}

      {/* Notifications */}
      <div className="fixed top-4 right-4 z-[100] space-y-2">
          {notifications.map(n => (
              <div key={n.id} className={`px-4 py-3 rounded-xl shadow-lg text-sm font-bold text-white animate-in slide-in-from-right fade-in duration-300 ${n.type === 'success' ? 'bg-emerald-500' : n.type === 'error' ? 'bg-red-500' : 'bg-blue-500'}`}>
                  {n.msg}
              </div>
          ))}
      </div>

      {/* Header */}
      <header className="sticky top-4 z-50 mx-4 sm:mx-6 lg:mx-8">
        <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-xl shadow-slate-200/40 rounded-3xl px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-tr from-emerald-500 to-teal-400 rounded-xl flex items-center justify-center text-white font-black text-xl shadow-lg shadow-emerald-500/30">S</div>
            <div className="hidden sm:block leading-tight">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">Share Bite</h1>
              <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                 <span>{t.welcome}, {user.role}</span>
                 {user.isVerified ? (
                     <span className="flex items-center gap-1 text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full"><ShieldCheckIcon className="w-3 h-3" /> Verified</span>
                 ) : (
                     <span className="flex items-center gap-1 text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full"><ShieldCheckIcon className="w-3 h-3" /> {t.pendingVerification}</span>
                 )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2 sm:gap-4">
            <nav className="flex gap-1 bg-slate-100/50 p-1.5 rounded-full border border-slate-200/50">
              <button onClick={() => setActiveTab('dashboard')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'dashboard' ? 'bg-white shadow-md text-emerald-700' : 'text-slate-500'}`}>{t.dashboard}</button>
              {user.role === UserRole.RESTAURANT && <button onClick={() => setActiveTab('donate')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'donate' ? 'bg-white shadow-md text-emerald-700' : 'text-slate-500'}`}>{t.donate}</button>}
              {user.role === UserRole.SHELTER && <button onClick={() => setActiveTab('browse')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'browse' ? 'bg-white shadow-md text-emerald-700' : 'text-slate-500'}`}>{t.browse}</button>}
              {user.role === UserRole.DRIVER && <button onClick={() => setActiveTab('tasks')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'tasks' ? 'bg-white shadow-md text-emerald-700' : 'text-slate-500'}`}>{t.tasks}</button>}
              {user.role === UserRole.ADMIN && <button onClick={() => setActiveTab('admin')} className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${activeTab === 'admin' ? 'bg-white shadow-md text-emerald-700' : 'text-slate-500'}`}>{t.admin}</button>}
            </nav>

            <button onClick={handleVoiceCommand} className={`p-3 rounded-full transition-all ${isListening ? 'bg-red-50 text-red-500 animate-pulse' : 'text-slate-500 hover:text-slate-900'}`}><MicIcon className="w-5 h-5" active={isListening} /></button>
            <button onClick={() => setUser(null)} className="p-3 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"><UserIcon className="w-5 h-5" /></button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {activeTab === 'dashboard' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[{ label: t.mealsProvided, val: '2,450', icon: UtensilsIcon, color: 'emerald', bg: 'from-emerald-50 to-teal-50' },
                  { label: t.partnerShelters, val: '12', icon: HeartIcon, color: 'blue', bg: 'from-blue-50 to-indigo-50' },
                  { label: t.wastePrevented, val: '850kg', icon: BoxIcon, color: 'amber', bg: 'from-amber-50 to-orange-50' }
                ].map((stat, idx) => (
                    <div key={idx} className={`bg-gradient-to-br ${stat.bg} p-6 rounded-3xl border border-white/50 shadow-lg shadow-slate-200/50 hover:-translate-y-1 transition-transform duration-300`}>
                        <div className={`w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-${stat.color}-600 shadow-md mb-4`}><stat.icon /></div>
                        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{stat.val}</h3>
                        <p className="text-sm font-semibold text-slate-500/80 uppercase tracking-wide mt-1">{stat.label}</p>
                    </div>
                ))}
              </div>
              <div className="bg-white/60 backdrop-blur-md rounded-[2.5rem] p-8 shadow-xl border border-white/50 relative overflow-hidden group">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.liveNetwork}</h2>
                <div className="rounded-3xl overflow-hidden shadow-inner border border-slate-200"><LiveMap donations={donations} /></div>
              </div>
              <div className="bg-white rounded-[2.5rem] p-8 shadow-xl border border-slate-100 h-96">
                <h2 className="text-2xl font-bold text-slate-900 mb-6">{t.weeklyImpact}</h2>
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={IMPACT_DATA}>
                    <defs><linearGradient id="colorMeals" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient></defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" /><XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} dy={10} /><YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12, fontWeight: 600}} dx={-10} /><Tooltip contentStyle={{backgroundColor: 'rgba(255, 255, 255, 0.9)', borderRadius: '16px'}} /><Area type="monotone" dataKey="meals" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorMeals)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="space-y-8">
              <TrackingPanel activeDonations={donations} />
              <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-[2.5rem] p-8 shadow-2xl text-white relative overflow-hidden group">
                  <div className="flex items-center gap-3 mb-6"><div className="p-2 bg-white/10 rounded-xl"><BrainIcon className="text-emerald-400 w-6 h-6" /></div><h2 className="text-xl font-bold">{t.smartLogistics}</h2></div>
                  <div className="min-h-[120px] text-sm text-slate-300 leading-relaxed bg-white/5 rounded-2xl p-5 mb-6 backdrop-blur-sm border border-white/10">{!isOnline ? "Offline Mode" : isAnalyzing ? t.processing : aiInsight || "AI optimizes routes in real-time."}</div>
                  <button onClick={handleGenerateInsight} disabled={isAnalyzing || !isOnline} className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-900 py-4 rounded-2xl font-bold text-sm transition-all shadow-lg shadow-emerald-900/20 active:scale-95 disabled:opacity-50">{isAnalyzing ? t.processing : t.optimize}</button>
              </div>
            </div>
          </div>
        )}

        {/* ADMIN VIEW */}
        {activeTab === 'admin' && user.role === UserRole.ADMIN && (
             <div className="max-w-5xl mx-auto space-y-8">
                 <h2 className="text-3xl font-black text-slate-900">{t.adminPanel}</h2>
                 <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100">
                     <h3 className="text-xl font-bold mb-4">{t.verifyUsers}</h3>
                     <div className="space-y-4">
                         {allUsers.filter(u => u.role === UserRole.SHELTER && !u.isVerified).length > 0 ? (
                             allUsers.filter(u => u.role === UserRole.SHELTER && !u.isVerified).map((u) => (
                                 <div key={u.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100">
                                     <div className="flex items-center gap-3">
                                         <div className="w-10 h-10 bg-slate-200 rounded-full flex items-center justify-center font-bold text-slate-500">
                                            {u.id.slice(0, 2).toUpperCase()}
                                         </div>
                                         <div>
                                             <p className="font-bold text-slate-900">Shelter ({u.mobile})</p>
                                             <p className="text-xs text-slate-500">NGO • {t.pendingVerification}</p>
                                         </div>
                                     </div>
                                     <button onClick={() => verifyUser(u.id)} className="px-4 py-2 bg-emerald-100 text-emerald-700 font-bold rounded-lg text-xs hover:bg-emerald-200">{t.verify}</button>
                                 </div>
                             ))
                         ) : (
                             <div className="text-center text-slate-400 py-8 italic">{t.noPendingUsers}</div>
                         )}
                     </div>
                 </div>
                 <div className="bg-white rounded-[2rem] p-8 shadow-xl border border-slate-100">
                     <h3 className="text-xl font-bold mb-4">System Activity</h3>
                     <div className="h-64 flex items-center justify-center text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                         Activity Graph Placeholder
                     </div>
                 </div>
             </div>
        )}

        {/* SHELTER VIEW (BROWSE) */}
        {activeTab === 'browse' && user.role === UserRole.SHELTER && (
            <div className="max-w-5xl mx-auto">
                <h2 className="text-3xl font-black text-slate-900 mb-8">{t.browse}</h2>
                {!user.isVerified && (
                    <div className="bg-amber-50 border-l-4 border-amber-500 p-4 mb-8 rounded-r-xl">
                        <div className="flex items-center gap-2 text-amber-800 font-bold mb-1">
                            <ShieldCheckIcon className="w-5 h-5" />
                            <span>Verification Required</span>
                        </div>
                        <p className="text-sm text-amber-700">{t.verificationRequiredMsg}</p>
                    </div>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {donations.filter(d => d.status === DonationStatus.AVAILABLE).map(d => (
                        <div key={d.id} className="bg-white rounded-[2rem] p-6 shadow-xl border border-slate-100 flex flex-col hover:-translate-y-1 transition-transform">
                            <div className="flex justify-between items-start mb-4">
                                <span className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider">{d.type === 'prepared_food' ? 'Prepared' : 'Grocery'}</span>
                                <span className="text-xs font-bold text-slate-400">{new Date(d.expiryTime).toLocaleDateString()}</span>
                            </div>
                            <h3 className="font-bold text-lg text-slate-900 mb-2">{d.donorName}</h3>
                            <p className="text-slate-500 text-sm mb-4 flex-1">{d.items.join(', ')}</p>
                            <div className="flex gap-2 mt-auto">
                                <button onClick={() => handleClaimDonation(d.id)} className={`flex-1 text-white py-3 rounded-xl font-bold text-sm shadow-lg transition-colors ${user.isVerified ? 'bg-slate-900 hover:bg-slate-800 shadow-slate-900/20' : 'bg-slate-400 cursor-not-allowed'}`}>{t.claim}</button>
                            </div>
                        </div>
                    ))}
                    {donations.filter(d => d.status === DonationStatus.AVAILABLE).length === 0 && (
                        <div className="col-span-full text-center py-20 text-slate-400">No available donations at the moment.</div>
                    )}
                </div>
            </div>
        )}

        {/* DRIVER VIEW (TASKS) */}
        {activeTab === 'tasks' && user.role === UserRole.DRIVER && (
            <div className="max-w-3xl mx-auto">
                 <h2 className="text-3xl font-black text-slate-900 mb-8">{t.tasks}</h2>
                 <div className="space-y-6">
                     {/* Assigned to me or Available to claim (if claimed by shelter) */}
                     {donations.filter(d => (d.status === DonationStatus.ASSIGNED && !d.courierId) || d.courierId === user.id).map(d => (
                         <div key={d.id} className="bg-white rounded-[2rem] p-6 shadow-lg border border-slate-100 flex flex-col sm:flex-row items-center gap-6">
                             <div className="flex-1 w-full">
                                 <div className="flex justify-between items-center mb-2">
                                     <h3 className="font-bold text-lg text-slate-900">{d.donorName}</h3>
                                     <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${d.status === DonationStatus.DELIVERED ? 'bg-slate-100 text-slate-500' : 'bg-amber-50 text-amber-700'}`}>{d.status.replace('_', ' ')}</span>
                                 </div>
                                 <p className="text-slate-500 text-sm mb-2">{d.items.join(', ')}</p>
                                 <div className="flex items-center gap-2 text-xs font-medium text-slate-400">
                                     <MapPinIcon className="w-4 h-4" />
                                     {d.location.name}
                                 </div>
                             </div>
                             <div className="flex flex-col gap-2 w-full sm:w-auto min-w-[140px]">
                                 {!d.courierId ? (
                                     <button onClick={() => handleTaskAction(d.id, 'accept')} className="bg-emerald-500 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-emerald-600 shadow-lg shadow-emerald-500/20">{t.acceptTask}</button>
                                 ) : (
                                     <>
                                         {d.status === DonationStatus.ASSIGNED && (
                                              <button onClick={() => handleTaskAction(d.id, 'pickup')} className="bg-blue-500 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-blue-600 shadow-lg shadow-blue-500/20">{t.startDelivery}</button>
                                         )}
                                         {d.status === DonationStatus.IN_TRANSIT && (
                                             <button onClick={() => handleTaskAction(d.id, 'complete')} className="bg-slate-900 text-white py-2.5 rounded-xl font-bold text-sm hover:bg-slate-800 shadow-lg shadow-slate-900/20">{t.completeDelivery}</button>
                                         )}
                                         {d.status !== DonationStatus.DELIVERED && (
                                             <button onClick={() => openMap(d.location.lat, d.location.lng)} className="bg-slate-100 text-slate-600 py-2.5 rounded-xl font-bold text-sm hover:bg-slate-200 flex items-center justify-center gap-2">
                                                 <TruckIcon className="w-4 h-4" /> {t.openMap}
                                             </button>
                                         )}
                                     </>
                                 )}
                             </div>
                         </div>
                     ))}
                     {donations.filter(d => (d.status === DonationStatus.ASSIGNED && !d.courierId) || d.courierId === user.id).length === 0 && (
                         <div className="text-center py-20 text-slate-400">No tasks available.</div>
                     )}
                 </div>
            </div>
        )}

        {/* DONATE FORM */}
        {activeTab === 'donate' && user.role === UserRole.RESTAURANT && (
          <div className="max-w-3xl mx-auto">
            <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl border border-white/50 p-8 sm:p-12 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-emerald-400 via-teal-500 to-blue-500"></div>
              <div className="text-center mb-12">
                <div className="inline-flex p-4 rounded-3xl bg-emerald-50 text-emerald-600 mb-6 shadow-sm"><UtensilsIcon className="w-10 h-10" /></div>
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">{t.listDonation}</h2>
                <p className="text-slate-500 mt-3 font-medium">{t.connectSurplus}</p>
              </div>

              <div className="space-y-8">
                <div className="bg-slate-50 p-1.5 rounded-2xl flex relative">
                    <div className={`absolute top-1.5 bottom-1.5 w-1/2 bg-white rounded-xl shadow-sm transition-all duration-300 ease-spring ${newType === 'groceries' ? 'translate-x-full' : 'translate-x-0'}`}></div>
                    <button onClick={() => setNewType('prepared_food')} className={`relative z-10 w-1/2 py-3 text-sm font-bold rounded-xl transition-colors ${newType === 'prepared_food' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>{t.prepared}</button>
                    <button onClick={() => setNewType('groceries')} className={`relative z-10 w-1/2 py-3 text-sm font-bold rounded-xl transition-colors ${newType === 'groceries' ? 'text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>{t.groceries}</button>
                </div>

                {newType === 'prepared_food' ? (
                  <div className="relative group">
                    <div className="flex justify-between items-center mb-3">
                      <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">{t.foodDesc}</label>
                      <button onClick={handleVoiceCommand} className={`text-xs font-bold flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all ${isListening ? 'bg-red-50 text-red-600 ring-2 ring-red-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}><MicIcon className="w-3.5 h-3.5" active={isListening} />{isListening ? t.listening : t.speakNow}</button>
                    </div>
                    <textarea className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 p-5 text-slate-900 focus:ring-0 focus:border-emerald-400 transition-all outline-none font-medium resize-none shadow-sm group-hover:bg-white" placeholder={t.descPlaceholder} rows={4} value={newItems} onChange={(e) => setNewItems(e.target.value)} onBlur={() => handleAnalyzeFood()} />
                  </div>
                ) : (
                  <div className="space-y-4">
                     <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">{t.foodDesc} (Groceries)</label>
                     {Object.entries(GROCERY_CATEGORIES).map(([category, items]) => (
                      <div key={category} className="border border-slate-100 bg-white rounded-2xl overflow-hidden shadow-sm transition-all hover:shadow-md">
                        <button onClick={() => toggleCategory(category)} className={`w-full flex items-center justify-between p-5 font-bold transition-colors ${openCategory === category ? 'bg-slate-50 text-emerald-700' : 'bg-white text-slate-700 hover:bg-slate-50'}`}>
                          <span className="flex items-center gap-2"><div className={`w-2 h-2 rounded-full ${openCategory === category ? 'bg-emerald-500' : 'bg-slate-300'}`}></div>{t[`cat_${category}`] || category}</span>
                          <span className="text-slate-400 text-xs bg-slate-100 px-2 py-1 rounded-lg">{items.filter(i => groceryQuantities[i]).length > 0 ? `${items.filter(i => groceryQuantities[i]).length}` : '+'}</span>
                        </button>
                        {openCategory === category && (
                          <div className="bg-slate-50/50 p-5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-in slide-in-from-top-2">
                            {items.map(itemKey => (
                              <div key={itemKey} className="bg-white p-3 rounded-xl border border-slate-100 shadow-sm flex items-center gap-3">
                                <span className="text-xs font-bold text-slate-600 flex-1">{t[`item_${itemKey}`] || itemKey}</span>
                                <input type="text" placeholder={t.qty_placeholder} className="w-20 text-xs font-medium bg-slate-50 border-none rounded-lg py-2 px-3 text-center focus:ring-2 focus:ring-emerald-500/20" value={groceryQuantities[itemKey] || ''} onChange={(e) => handleGroceryQtyChange(itemKey, e.target.value)} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                    <div className="mt-4"><label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">{t.other_items}</label><textarea className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 p-4 text-sm font-medium focus:border-emerald-400 outline-none" rows={2} value={newItems} onChange={(e) => setNewItems(e.target.value)} /></div>
                  </div>
                )}

                {/* SAFETY CHECKLIST */}
                <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100">
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 flex items-center gap-2"><ShieldCheckIcon className="w-4 h-4"/> {t.safetyChecklist}</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {['s1', 's2', 's3', 's4'].map((key) => (
                            <label key={key} className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-200 cursor-pointer hover:border-emerald-300 transition-colors">
                                <input type="checkbox" checked={(checklist as any)[key]} onChange={(e) => setChecklist(prev => ({...prev, [key]: e.target.checked}))} className="w-5 h-5 rounded text-emerald-500 focus:ring-emerald-500" />
                                <span className="text-xs font-bold text-slate-700">{t[`safety${key.slice(1)}`]}</span>
                            </label>
                        ))}
                    </div>
                </div>

                {safetyCheck && newType === 'prepared_food' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4 duration-500">
                    <div className="bg-amber-50/80 backdrop-blur-sm border border-amber-100 rounded-2xl p-5">
                      <h4 className="font-bold text-amber-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-2"><ShieldCheckIcon className="w-4 h-4"/> {t.safetyCheck}</h4>
                      <div className="text-xs font-medium text-amber-800 space-y-2">{safetyCheck.allergens?.length > 0 && <p className="bg-white/50 p-2 rounded-lg">⚠️ {safetyCheck.allergens.join(', ')}</p>}<p className="bg-white/50 p-2 rounded-lg">🧊 {safetyCheck.storageAdvice}</p></div>
                    </div>
                    {safetyCheck.nutrition && (
                      <div className="bg-emerald-50/80 backdrop-blur-sm border border-emerald-100 rounded-2xl p-5">
                        <h4 className="font-bold text-emerald-900 text-xs uppercase tracking-wider mb-3 flex items-center gap-2"><HeartIcon className="w-4 h-4"/> {t.nutritionFacts}</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs font-bold text-emerald-700">{Object.entries(safetyCheck.nutrition).map(([k, v]) => (<div key={k} className="bg-white/60 p-2 rounded-lg capitalize flex justify-between"><span>{k}</span> <span className="text-emerald-900">{String(v)}</span></div>))}</div>
                      </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div><label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">{t.expiryDate}</label><input type="date" className="w-full rounded-2xl border-2 border-slate-100 bg-slate-50/50 p-4 text-slate-900 font-medium focus:border-emerald-400 outline-none" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} /></div>
                  <div>
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-2">{t.uploadProof}</label>
                    <label className="flex flex-col items-center justify-center w-full h-[58px] border-2 border-slate-200 border-dashed rounded-2xl cursor-pointer bg-slate-50/50 hover:bg-slate-100 hover:border-emerald-300 transition-all group">
                        <div className="flex items-center gap-2 text-slate-400 group-hover:text-emerald-600 transition-colors"><CameraIcon className="w-5 h-5" /><span className="text-xs font-bold">{proofFile ? t.proofUploaded : t.uploadProof}</span></div>
                        <input type="file" className="hidden" accept="image/*" onChange={handleProofUpload} />
                    </label>
                  </div>
                </div>

                <button onClick={handleDonate} disabled={!expiryDate || (newType === 'prepared_food' && !newItems) || !Object.values(checklist).every(Boolean)} className="w-full bg-gradient-to-r from-slate-900 to-slate-800 text-white py-5 rounded-2xl font-black text-lg hover:shadow-xl hover:shadow-slate-900/20 hover:-translate-y-1 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none">{t.postDonation}</button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;