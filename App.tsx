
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
    gender: '', hair: '', eyes: '', attire: '', artifact: '', aura: ''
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
    setLoadingMsg("正在从瓦尔哈拉的灰烬中重塑形体...");
    
    try {
      const prompt = await generateCharacterPrompt(selectedTheme!, answers);
      setFinalPrompt(prompt);
      setLoadingMsg("正在将你的思绪织入世界之树的根须...");
      const img = await generateImage(prompt);
      setResultImage(img);
      setStep(GameStep.RESULT);
    } catch (err) {
      setLoadingMsg("由于命运之丝的紊乱，重塑失败了。请重新尝试。");
      setTimeout(() => setStep(GameStep.INTRO), 3000);
    }
  };

  const renderIntro = () => (
    <div className="flex flex-col items-center justify-center min-h-screen text-center p-6 animate-in fade-in duration-1000">
      <h1 className="text-5xl md:text-7xl font-cinzel mb-8 rune-glow tracking-widest">神之织机</h1>
      <p className="max-w-2xl text-xl md:text-2xl leading-relaxed italic opacity-80 mb-12">
        “我的孩子，你终于来了。在诸神黄昏的余晖之后，世界需要一个新的定义。
        告诉我，你想在哪一种‘本质’上构建你的传奇？”
      </p>
      <button 
        onClick={() => setStep(GameStep.THEME_SELECT)}
        className="px-10 py-4 bg-transparent border border-white/30 hover:bg-white/10 hover:border-white/60 transition-all text-xl font-cinzel tracking-widest group"
      >
        开启对话 <span className="inline-block transition-transform group-hover:translate-x-2">→</span>
      </button>
    </div>
  );

  const renderThemeSelect = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-6">
      <h2 className="text-3xl font-cinzel mb-16 tracking-wider opacity-60">选择核心本质</h2>
      <div className="text-4xl md:text-6xl font-cinzel mb-20 min-h-[1.5em] flex items-center justify-center">
        {isCycling ? (
          <span className="text-blue-400 animate-pulse">{THEMES[currentCycleIndex].label}</span>
        ) : (
          <span className="text-white">{selectedTheme?.label || '点击开启命运'}</span>
        )}
      </div>
      {!isCycling ? (
        <button 
          onClick={handleStartCycling}
          className="px-12 py-5 bg-white text-black font-cinzel text-xl hover:bg-gray-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)]"
        >
          拨动轮转
        </button>
      ) : (
        <button 
          onClick={handleStopCycling}
          className="px-12 py-5 bg-red-900 text-white font-cinzel text-xl hover:bg-red-800 transition-colors shadow-[0_0_20px_rgba(153,27,27,0.5)]"
        >
          尘埃落定
        </button>
      )}
    </div>
  );

  const renderWorldReveal = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 max-w-4xl mx-auto text-center animate-in fade-in duration-1000">
      <h2 className="text-4xl font-cinzel mb-10 text-blue-300">{selectedTheme?.label}</h2>
      <p className="text-2xl italic leading-loose mb-12 text-gray-300">
        {selectedTheme?.background}
      </p>
      <div className="h-px w-24 bg-white/30 mb-12"></div>
      <button 
        onClick={() => setStep(GameStep.QUESTIONING)}
        className="px-10 py-4 border border-white/20 hover:border-white/50 hover:bg-white/5 transition-all font-cinzel text-lg"
      >
        进入塑造之境
      </button>
    </div>
  );

  const renderQuestioning = () => {
    const q = QUESTIONS[currentQuestionIndex];
    const progress = ((currentQuestionIndex + 1) / QUESTIONS.length) * 100;
    
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-8 max-w-3xl mx-auto">
        <div className="w-full bg-white/5 h-1 mb-16">
          <div className="bg-blue-500 h-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
        </div>
        <div className="text-left w-full space-y-8">
          <span className="font-cinzel text-blue-400 uppercase tracking-widest text-sm">阶段 {currentQuestionIndex + 1} / {QUESTIONS.length}</span>
          <h3 className="text-3xl md:text-4xl leading-snug">{q.label}</h3>
          <p className="text-lg italic text-gray-400">{q.subtext}</p>
          <textarea
            autoFocus
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            className="w-full bg-transparent border-b border-white/20 focus:border-blue-500 transition-colors outline-none py-4 text-xl resize-none min-h-[100px]"
            placeholder="用你的语言描述..."
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (inputVal.trim()) handleNextQuestion();
              }
            }}
          />
        </div>
        <div className="w-full flex justify-end mt-12">
          <button 
            disabled={!inputVal.trim()}
            onClick={handleNextQuestion}
            className={`px-12 py-4 font-cinzel tracking-widest border transition-all ${inputVal.trim() ? 'border-white/50 hover:bg-white/10' : 'border-white/10 text-gray-600 cursor-not-allowed'}`}
          >
            铭刻回答
          </button>
        </div>
      </div>
    );
  };

  const renderConcluding = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center animate-in zoom-in duration-700">
      <h2 className="text-4xl font-cinzel mb-8 rune-glow">契约已成</h2>
      <p className="text-xl italic max-w-2xl leading-relaxed text-gray-400 mb-12">
        “你的思绪已在我的指尖缠绕，化作不朽的灵光。现在，让我们看看这个被你定义的存在，在现实中究竟以何种姿态降临。”
      </p>
      <button 
        onClick={handleFinalConfirm}
        className="px-16 py-6 bg-blue-600 text-white font-cinzel text-2xl hover:bg-blue-500 transition-all shadow-[0_0_30px_rgba(37,99,235,0.4)]"
      >
        唤醒神性
      </button>
    </div>
  );

  const renderGenerating = () => (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center">
      <div className="relative w-32 h-32 mb-12">
        <div className="absolute inset-0 border-4 border-blue-500/20 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-t-blue-500 rounded-full animate-spin"></div>
        <div className="absolute inset-4 flex items-center justify-center font-cinzel text-2xl opacity-50">GEN</div>
      </div>
      <p className="text-2xl font-cinzel italic animate-pulse">{loadingMsg}</p>
    </div>
  );

  const renderResult = () => (
    <div className="flex flex-col lg:flex-row items-center justify-center min-h-screen p-6 lg:p-12 gap-12 max-w-7xl mx-auto">
      <div className="w-full lg:w-1/2 flex flex-col items-center">
        <div className="relative group p-2 bg-white rounded-lg shadow-2xl overflow-hidden">
          <img src={resultImage} alt="Generated Character" className="w-full max-w-md lg:max-w-none rounded shadow-inner" />
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
             <a href={resultImage} download="mythic_character.png" className="px-6 py-2 bg-white text-black font-cinzel rounded">保存此像</a>
          </div>
        </div>
      </div>
      <div className="w-full lg:w-1/2 space-y-8 text-center lg:text-left">
        <h2 className="text-5xl font-cinzel rune-glow">降临之时</h2>
        <div className="p-6 bg-white/5 border border-white/10 rounded-lg">
          <p className="text-sm font-cinzel text-blue-400 mb-2 uppercase tracking-tighter">神性本质</p>
          <p className="text-xl italic">{selectedTheme?.label}</p>
        </div>
        <div className="p-6 bg-white/5 border border-white/10 rounded-lg">
          <p className="text-sm font-cinzel text-blue-400 mb-2 uppercase tracking-tighter">真言 Prompt</p>
          <p className="text-sm text-gray-400 leading-relaxed font-mono overflow-auto max-h-40">{finalPrompt}</p>
        </div>
        <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 border border-white/30 hover:bg-white/5 transition-all font-cinzel"
          >
            重启轮回
          </button>
          <button 
            onClick={() => window.print()}
            className="px-8 py-3 bg-white text-black font-cinzel hover:bg-gray-200"
          >
            颂扬此卷
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <main className="min-h-screen mythic-bg selection:bg-blue-500/30">
      {/* Decorative Runes Overlay */}
      <div className="fixed inset-0 pointer-events-none opacity-5 flex flex-wrap gap-20 p-20 items-center justify-center text-4xl font-cinzel">
        {['ᚠ', 'ᚢ', 'ᚦ', 'ᚨ', 'ᚱ', 'ᚲ', 'ᚷ', 'ᚹ', 'ᚺ', 'ᚻ', 'ᚾ', 'ᛁ', 'ᛃ', 'ᛇ', 'ᛈ', 'ᛉ', 'ᛊ', 'ᛏ', 'ᛒ', 'ᛖ', 'ᛗ', 'ᛚ', 'ᛝ', 'ᛟ', 'ᛞ'].map((r, i) => (
          <span key={i} className="animate-float" style={{ animationDelay: `${i * 0.5}s` }}>{r}</span>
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
    </main>
  );
};

export default App;
