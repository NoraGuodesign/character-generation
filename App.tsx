
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameStep, Theme, CharacterAttributes } from './types';
import { THEMES, QUESTIONS } from './constants';
import { generateCharacterPrompt, generateImage } from './geminiService';

const App: React.FC = () => {
  const [step, setStep] = useState<GameStep>(GameStep.INTRO);
  const [selectedTheme, setSelectedTheme] = useState<Theme | null>(null);
  const [isCycling, setIsCycling] = useState(false);
  const [currentCycleIndex, setCurrentCycleIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState<CharacterAttributes>({
    gender: '', hair: '', eyes: '', attire: '', decoration: '', legs: ''
  });
  const [inputVal, setInputVal] = useState('');
  const [finalPrompt, setFinalPrompt] = useState('');
  const [resultImage, setResultImage] = useState('');
  const [loadingMsg, setLoadingMsg] = useState('');

  // Cycling theme logic
  useEffect(() => {
    let interval: number;
    if (isCycling) {
      interval = window.setInterval(() => {
        setCurrentCycleIndex(prev => (prev + 1) % THEMES.length);
      }, 80);
    }
    return () => clearInterval(interval);
  }, [isCycling]);

  const handleStartCycling = () => setIsCycling(true);
  const handleStopCycling = () => {
    setIsCycling(false);
    setSelectedTheme(THEMES[currentCycleIndex]);
    setStep(GameStep.WORLD_REVEAL);
  };

  const handleNextQuestion = () => {
    const currentKey = QUESTIONS[currentQuestionIndex].key;
    setAnswers(prev => ({ ...prev, [currentKey]: inputVal }));
    setInputVal('');

    if (currentQuestionIndex < QUESTIONS.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setStep(GameStep.CONCLUDING);
    }
  };

  const handleFinalConfirm = async () => {
    setStep(GameStep.GENERATING);
    setLoadingMsg("正在从光芒的尘埃中重塑形体...");
    
    try {
      const prompt = await generateCharacterPrompt(selectedTheme!, answers);
      setFinalPrompt(prompt);
      setLoadingMsg("正在引导神性的维度...");
      const img = await generateImage(prompt);
      setResultImage(img);
      setStep(GameStep.RESULT);
    } catch (err) {
      setLoadingMsg("光芒受阻，请重新引导你的思绪。");
      setTimeout(() => setStep(GameStep.INTRO), 3000);
    }
  };

  const saveImage = () => {
    if (!resultImage) return;
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = `Divine_Genesis_${selectedTheme?.label}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const renderIntro = () => (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 animate-in fade-in duration-1000">
      <h1 className="text-5xl md:text-7xl font-cinzel mb-8 rune-glow tracking-widest uppercase">神之织机</h1>
      <p className="max-w-2xl text-xl md:text-2xl leading-relaxed italic opacity-90 mb-12 text-[#5a5a5a]">
        “光阴的旅人，你已穿过重重迷雾。在万物之初的寂静里，你将刻画出怎样的灵魂样貌？”
      </p>
      <button 
        onClick={() => setStep(GameStep.THEME_SELECT)}
        className="px-10 py-4 divine-border hover:bg-[#bfa16d] hover:text-white transition-all text-xl font-cinzel tracking-widest group"
      >
        聆听指引 <span className="inline-block transition-transform group-hover:translate-x-2">→</span>
      </button>
    </div>
  );

  const renderThemeSelect = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 relative">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
        <svg className="w-[500px] h-[500px] animate-spin-slow" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="48" fill="none" stroke="#bfa16d" strokeWidth="0.5" strokeDasharray="2 4" />
          <circle cx="50" cy="50" r="40" fill="none" stroke="#bfa16d" strokeWidth="0.2" />
        </svg>
      </div>
      
      <h2 className="text-2xl font-cinzel mb-16 tracking-[0.3em] opacity-60 text-[#bfa16d] uppercase">拨动命运之轮</h2>
      
      <div className="relative group mb-20 px-12 py-16 flex items-center justify-center">
        {/* Decorative brackets */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-[#bfa16d]/40"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-[#bfa16d]/40"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-[#bfa16d]/40"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-[#bfa16d]/40"></div>
        
        <div className="text-4xl md:text-6xl font-cinzel min-h-[1.5em] flex items-center justify-center transition-all duration-300 transform group-hover:scale-105">
          {isCycling ? (
            <span className="text-[#bfa16d] animate-pulse italic tracking-wider">{THEMES[currentCycleIndex].label}</span>
          ) : (
            <span className="text-[#2d2d2d] drop-shadow-sm tracking-widest">{selectedTheme?.label || '寻获真名'}</span>
          )}
        </div>
      </div>

      {!isCycling ? (
        <button 
          onClick={handleStartCycling}
          className="relative px-16 py-5 overflow-hidden group"
        >
          <div className="absolute inset-0 bg-[#2d2d2d] transition-transform duration-300 group-hover:scale-105"></div>
          <span className="relative text-white font-cinzel text-xl tracking-widest">启迪瞬间</span>
        </button>
      ) : (
        <button 
          onClick={handleStopCycling}
          className="relative px-16 py-5 overflow-hidden group"
        >
          <div className="absolute inset-0 bg-[#bfa16d] animate-pulse"></div>
          <span className="relative text-white font-cinzel text-xl tracking-widest">确定本质</span>
        </button>
      )}
    </div>
  );

  const renderWorldReveal = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 max-w-4xl mx-auto text-center animate-in fade-in duration-1000">
      <h2 className="text-4xl font-cinzel mb-10 text-[#bfa16d] tracking-widest underline underline-offset-8 decoration-1">{selectedTheme?.label}</h2>
      <p className="text-2xl italic leading-loose mb-12 text-[#4a4a4a] px-4">
        {selectedTheme?.background}
      </p>
      <div className="h-px w-24 bg-[#bfa16d]/30 mb-12"></div>
      <button 
        onClick={() => setStep(GameStep.QUESTIONING)}
        className="px-10 py-4 divine-border hover:bg-[#2d2d2d] hover:text-white transition-all font-cinzel text-lg tracking-widest"
      >
        以此为基，重塑形象
      </button>
    </div>
  );

  const renderQuestioning = () => {
    const q = QUESTIONS[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / QUESTIONS.length) * 100;
    
    return (
      <div className="flex flex-col items-center min-h-screen p-8 max-w-3xl mx-auto pt-32">
        {/* Theme Indicator - Persistent Theme Visibility */}
        <div className="fixed top-0 left-0 right-0 bg-[#fdfaf6]/95 backdrop-blur-md border-b border-[#bfa16d]/20 py-6 px-10 flex justify-between items-center z-50 shadow-sm">
          <div className="flex items-center gap-6">
            <div className="flex flex-col">
              <span className="text-[10px] font-cinzel text-[#bfa16d] tracking-[0.3em] uppercase opacity-60">当前铭刻主题</span>
              <span className="text-2xl font-cinzel text-[#2d2d2d] tracking-widest">{selectedTheme?.label}</span>
            </div>
          </div>
          <div className="text-right">
             <span className="font-cinzel text-[#bfa16d] text-xl tabular-nums">{currentQuestionIndex + 1} / {QUESTIONS.length}</span>
          </div>
        </div>

        <div className="w-full bg-[#e5e0d8] h-px mb-16 relative">
          <div className="bg-[#bfa16d] h-px transition-all duration-700 absolute top-0 left-0" style={{ width: `${progress}%` }}></div>
        </div>

        <div className="text-left w-full space-y-12 animate-in slide-in-from-bottom-4 duration-700">
          <div className="space-y-6">
            <h3 className="text-3xl md:text-4xl leading-snug text-[#2d2d2d] font-playfair">{q.label}</h3>
            <p className="text-lg italic text-[#8a8a8a] border-l-2 border-[#bfa16d]/30 pl-6 leading-relaxed">{q.subtext}</p>
          </div>
          
          <textarea
            autoFocus
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-full bg-transparent border-b border-[#2d2d2d]/10 focus:border-[#bfa16d] transition-all outline-none py-6 text-2xl font-light italic resize-none min-h-[180px]"
            placeholder="请在此输入你的指引..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (inputVal.trim()) handleNextQuestion();
              }
            }}
          />
        </div>

        <div className="w-full flex justify-end mt-16">
          <button 
            disabled={!inputVal.trim()}
            onClick={handleNextQuestion}
            className={`px-14 py-5 font-cinzel tracking-[0.2em] border transition-all ${inputVal.trim() ? 'border-[#2d2d2d] hover:bg-[#2d2d2d] hover:text-white' : 'border-[#e5e0d8] text-[#e5e0d8] cursor-not-allowed'}`}
          >
            铭刻回答
          </button>
        </div>
      </div>
    );
  };

  const renderConcluding = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center animate-in fade-in zoom-in duration-1000">
      <h2 className="text-4xl font-cinzel mb-8 rune-glow tracking-[0.3em] uppercase">指引已完全</h2>
      <p className="text-xl italic max-w-2xl leading-relaxed text-[#5a5a5a] mb-12">
        “所有的参数都已就绪。背景纯净，形态清晰。现在，我将为你揭示那个自你思绪中诞生的不朽身姿。”
      </p>
      <button 
        onClick={handleFinalConfirm}
        className="px-16 py-6 bg-[#bfa16d] text-white font-cinzel text-2xl hover:bg-[#2d2d2d] transition-all shadow-xl hover:shadow-[#bfa16d]/20 tracking-widest"
      >
        开始具象
      </button>
    </div>
  );

  const renderGenerating = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center">
      <div className="relative w-44 h-44 mb-14">
        <svg className="w-full h-full animate-spin-slow" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="#e5e0d8" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="45" fill="none" stroke="#bfa16d" strokeWidth="2" strokeDasharray="80 160" />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center font-cinzel text-lg text-[#bfa16d] opacity-80 uppercase tracking-[0.3em]">Genesis</div>
      </div>
      <p className="text-2xl font-cinzel italic text-[#4a4a4a] animate-pulse tracking-[0.2em]">{loadingMsg}</p>
    </div>
  );

  const renderResult = () => (
    <div className="flex flex-col lg:flex-row items-center justify-center min-h-screen p-6 lg:p-12 gap-16 max-w-7xl mx-auto animate-in fade-in duration-1000">
      <div className="w-full lg:w-1/2 flex flex-col items-center">
        <div className="relative p-2 bg-white divine-border shadow-2xl rounded-sm group">
          <img src={resultImage} alt="Generated Character" className="w-full max-w-md lg:max-w-none shadow-inner" />
          {/* Internal-only details are not labeled to keep it immersive */}
          <div className="absolute inset-0 bg-black/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        </div>
      </div>
      <div className="w-full lg:w-1/2 space-y-10 text-center lg:text-left">
        <h2 className="text-6xl font-cinzel text-[#2d2d2d] tracking-tighter uppercase border-b border-[#bfa16d]/20 pb-6 inline-block">降临之时</h2>
        <div className="space-y-6">
          <div className="p-8 bg-white/40 border-l-4 border-[#bfa16d] shadow-sm backdrop-blur-sm">
            <p className="text-[10px] font-cinzel text-[#bfa16d] mb-2 uppercase tracking-[0.3em]">神性起源 (Origin)</p>
            <p className="text-3xl font-cinzel text-[#2d2d2d] tracking-widest">{selectedTheme?.label}</p>
          </div>
          <div className="p-8 bg-[#f5f2ed] divine-border opacity-90 rounded-sm">
            <p className="text-[10px] font-cinzel text-[#bfa16d] mb-3 uppercase tracking-[0.3em]">生成真言 (Divine Script)</p>
            <p className="text-sm text-[#6a6a6a] leading-loose font-mono italic select-all">{finalPrompt}</p>
          </div>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row gap-6 justify-center lg:justify-start">
          <button 
            onClick={() => window.location.reload()}
            className="px-10 py-4 divine-border hover:bg-[#f5f2ed] transition-all font-cinzel text-sm tracking-[0.2em] uppercase"
          >
            重启轮回
          </button>
          <button 
            onClick={saveImage}
            className="px-10 py-4 bg-[#2d2d2d] text-white font-cinzel text-sm tracking-[0.2em] uppercase hover:bg-[#bfa16d] transition-colors shadow-xl"
          >
            铭刻此卷
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen mythic-bg selection:bg-[#bfa16d]/20 relative">
      {/* Subtle Rune Watermarks */}
      <div className="fixed inset-0 pointer-events-none opacity-[0.03] flex flex-wrap gap-24 p-24 items-center justify-center text-6xl text-[#bfa16d]">
        {['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᛁ', 'ᛃ', 'ᛈ', 'ᛉ', 'ᛊ', 'ᛏ', 'ᛒ', 'ᛗ', 'ᛚ'].map((r, i) => (
          <span key={i} className="animate-float" style={{ animationDelay: `${i * 0.4}s` }}>{r}</span>
        ))}
      </div>

      <div className="relative z-10">
        {step === GameStep.INTRO && renderIntro()}
        {step === GameStep.THEME_SELECT && renderThemeSelect()}
        {step === GameStep.WORLD_REVEAL && renderWorldReveal()}
        {step === GameStep.QUESTIONING && renderQuestioning()}
        {step === GameStep.CONCLUDING && renderConcluding()}
        {step === GameStep.GENERATING && renderGenerating()}
        {step === GameStep.RESULT && renderResult()}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 15s linear infinite;
        }
      `}} />
    </main>
  );
};

export default App;
