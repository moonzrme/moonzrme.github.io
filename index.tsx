
import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI } from "@google/genai";
import { Heart, Mail, Sparkles, Gift, Send, Coffee, MapPin, Camera, Star } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const AnyaPremiumValentine = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [poem, setPoem] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [noBtnPos, setNoBtnPos] = useState({ x: 0, y: 0 });
  const [step, setStep] = useState(1); // 1: Envelope, 2: Letter/Scratch, 3: Final
  const [isScratched, setIsScratched] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // AI Poem generation
  const generateAIPoem = async () => {
    setLoading(true);
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: "Напиши один надзвичайно красивий, короткий і сучасний комплімент для дівчини Ані. Вона дуже подобається хлопцю. Це має бути про її світло, магнетизм або те, як вона змінює атмосферу навколо. Мова: українська. 1-2 речення. Без кліше про 'очі-зорі'.",
        config: { temperature: 0.9 }
      });
      setPoem(response.text || "Аню, ти маєш рідкісний талант перетворювати звичайні моменти на щось особливе просто своєю присутністю.");
    } catch {
      setPoem("Аню, твоя енергія — це щось неймовірне. Поруч із тобою світ стає значно цікавішим.");
    }
    setLoading(false);
  };

  // Scratch card logic
  useEffect(() => {
    if (step === 2 && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#e2e8f0'; // Light slate
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Add some text to the scratch surface
        ctx.font = 'bold 16px Montserrat';
        ctx.fillStyle = '#94a3b8';
        ctx.textAlign = 'center';
        ctx.fillText('Зітри мене ✨', canvas.width / 2, canvas.height / 2 + 5);
        
        const scratch = (e: any) => {
          const rect = canvas.getBoundingClientRect();
          const x = (e.clientX || e.touches[0].clientX) - rect.left;
          const y = (e.clientY || e.touches[0].clientY) - rect.top;
          
          ctx.globalCompositeOperation = 'destination-out';
          ctx.beginPath();
          ctx.arc(x, y, 25, 0, Math.PI * 2);
          ctx.fill();
          
          // Check if mostly scratched (simple approximation)
          if (!isScratched) {
            setIsScratched(true);
          }
        };

        canvas.addEventListener('mousemove', (e) => e.buttons === 1 && scratch(e));
        canvas.addEventListener('touchmove', (e) => {
          e.preventDefault();
          scratch(e);
        });
      }
    }
  }, [step]);

  const moveNoButton = () => {
    const x = Math.random() * 200 - 100;
    const y = Math.random() * 200 - 100;
    setNoBtnPos({ x, y });
  };

  const dates = [
    { id: 'coffee', label: 'Затишна кава', icon: <Coffee size={20} /> },
    { id: 'view', label: 'Вечірня панорама', icon: <MapPin size={20} /> },
    { id: 'photo', label: 'Фото-прогулянка', icon: <Camera size={20} /> },
    { id: 'secret', label: 'Сюрприз', icon: <Star size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-[#fff5f5] flex flex-col items-center justify-center p-6 overflow-hidden relative font-sans text-slate-800">
      
      {/* Floating Elements Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(15)].map((_, i) => (
          <div 
            key={i} 
            className="absolute animate-pulse"
            style={{
              top: `${Math.random() * 100}%`,
              left: `${Math.random() * 100}%`,
              opacity: 0.1,
              transform: `scale(${Math.random() + 0.5})`,
              animationDelay: `${Math.random() * 5}s`
            }}
          >
            <Heart fill="#f43f5e" size={Math.random() * 40 + 20} />
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="relative group cursor-pointer animate-in zoom-in duration-700" onClick={() => { setIsOpen(true); setTimeout(() => { setStep(2); generateAIPoem(); }, 800); }}>
          <div className={`transition-all duration-700 transform ${isOpen ? 'scale-150 opacity-0' : 'scale-100'}`}>
            <div className="w-64 h-48 bg-white border-2 border-rose-100 rounded-lg shadow-2xl relative flex items-center justify-center overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-rose-50 to-white"></div>
                <div className="absolute top-0 left-0 w-full h-0 border-t-[100px] border-t-rose-100 border-x-[128px] border-x-transparent z-10 transition-transform duration-500 group-hover:-translate-y-2"></div>
                <div className="z-20 text-center">
                    <p className="font-serif italic text-rose-500 text-xl font-bold">Для Ані</p>
                    <Mail className="mx-auto text-rose-300 mt-2 animate-bounce" />
                </div>
            </div>
            <p className="text-center mt-6 text-rose-400 font-bold tracking-widest animate-pulse uppercase text-xs">Натисни, щоб відкрити</p>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-[0_20px_50px_rgba(244,63,94,0.15)] p-8 relative z-10 animate-in slide-in-from-bottom-20 duration-700 border border-rose-50">
          <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 bg-rose-500 rounded-full flex items-center justify-center shadow-lg border-4 border-white">
            <Sparkles className="text-white w-10 h-10" />
          </div>

          <div className="mt-8 text-center space-y-6">
            <h1 className="text-3xl font-serif font-bold text-rose-600">Привіт, Аню! ✨</h1>
            <p className="text-slate-500 text-sm leading-relaxed">
              Я створив дещо особливе. Зітри серце нижче, щоб побачити таємне послання від AI:
            </p>

            <div className="relative w-full aspect-[16/9] bg-rose-50 rounded-2xl overflow-hidden flex items-center justify-center border-2 border-dashed border-rose-200">
               <p className="px-6 text-lg italic font-serif text-slate-700 z-0">
                 {loading ? "Слова підбираються..." : poem}
               </p>
               {!isScratched && (
                 <canvas 
                    ref={canvasRef} 
                    width={400} 
                    height={225} 
                    className="absolute inset-0 w-full h-full cursor-crosshair z-10 touch-none"
                 />
               )}
            </div>

            <div className="pt-4 space-y-4">
               <h2 className="text-xl font-bold text-slate-800">Будеш моєю валентинкою? 😉</h2>
               <div className="flex justify-center items-center gap-4 min-h-[60px]">
                  <button 
                    onClick={() => setStep(3)}
                    className="px-8 py-3 bg-rose-500 text-white font-black rounded-xl shadow-lg hover:scale-110 active:scale-95 transition-all"
                  >
                    ТАК!
                  </button>
                  <button 
                    onMouseEnter={moveNoButton}
                    onClick={moveNoButton}
                    style={{ 
                      transform: `translate(${noBtnPos.x}px, ${noBtnPos.y}px)`,
                      transition: 'all 0.1s ease-out'
                    }}
                    className="px-6 py-3 bg-slate-100 text-slate-400 font-bold rounded-xl border border-slate-200"
                  >
                    Ні
                  </button>
               </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 text-center animate-in zoom-in duration-500 space-y-8">
           <div className="relative inline-block">
             <Heart className="text-rose-500 w-24 h-24 animate-bounce" fill="currentColor" />
             <div className="absolute inset-0 bg-rose-200 blur-2xl opacity-30 -z-10 animate-pulse"></div>
           </div>
           
           <div className="space-y-2">
             <h2 className="text-4xl font-black text-rose-600 italic font-serif">Мур! ❤️</h2>
             <p className="text-slate-600 font-medium italic">
               Оскільки ти погодилась, тепер у нас є план. Вибери формат нашої зустрічі:
             </p>
           </div>

           <div className="grid grid-cols-2 gap-3">
             {dates.map(date => (
               <button
                 key={date.id}
                 onClick={() => setSelectedDate(date.id)}
                 className={`p-4 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${
                   selectedDate === date.id 
                   ? 'border-rose-500 bg-rose-50 text-rose-600 shadow-md' 
                   : 'border-slate-100 hover:border-rose-200 text-slate-500'
                 }`}
               >
                 {date.icon}
                 <span className="text-xs font-bold uppercase tracking-tighter">{date.label}</span>
               </button>
             ))}
           </div>

           {selectedDate && (
             <div className="animate-in fade-in slide-in-from-top-4">
                <p className="text-rose-500 font-bold text-sm">
                  {selectedDate === 'secret' ? 'Ооо, сюрприз? Це буде легендарно! 😉' : 'Чудовий вибір! Чекаю з нетерпінням.'}
                </p>
                <div className="mt-6 p-4 bg-slate-50 rounded-2xl flex items-center justify-between group cursor-pointer hover:bg-slate-100 transition-colors">
                    <span className="text-slate-400 text-xs font-bold uppercase">Напиши мені результат:</span>
                    <Send className="text-rose-400 group-hover:translate-x-1 transition-transform" size={18} />
                </div>
             </div>
           )}

           <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">
             Зроблено з думкою про тебе
           </p>
        </div>
      )}

      <footer className="mt-12 text-rose-300 text-[9px] font-black tracking-[0.5em] uppercase">
        Limited Valentine Edition • Anya
      </footer>
    </div>
  );
};

const container = document.getElementById('root');
const root = createRoot(container!);
root.render(<AnyaPremiumValentine />);
