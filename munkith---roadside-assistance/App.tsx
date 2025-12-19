import React, { useState, useEffect, useCallback } from 'react';
import { 
  MapPin, 
  Navigation, 
  Car, 
  Battery, 
  Disc, 
  Fuel, 
  Key, 
  HelpCircle, 
  Menu, 
  Phone, 
  Star,
  Search,
  CheckCircle,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { diagnoseIssue } from './services/ai';
import { AppView, ServiceType, Driver } from './types';
import { MapVisual } from './components/MapVisual';

// --- Constants ---
const SERVICES = [
  { id: ServiceType.TOWING, label: 'نقل (سطحة)', icon: <Car />, price: '150-200 ر.س' },
  { id: ServiceType.BATTERY, label: 'شحن بطارية', icon: <Battery />, price: '50-80 ر.س' },
  { id: ServiceType.TIRE, label: 'إصلاح إطار', icon: <Disc />, price: '40-60 ر.س' },
  { id: ServiceType.FUEL, label: 'توصيل بنزين', icon: <Fuel />, price: '50 ر.س + الوقود' },
  { id: ServiceType.LOCKOUT, label: 'فتح سيارة', icon: <Key />, price: '100-150 ر.س' },
  { id: ServiceType.OTHER, label: 'أخرى', icon: <HelpCircle />, price: 'حسب الحالة' },
];

const MOCK_DRIVER: Driver = {
  name: "أحمد محمد",
  vehicle: "سطحة هيدروليك - تويوتا",
  plate: "أ ب ج 1234",
  rating: 4.8,
  phone: "0500000000",
  lat: 0, 
  lng: 0
};

export default function App() {
  // --- State ---
  const [view, setView] = useState<AppView>('LOGIN');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  const [address, setAddress] = useState('جاري تحديد الموقع...');
  const [selectedService, setSelectedService] = useState<ServiceType | null>(null);
  const [problemDesc, setProblemDesc] = useState('');
  const [isDiagnosing, setIsDiagnosing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<{service: ServiceType, reason: string} | null>(null);
  const [trackingStatus, setTrackingStatus] = useState<{step: number, text: string, eta: string}>({
    step: 0, text: 'جاري البحث...', eta: '--'
  });

  // --- Effects ---

  // Simulate Geolocation on Mount of Home
  useEffect(() => {
    if (view === 'HOME' && !location) {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
            // Simulate reverse geocoding
            setTimeout(() => setAddress('الرياض، طريق الملك فهد الفرعي'), 1000);
          },
          (err) => {
            console.error(err);
            setAddress('تعذر تحديد الموقع تلقائياً');
            // Fallback location
            setLocation({ lat: 24.7136, lng: 46.6753 });
          }
        );
      }
    }
  }, [view, location]);

  // Simulation of Matching and Tracking Logic
  useEffect(() => {
    if (view === 'SEARCHING') {
      const timer1 = setTimeout(() => {
        setTrackingStatus({ step: 1, text: 'تم العثور على مزود خدمة!', eta: '15 دقيقة' });
        setView('TRACKING');
      }, 3000);
      return () => clearTimeout(timer1);
    }
  }, [view]);

  // Simulation of Driver Arriving
  useEffect(() => {
    if (view === 'TRACKING') {
      const timer2 = setTimeout(() => {
        setTrackingStatus({ step: 2, text: 'السائق في الطريق إليك', eta: '10 دقائق' });
      }, 5000);
      
      const timer3 = setTimeout(() => {
        setTrackingStatus({ step: 3, text: 'وصل السائق!', eta: 'الآن' });
      }, 15000);

      const timer4 = setTimeout(() => {
        setView('COMPLETED');
      }, 20000);

      return () => {
        clearTimeout(timer2);
        clearTimeout(timer3);
        clearTimeout(timer4);
      };
    }
  }, [view]);

  // --- Handlers ---

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (phone.length > 8) setView('HOME');
  };

  const handleRequestService = (type: ServiceType) => {
    setSelectedService(type);
    setView('SEARCHING');
  };

  const handleAiDiagnosis = async () => {
    if (!problemDesc.trim()) return;
    setIsDiagnosing(true);
    const result = await diagnoseIssue(problemDesc);
    setIsDiagnosing(false);
    setAiSuggestion({ service: result.suggestedService, reason: result.reasoning });
    setSelectedService(result.suggestedService);
  };

  // --- Render Helpers ---

  const renderHeader = (title: string, showBack = false) => (
    <div className="absolute top-0 left-0 right-0 z-50 p-4 bg-gradient-to-b from-black/50 to-transparent text-white flex items-center">
      {showBack && (
        <button onClick={() => setView('HOME')} className="p-2 bg-white/20 rounded-full backdrop-blur-md ml-3">
          <ArrowRight size={20} />
        </button>
      )}
      <h1 className="text-xl font-bold flex-1 text-center">{title}</h1>
      <button className="p-2">
        <Menu size={24} />
      </button>
    </div>
  );

  // --- Views ---

  if (view === 'LOGIN') {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
        {/* Decorative Circles */}
        <div className="absolute top-[-10%] left-[-10%] w-64 h-64 bg-orange-500 rounded-full filter blur-3xl opacity-20"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-64 h-64 bg-blue-500 rounded-full filter blur-3xl opacity-20"></div>

        <div className="z-10 w-full max-w-sm">
          <div className="mb-8 flex justify-center">
             <div className="w-24 h-24 bg-orange-500 rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
               <Car size={48} className="text-white" />
             </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">منقذ</h1>
          <p className="text-gray-400 mb-8">رفيقك الأول على الطريق</p>

          <form onSubmit={handleLogin} className="space-y-4">
            <div className="bg-gray-800 rounded-xl p-2 border border-gray-700 flex items-center">
              <span className="text-gray-400 px-3 border-l border-gray-700 font-mono">+966</span>
              <input 
                type="tel" 
                placeholder="50 123 4567"
                className="bg-transparent w-full p-2 text-white text-lg outline-none text-right"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
            <button 
              type="submit" 
              className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-orange-500/30"
            >
              دخول
            </button>
          </form>
          <p className="mt-6 text-gray-500 text-sm">نسخة تجريبية MVP</p>
        </div>
      </div>
    );
  }

  if (view === 'HOME') {
    return (
      <div className="min-h-screen relative flex flex-col">
        {renderHeader('منقذ')}
        
        {/* Map Area */}
        <div className="flex-1 relative">
           <MapVisual status="idle" />
           
           {/* Location Card Overlay */}
           <div className="absolute bottom-6 left-4 right-4 bg-white rounded-2xl shadow-xl p-4 animate-slide-up">
              <div className="flex items-start gap-3 mb-4">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-full">
                  <MapPin size={24} />
                </div>
                <div className="flex-1 text-right">
                  <p className="text-gray-500 text-xs font-bold uppercase tracking-wider">موقعك الحالي</p>
                  <p className="text-gray-900 font-semibold text-sm mt-1">{address}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button 
                  onClick={() => setView('SELECT_SERVICE')}
                  className="bg-orange-500 text-white py-3 rounded-xl font-bold shadow-lg shadow-orange-200 flex items-center justify-center gap-2 hover:bg-orange-600 transition-colors"
                >
                   <span>اطلب خدمة</span>
                   <ArrowRight size={18} className="rotate-180" />
                </button>
                <button 
                  onClick={() => setView('AI_DIAGNOSE')}
                  className="bg-gray-100 text-gray-700 py-3 rounded-xl font-bold border border-gray-200 flex items-center justify-center gap-2 hover:bg-gray-200"
                >
                   <Sparkles size={18} className="text-purple-600" />
                   <span>فحص ذكي</span>
                </button>
              </div>
           </div>
        </div>
      </div>
    );
  }

  if (view === 'AI_DIAGNOSE') {
    return (
      <div className="min-h-screen bg-white flex flex-col">
        {renderHeader('المساعد الذكي', true)}
        <div className="p-6 flex-1 flex flex-col items-center pt-24">
          <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-4">
            <Sparkles size={32} className="text-purple-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">صِف المشكلة</h2>
          <p className="text-gray-500 text-center mb-6">لا تعرف ماذا تختار؟ اكتب وصفاً للمشكلة وسيقوم الذكاء الاصطناعي بتحديد الخدمة المناسبة.</p>
          
          <textarea 
            className="w-full h-32 p-4 bg-gray-50 rounded-xl border border-gray-200 focus:border-purple-500 outline-none resize-none mb-4 text-right"
            placeholder="مثال: السيارة تطلع صوت طقطقة وما تشتغل..."
            value={problemDesc}
            onChange={(e) => setProblemDesc(e.target.value)}
          ></textarea>

          <button 
            onClick={handleAiDiagnosis}
            disabled={isDiagnosing || !problemDesc}
            className="w-full bg-purple-600 text-white py-4 rounded-xl font-bold shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {isDiagnosing ? 'جاري التحليل...' : 'تحليل المشكلة'}
            {!isDiagnosing && <Search size={20} />}
          </button>

          {aiSuggestion && (
            <div className="mt-8 w-full animate-fade-in bg-green-50 border border-green-200 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2 text-green-700 font-bold">
                <CheckCircle size={20} />
                <span>الخدمة المقترحة: {aiSuggestion.service}</span>
              </div>
              <p className="text-gray-600 text-sm mb-4 leading-relaxed">{aiSuggestion.reason}</p>
              <button 
                onClick={() => handleRequestService(aiSuggestion.service)}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-bold shadow-sm"
              >
                طلب {aiSuggestion.service}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (view === 'SELECT_SERVICE') {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        {renderHeader('اختر الخدمة', true)}
        <div className="flex-1 px-4 pt-20 pb-4 overflow-y-auto">
          <p className="text-gray-500 mb-4 text-sm font-bold">الخدمات المتاحة</p>
          <div className="grid grid-cols-2 gap-4">
            {SERVICES.map((srv) => (
              <button
                key={srv.id}
                onClick={() => handleRequestService(srv.id)}
                className={`bg-white p-4 rounded-xl shadow-sm border-2 transition-all flex flex-col items-center justify-center gap-3 h-32 ${selectedService === srv.id ? 'border-orange-500 bg-orange-50' : 'border-transparent hover:border-orange-200'}`}
              >
                <div className={`p-3 rounded-full ${selectedService === srv.id ? 'bg-orange-200 text-orange-700' : 'bg-gray-100 text-gray-600'}`}>
                  {React.cloneElement(srv.icon as React.ReactElement<any>, { size: 24 })}
                </div>
                <div className="text-center">
                  <div className="font-bold text-gray-800 text-sm">{srv.label}</div>
                  <div className="text-xs text-gray-400 mt-1">{srv.price}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (view === 'SEARCHING' || view === 'TRACKING') {
    return (
      <div className="min-h-screen relative flex flex-col">
        {/* Map Background */}
        <MapVisual status={view === 'SEARCHING' ? 'searching' : 'tracking'} eta={trackingStatus.eta} />
        
        {/* Status Overlay */}
        <div className="absolute inset-x-0 top-0 p-4 pt-12 bg-gradient-to-b from-white/90 to-transparent z-10 pb-12">
           <div className="flex items-center justify-between px-4">
              <button className="p-2 bg-white shadow-md rounded-full text-gray-700">
                <Menu size={20} />
              </button>
              <span className="font-bold text-gray-800 bg-white/80 px-4 py-1 rounded-full shadow-sm backdrop-blur">
                {selectedService}
              </span>
           </div>
        </div>

        {/* Bottom Sheet */}
        <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl shadow-[0_-5px_20px_rgba(0,0,0,0.1)] z-20 animate-slide-up">
           
           {view === 'SEARCHING' ? (
             <div className="p-8 flex flex-col items-center text-center">
                <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-4"></div>
                <h3 className="text-xl font-bold text-gray-800 mb-1">جاري البحث عن أقرب مزود...</h3>
                <p className="text-gray-500">نقوم الآن بالتواصل مع السائقين القريبين من موقعك</p>
                <button 
                  onClick={() => setView('HOME')}
                  className="mt-6 text-red-500 font-bold text-sm"
                >
                  إلغاء الطلب
                </button>
             </div>
           ) : (
             <div className="p-6">
                {/* Status Bar */}
                <div className="flex items-center justify-between mb-6">
                   <div className="text-right">
                      <p className="text-gray-400 text-xs font-bold">وقت الوصول المتوقع</p>
                      <p className="text-2xl font-bold text-gray-900">{trackingStatus.eta}</p>
                   </div>
                   <div className="bg-green-100 text-green-700 px-3 py-1 rounded-lg text-sm font-bold flex items-center gap-1">
                      <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                      {trackingStatus.text}
                   </div>
                </div>

                {/* Driver Info */}
                <div className="flex items-center gap-4 bg-gray-50 p-4 rounded-xl border border-gray-100">
                   <div className="w-14 h-14 bg-gray-300 rounded-full overflow-hidden">
                      <img src="https://picsum.photos/100/100" alt="driver" className="w-full h-full object-cover" />
                   </div>
                   <div className="flex-1 text-right">
                      <div className="flex items-center justify-between">
                         <h4 className="font-bold text-gray-900">{MOCK_DRIVER.name}</h4>
                         <div className="flex items-center gap-1 text-orange-500 text-sm">
                            <Star size={14} fill="currentColor" />
                            <span>{MOCK_DRIVER.rating}</span>
                         </div>
                      </div>
                      <p className="text-gray-500 text-xs mt-1">{MOCK_DRIVER.vehicle}</p>
                      <p className="text-gray-400 text-xs font-mono mt-0.5">{MOCK_DRIVER.plate}</p>
                   </div>
                   <button className="w-10 h-10 bg-green-500 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-green-600">
                      <Phone size={20} />
                   </button>
                </div>
             </div>
           )}
        </div>
      </div>
    );
  }

  if (view === 'COMPLETED') {
     return (
        <div className="min-h-screen bg-white flex flex-col items-center justify-center p-8 text-center">
           <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 animate-bounce">
              <CheckCircle size={48} className="text-green-600" />
           </div>
           <h2 className="text-2xl font-bold text-gray-900 mb-2">تمت الخدمة بنجاح</h2>
           <p className="text-gray-500 mb-8">نتمنى لك سلامة دائمة وطريقاً آمناً.</p>
           <button 
              onClick={() => { setView('HOME'); setSelectedService(null); }}
              className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold shadow-lg"
           >
              العودة للرئيسية
           </button>
        </div>
     );
  }

  return null;
}