import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Flower, Info, Settings, MessageSquare, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { CircularGallery } from './CircularGallery';

export type FlowerType = 'ivy' | 'poppy' | 'rose' | 'coral' | 'mandrake' | 'chrysanthemum' | 'narcissus' | 'borage';

export interface FlowerData {
  id: FlowerType;
  name: string;
  nameCn: string;
  loveType: string;
  loveTypeCn: string;
  color: string;
  summary: string;
  summaryCn: string;
  motion: 'chains' | 'game' | 'disillusionment' | 'alienation' | 'intoxication' | 'decay' | 'projection' | 'objectification';
  modelUrl?: string;
  soundUrl?: string;
}

export const FLOWERS: FlowerData[] = [
  {
    id: 'ivy',
    name: 'Clematis',
    nameCn: '铁线莲 / 《金锁记》',
    loveType: 'Chains',
    loveTypeCn: '枷锁之爱',
    color: '#FFD700',
    motion: 'chains',
    summary: 'The Golden Cangue: "Because she herself had suffered, she could not bear to see anyone else happy. She bound everyone she could control to her side, bringing them down to suffer with her."',
    summaryCn: '《金锁记》：——“因为她自己曾经受过苦，所以她见不得任何人快乐幸福，她把她能控制的所有人绑在身边，用尽一切手段让他们陪伴她一起痛苦。”',
    modelUrl: '/models/1.glb',
  },
  {
    id: 'poppy',
    name: 'Poppy',
    nameCn: '罂粟 / 《倾城之恋》',
    loveType: 'Game',
    loveTypeCn: '博弈之爱',
    color: '#FF0000',
    motion: 'game',
    summary: 'Love in a Fallen City: "He was just a selfish man, and she a selfish woman. In this era of chaos, there is no place for individualists, yet there is always room for an ordinary couple."',
    summaryCn: '《倾城之恋》：——“他不过是一个自私的男子，她不过是一个自私的女人。在这兵荒马乱的时代，个人主义者是无处容身的，可是总有地方容得下一对平凡的夫妻。”',
    // modelUrl: '/models/2.glb',
  },
  {
    id: 'rose',
    name: 'Red & White Rose',
    nameCn: '红白玫瑰 / 《红玫瑰与白玫瑰》',
    loveType: 'Disillusionment',
    loveTypeCn: '幻灭之爱',
    color: '#FF1493',
    motion: 'disillusionment',
    summary: 'Red Rose, White Rose: "Marry a red rose, and over time she becomes a smear of mosquito blood on the wall... marry a white rose, and she becomes a grain of sticky rice on your clothes, while the red remains a cinnabar mole on your heart."',
    summaryCn: '《红玫瑰与白玫瑰》：——“娶了红玫瑰，久而久之，红的变了墙上的一抹蚊子血，白的还是‘床前明月光’；娶了白玫瑰，白的便是衣服上沾的一粒饭黏子，红的却是心口上一颗朱砂痣。”',
    // modelUrl: '/models/3.glb',
  },
  {
    id: 'coral',
    name: 'Epiphyllum',
    nameCn: '昙花 / 《封锁》',
    loveType: 'Alienation',
    loveTypeCn: '疏离之爱',
    color: '#00BFFF',
    motion: 'alienation',
    summary: 'Sealed Off: "The whole of Shanghai dozed off and had an unreasonable dream." When the blockade ended, "He walked away; to her, he was as good as dead."',
    summaryCn: '《封锁》：——“整个的上海打了个盹，做了个不近情理的梦。”封锁结束，“他走了，对于她，他等于死了。”',
    // modelUrl: '/models/4.glb',
  },
  {
    id: 'mandrake',
    name: 'Datura',
    nameCn: '曼陀罗 / 《第一炉香》',
    loveType: 'Indulgence',
    loveTypeCn: '沉溺之爱',
    color: '#8A2BE2',
    motion: 'intoxication',
    summary: 'Aloeswood Incense: "I love you, what does it matter to you? Blame it on a thousand things, but it could never be blamed on you."',
    summaryCn: '《第一炉香》：——“我爱你，关你什么事？千怪万怪，也怪不到你身上去。”',
    // modelUrl: '/models/5.glb',
  },
  {
    id: 'chrysanthemum',
    name: 'Chrysanthemum',
    nameCn: '菊花 / 《花凋》',
    loveType: 'Decay',
    loveTypeCn: '凋零之爱',
    color: '#DAA520',
    motion: 'decay',
    summary: "The Withered Flower: \\\"She didn't want him anymore—his love, her burden.\\\" Life withering away for the sake of relationships or others.",
    summaryCn: '《花凋》：——“她不要他了，他的爱，她的担子。”生命为关系或他人而凋零',
    // modelUrl: '/models/6.glb',
  },
  {
    id: 'narcissus',
    name: 'Narcissus',
    nameCn: '水仙 / 《茉莉香片》',
    loveType: 'Projection',
    loveTypeCn: '投射之爱',
    color: '#FFFACD',
    motion: 'projection',
    summary: "Jasmine Tea: \\\"You always make me feel like I have broken the law... As if I have no right to be happy! In truth, my happiness doesn't hinder you at all!\\\"",
    summaryCn: '《茉莉香片》：——“你老使我觉得犯了法.……仿佛我没有权利快乐！其实我快乐不碍你什么！”',
    // modelUrl: '/models/7.glb',
  },
  {
    id: 'borage',
    name: 'Porcelain Rose',
    nameCn: '瓷玫瑰 / 《琉璃瓦》',
    loveType: 'Objectification',
    loveTypeCn: '物化之爱',
    color: '#4169E1',
    motion: 'objectification',
    summary: 'The Glazed Tile: "Our tiles are beautiful, not to be lumped in with ordinary ones. Ours are glazed tiles." ...Beautiful daughters are chips to be cashed in.',
    summaryCn: '《琉璃瓦》：——“我们的瓦，是美丽的瓦，不能跟寻常的瓦一概而论。我们的是琉璃瓦。—女儿是家累，是赔钱货，但是美丽的女儿向来不在此列。普通的瓦是赔钱货，而琉璃瓦因为稀有好看，就成了可以变现的筹码。”',
    // modelUrl: '/models/8.glb', 
  }
];

export type ViewMode = 'splash' | 'quiz' | 'gallery' | 'particle';

interface UIOverlayProps {
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  currentFlower: FlowerData | null;
  onSelectFlower: (flower: FlowerData) => void;
  onColorChange: (color: string) => void;
  gestureScale: number;
  handPos: { x: number; y: number } | null;
}

const UIOverlay: React.FC<UIOverlayProps> = React.memo(({ viewMode, onViewModeChange, currentFlower, onSelectFlower, onColorChange, gestureScale, handPos }) => {
  const [showInfo, setShowInfo] = React.useState(false);
  const [showQA, setShowQA] = React.useState(true);
  const [quizStep, setQuizStep] = React.useState<'start' | 1 | 2 | 3 | 'result'>('start');
  const [answers, setAnswers] = React.useState<string[]>([]);
  const prevHandPosRef = React.useRef<{ x: number; y: number } | null>(null);
  const velocityRef = React.useRef({ x: 0, y: 0 });
  const [isPinching, setIsPinching] = React.useState(false);
  const isPinchingRef = React.useRef(false);
  const [showShockwave, setShowShockwave] = React.useState(false);
  const [isHoveringCard, setIsHoveringCard] = React.useState(false);
  const buttonRefs = React.useRef<{ [key: string]: HTMLDivElement | null }>({});
  const buttonRectsRef = React.useRef<{ [key: string]: DOMRect }>({});
  const scrollContainerRef = React.useRef<HTMLDivElement>(null);
  const scrollContainerRectRef = React.useRef<DOMRect | null>(null);
  const audioCtxRef = React.useRef<AudioContext | null>(null);

  // Update rects on resize or scroll
  const updateRects = React.useCallback(() => {
    FLOWERS.forEach(flower => {
      const btn = buttonRefs.current[flower.id];
      if (btn) {
        buttonRectsRef.current[flower.id] = btn.getBoundingClientRect();
      }
    });
    if (scrollContainerRef.current) {
      scrollContainerRectRef.current = scrollContainerRef.current.getBoundingClientRect();
    }
  }, []);

  React.useEffect(() => {
    window.addEventListener('resize', updateRects);
    // Initial update
    const timer = setTimeout(updateRects, 1000);
    return () => {
      window.removeEventListener('resize', updateRects);
      clearTimeout(timer);
    };
  }, [updateRects]);

  // Subtle audio cue generator
  const playFlowerSound = React.useCallback((flowerId: FlowerType, soundUrl?: string) => {
    try {
      if (soundUrl) {
        const audio = new Audio(soundUrl);
        audio.play().catch(e => console.warn("Audio playback failed:", e));
        return;
      }
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      const ctx = audioCtxRef.current;
      const t = ctx.currentTime;
      
      const playTone = (freq: number, type: OscillatorType, start: number, dur: number, vol: number = 0.1) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(vol, start);
        gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + dur);
      };

      if (flowerId === 'coral') {
        // Tram bell (ding ding)
        playTone(1200, 'sine', t, 0.5, 0.2);
        playTone(1800, 'sine', t, 0.4, 0.1);
        playTone(1200, 'sine', t + 0.2, 0.5, 0.2);
        playTone(1800, 'sine', t + 0.2, 0.4, 0.1);
      } else if (flowerId === 'ivy') {
        // Chains (metallic clank)
        playTone(300, 'sawtooth', t, 0.3, 0.2);
        playTone(200, 'square', t + 0.05, 0.3, 0.2);
      } else if (flowerId === 'poppy') {
        // Game (precise beep)
        playTone(880, 'sine', t, 0.1, 0.1);
        playTone(880, 'sine', t + 0.15, 0.1, 0.1);
      } else if (flowerId === 'rose') {
        // Minor chord
        playTone(440, 'triangle', t, 1.0, 0.1);
        playTone(523.25, 'triangle', t, 1.0, 0.1);
        playTone(659.25, 'triangle', t, 1.0, 0.1);
      } else if (flowerId === 'mandrake') {
        // Dreamy shimmer
        playTone(880, 'sine', t, 1.0, 0.05);
        playTone(1108.73, 'sine', t+0.1, 0.9, 0.05);
        playTone(1318.51, 'sine', t+0.2, 0.8, 0.05);
      } else if (flowerId === 'chrysanthemum') {
        // Decay
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.setValueAtTime(400, t);
        osc.frequency.exponentialRampToValueAtTime(100, t + 1.0);
        gain.gain.setValueAtTime(0.2, t);
        gain.gain.exponentialRampToValueAtTime(0.01, t + 1.0);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(t);
        osc.stop(t + 1.0);
      } else if (flowerId === 'narcissus') {
        // Sharp dissonant
        playTone(600, 'sine', t, 0.5, 0.1);
        playTone(630, 'sine', t, 0.5, 0.1);
      } else if (flowerId === 'borage') {
        // Glass clink
        playTone(2000, 'sine', t, 0.2, 0.1);
        setTimeout(() => playTone(2500, 'sine', ctx.currentTime, 0.2, 0.1), 100);
      } else {
        // Fallback
        playTone(880, 'sine', t, 0.1, 0.05);
      }
    } catch (e) {
      console.warn("Audio playback failed:", e);
    }
  }, []);

  const QUIZ_QUESTIONS = [
    {
      q: "在爱情中，你更倾向于：",
      qEn: "In love, you tend to:",
      a: "追求极致的情感共鸣",
      aEn: "Pursue extreme emotional resonance",
      b: "寻求现实的生存保障",
      bEn: "Seek realistic survival security"
    },
    {
      q: "面对爱情的幻灭，你会：",
      qEn: "Facing the disillusionment of love, you will:",
      a: "保持清醒，哪怕痛苦",
      aEn: "Stay awake, even if it's painful",
      b: "选择沉溺，维持表面的安稳",
      bEn: "Choose to indulge, maintaining superficial stability"
    },
    {
      q: "你认为婚姻的本质是：",
      qEn: "You believe the essence of marriage is:",
      a: "灵魂的契合与陪伴",
      aEn: "Soul compatibility and companionship",
      b: "一种社会契约与资源交换",
      bEn: "A social contract and resource exchange"
    }
  ];

  React.useEffect(() => {
    if (viewMode === 'particle' && currentFlower) {
      playFlowerSound(currentFlower.id, currentFlower.soundUrl);
    }
  }, [currentFlower?.id, viewMode, playFlowerSound]);

  const getQuizResult = (currentAnswers: string[] = answers) => {
    const key = currentAnswers.join('');
    // Mapping answers to flowers
    const mapping: { [key: string]: FlowerType } = {
      'AAA': 'rose',           // Disillusionment
      'AAB': 'narcissus',      // Projection
      'ABA': 'ivy',            // Chains
      'ABB': 'mandrake',       // Indulgence
      'BAA': 'poppy',          // Game
      'BAB': 'chrysanthemum',  // Decay
      'BBA': 'coral',          // Alienation
      'BBB': 'borage'          // Objectification
    };
    return FLOWERS.find(f => f.id === (mapping[key] || 'rose'))!;
  };

  const handleAnswer = (choice: 'A' | 'B') => {
    const newAnswers = [...answers, choice];
    setAnswers(newAnswers);
    if (quizStep === 1) setQuizStep(2);
    else if (quizStep === 2) setQuizStep(3);
    else if (quizStep === 3) {
      setQuizStep('result');
      const result = getQuizResult(newAnswers);
      onSelectFlower(result);
      
      setTimeout(() => {
        const btn = buttonRefs.current[result.id];
        if (btn && scrollContainerRef.current) {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }, 100);
    }
  };

  const resetQuiz = () => {
    setQuizStep('start');
    setAnswers([]);
    setShowQA(false);
    onViewModeChange('gallery');
  };

  const closeQuizAndView = () => {
    setShowQA(false);
    onViewModeChange('gallery');
    setTimeout(() => {
      setQuizStep('start');
      const result = getQuizResult(answers);
      setAnswers([]);
      // ScrollIntoView removed since we are moving to CircularGallery soon
    }, 300);
  };

  // Gesture Touch Selection & Auto-Scroll Logic
  React.useEffect(() => {
    if (!handPos) return;

    // Calculate velocity for stretching effect
    if (prevHandPosRef.current) {
      const vx = (handPos.x - prevHandPosRef.current.x) * 100;
      const vy = (handPos.y - prevHandPosRef.current.y) * 100;
      velocityRef.current = { x: vx, y: vy };
    }
    prevHandPosRef.current = handPos;

    // Pinch detection for shockwave
    const currentlyPinching = gestureScale < 0.25;
    if (currentlyPinching && !isPinchingRef.current) {
      setShowShockwave(true);
      setTimeout(() => setShowShockwave(false), 500);
    }
    if (currentlyPinching !== isPinchingRef.current) {
      setIsPinching(currentlyPinching);
      isPinchingRef.current = currentlyPinching;
    }

    // Flip X because the camera is mirrored
    const screenX = (1 - handPos.x) * window.innerWidth;
    const screenY = handPos.y * window.innerHeight;

    // Auto-scroll logic removed as CircularGallery handles gestures directly
    setIsHoveringCard(viewMode === 'gallery');
  }, [handPos, viewMode, gestureScale]);

  const handleConfirmSelection = React.useCallback(() => {
    onViewModeChange('particle');
  }, [onViewModeChange]);

  return (
    <div className="fixed inset-0 pointer-events-none z-10 flex flex-col justify-between p-8 font-sans">
      {/* Header */}
      <div className="flex flex-row-reverse justify-between items-start pointer-events-auto">
        <div className="space-y-1 text-right">
          <h1 className="text-4xl font-light tracking-tighter text-white uppercase flex flex-col items-end">
            <span>张爱玲小说女性爱情观</span>
            <span className="text-lg opacity-50">Female Perspectives on Love in Eileen Chang's Novels</span>
          </h1>
          <p className="text-xs font-mono text-white/50 tracking-[0.2em] uppercase flex flex-col items-end">
            <span>花卉隐喻互动剧场</span>
            <span className="text-[8px] opacity-60">Flower Metaphor Interactive Theater</span>
          </p>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={() => {
              if (viewMode === 'quiz') {
                setShowQA(false);
                onViewModeChange('gallery');
              } else {
                setShowQA(true);
                onViewModeChange('quiz');
              }
            }}
            className="p-3 rounded-full border border-white/20 bg-black/20 backdrop-blur-md text-white hover:bg-white/10 transition-colors"
          >
            <MessageSquare size={20} />
          </button>
          <button 
            onClick={() => setShowInfo(!showInfo)}
            className="p-3 rounded-full border border-white/20 bg-black/20 backdrop-blur-md text-white hover:bg-white/10 transition-colors"
          >
            <Info size={20} />
          </button>
        </div>
      </div>

      {/* Virtual Cursor */}
      <AnimatePresence>
        {handPos && (
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ 
              opacity: 1, 
              scale: isHoveringCard ? 1.2 : (gestureScale < 0.3 ? 1.5 : 1.0),
              left: `${(1 - handPos.x) * 100}%`,
              top: `${handPos.y * 100}%`,
              borderColor: isHoveringCard ? "#ffffff" : (gestureScale < 0.3 ? (currentFlower?.color || "#fff") : "rgba(255,255,255,0.4)"),
              borderWidth: isHoveringCard || gestureScale < 0.3 ? 4 : 2,
              boxShadow: isHoveringCard 
                ? `0 0 30px rgba(255,255,255,0.8)`
                : (gestureScale < 0.3 
                  ? `0 0 50px ${currentFlower?.color || "#fff"}, 0 0 100px ${currentFlower?.color || "#fff"}`
                  : `0 0 20px rgba(255,255,255,0.2)`)
            }}
            transition={{
              left: { type: "tween", duration: 0.05 },
              top: { type: "tween", duration: 0.05 },
              boxShadow: { duration: 0.3, repeat: Infinity, repeatType: "reverse" }
            }}
            exit={{ opacity: 0, scale: 0 }}
            className={cn(
              "fixed w-10 h-10 -ml-5 -mt-5 rounded-full border-2 z-[100] pointer-events-none flex items-center justify-center backdrop-blur-[2px] transition-colors",
              isHoveringCard ? "bg-white/20" : "bg-white/5"
            )}
          >
            {isHoveringCard && (
               <div className="absolute -top-8 whitespace-nowrap bg-black/60 text-white text-[10px] px-2 py-1 rounded-full uppercase tracking-widest border border-white/20">
                 捏合选择 Pinch
               </div>
            )}
            {/* Intense Pinch Ripples */}
            {gestureScale < 0.3 && [0, 1, 2].map((i) => (
              <motion.div
                key={`ripple-${i}`}
                className="absolute inset-0 rounded-full border-2 border-white/80"
                initial={{ scale: 0.8, opacity: 1 }}
                animate={{ scale: 4, opacity: 0 }}
                transition={{
                  duration: 1.2,
                  repeat: Infinity,
                  delay: i * 0.3,
                  ease: "easeOut"
                }}
              />
            ))}
            
            {/* Center Core */}
            <motion.div 
              className="w-2 h-2 bg-white rounded-full shadow-[0_0_10px_white]"
              animate={{ scale: gestureScale < 0.3 ? [1, 1.5, 1] : 1 }}
              transition={{ duration: 0.2, repeat: Infinity }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Center Display - Gesture Feedback */}
      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        {!currentFlower ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center space-y-6"
          >
            <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
              <motion.div 
                animate={{ 
                  scale: [1, 1.5, 1],
                  opacity: [0.1, 0.3, 0.1],
                  rotate: [0, 180, 360]
                }}
                transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-dashed border-white/20"
              />
              <motion.div 
                animate={{ 
                  scale: [1.2, 1, 1.2],
                  opacity: [0.2, 0.5, 0.2]
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute inset-4 rounded-full border border-white/10"
              />
              <Flower className="text-white/30 relative z-10" size={48} />
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-light text-white/60 uppercase tracking-[0.4em] animate-pulse">请选择一朵花开始探索</p>
              <p className="text-xs text-white/30 uppercase tracking-[0.2em] italic">Select a flower to begin exploration</p>
              <div className="pt-4 flex justify-center gap-2">
                {[0, 1, 2].map(i => (
                  <motion.div 
                    key={i}
                    animate={{ y: [0, -10, 0], opacity: [0.2, 0.5, 0.2] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                    className="w-1 h-1 bg-white rounded-full"
                  />
                ))}
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="relative">
            {/* Outer Ring - Expands with open hand, glows with pinch */}
            <motion.div 
              animate={{ 
                scale: 0.8 + gestureScale * 0.8, 
                opacity: 0.1 + (1 - gestureScale) * 0.4,
                borderColor: `rgba(255,255,255,${0.1 + (1 - gestureScale) * 0.6})`,
                boxShadow: `0 0 ${20 + (1 - gestureScale) * 40}px rgba(255,255,255,${(1 - gestureScale) * 0.3})`
              }}
              className="w-64 h-64 rounded-full border flex items-center justify-center"
            >
              {/* Inner Ring - Compresses with pinch */}
              <motion.div 
                animate={{ 
                  scale: 0.5 + (1 - gestureScale) * 0.5,
                  opacity: 0.2 + (1 - gestureScale) * 0.6
                }}
                className="w-32 h-32 rounded-full border border-white/40" 
              />
            </motion.div>
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div 
                animate={{
                  scale: 1 + (1 - gestureScale) * 0.2,
                  color: gestureScale < 0.2 ? "#fff" : "rgba(255,255,255,0.3)"
                }}
                className="text-[10px] font-mono uppercase tracking-widest flex flex-col items-center"
              >
                <span className="opacity-50">手势强度 Gesture Intensity</span>
                <span className="text-lg font-bold">{Math.round(gestureScale * 100)}%</span>
              </motion.div>
            </div>
          </div>
        )}
      </div>

      {viewMode === 'gallery' && (
      <CircularGallery 
        flowers={FLOWERS}
        currentFlower={currentFlower}
        onSelectFlower={onSelectFlower}
        onConfirmSelection={handleConfirmSelection}
        handPos={handPos}
        gestureScale={gestureScale}
      />
    )}

    {viewMode === 'particle' && (
      <div className="fixed bottom-8 left-8 pointer-events-auto z-40 max-w-md w-full bg-black/40 backdrop-blur-md border border-white/10 p-6 rounded-3xl">
        <button 
          onClick={() => onViewModeChange('gallery')}
          className="mb-4 px-4 py-2 rounded-full border border-white/20 text-xs font-mono text-white/70 uppercase hover:bg-white/10 transition-colors flex items-center gap-2"
        >
          <span>← BACK TO GALLERY</span>
        </button>
        {currentFlower && (
          <div className="space-y-2">
            <h2 className="text-2xl font-light text-white uppercase tracking-widest flex items-end gap-2">
              <span>{currentFlower.loveTypeCn}</span>
              <span className="text-sm opacity-50 pb-1">{currentFlower.loveType}</span>
            </h2>
            <div className="text-sm text-white/70 leading-relaxed italic">
              <p>{currentFlower.summaryCn}</p>
              <p className="text-xs opacity-60 mt-1">{currentFlower.summary}</p>
            </div>
          </div>
        )}
      </div>
    )}

    {/* Modals */}
      <AnimatePresence>
        {showInfo && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-8 pointer-events-auto"
          >
            <div className="max-w-2xl w-full space-y-8">
              <div className="flex justify-between items-center">
                <h3 className="text-3xl font-light text-white uppercase tracking-tighter flex flex-col">
                  <span>关于剧场</span>
                  <span className="text-sm opacity-50">About the Theater</span>
                </h3>
                <button onClick={() => setShowInfo(false)} className="text-white/50 hover:text-white">
                  <X size={32} />
                </button>
              </div>
              <div className="space-y-6 text-white/70 leading-relaxed">
                <div className="flex flex-col gap-2">
                  <p>受张爱玲文学世界的启发，本互动剧场通过花卉的隐喻探索爱情的多面性。</p>
                  <p className="text-sm opacity-60 italic">
                    Inspired by the literary world of Zhang Ailing, this interactive theater explores the multifaceted nature of love through the metaphor of flowers.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <h4 className="text-white font-bold uppercase text-xs tracking-widest flex flex-col">
                      <span>交互</span>
                      <span className="text-[10px] opacity-50">Interaction</span>
                    </h4>
                    <div className="flex flex-col gap-1">
                      <p className="text-sm">在摄像头前使用您的手。张开和握紧手掌以控制粒子群的规模和扩散。</p>
                      <p className="text-xs opacity-60">Use your hand in front of the camera. Open and close your palm to control the scale and diffusion of the particle swarm.</p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-white font-bold uppercase text-xs tracking-widest flex flex-col">
                      <span>隐喻</span>
                      <span className="text-[10px] opacity-50">Metaphor</span>
                    </h4>
                    <div className="flex flex-col gap-1">
                      <p className="text-sm">每朵花都代表了张爱玲作品中记录的特定情感状态，从《金锁记》的“枷锁”到《倾城之恋》的“博弈”。</p>
                      <p className="text-xs opacity-60">Each flower represents a specific emotional state documented in Zhang's works, from the "Chains" of the Golden Lock to the "Game" of Hong Kong's fallen city.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {viewMode === 'quiz' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-8 pointer-events-auto"
          >
            <div className="max-w-md w-full bg-white/5 border border-white/10 p-12 rounded-3xl space-y-8 text-center relative overflow-hidden">
              <button 
                onClick={resetQuiz} 
                className="absolute top-6 right-6 text-white/30 hover:text-white transition-colors"
              >
                <X size={24} />
              </button>

              {quizStep === 'start' && (
                <div className="space-y-8">
                  <h3 className="text-xl font-light text-white/50 uppercase tracking-widest flex flex-col items-center">
                    <span>爱情测试</span>
                    <span className="text-xs">Love Perspective Test</span>
                  </h3>
                  <div className="space-y-4">
                    <p className="text-3xl font-light text-white leading-tight">探索你的张爱玲式爱情观</p>
                    <p className="text-lg font-light text-white/60 italic">Discover your Eileen Chang-style love perspective</p>
                  </div>
                  <button 
                    onClick={() => setQuizStep(1)}
                    className="w-full py-4 rounded-full bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/80 transition-all"
                  >
                    开始测试 Start Test
                  </button>
                </div>
              )}

              {(quizStep === 1 || quizStep === 2 || quizStep === 3) && (
                <div className="space-y-8">
                  <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                    Question {quizStep} / 3
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-light text-white">{QUIZ_QUESTIONS[quizStep - 1].q}</p>
                    <p className="text-sm font-light text-white/60 italic">{QUIZ_QUESTIONS[quizStep - 1].qEn}</p>
                  </div>
                  <div className="grid gap-4">
                    <button 
                      onClick={() => handleAnswer('A')}
                      className="p-6 rounded-2xl border border-white/10 bg-white/5 text-left hover:bg-white/10 transition-all group"
                    >
                      <span className="text-xs text-white/30 block mb-1 group-hover:text-white/50">A.</span>
                      <p className="text-white text-sm">{QUIZ_QUESTIONS[quizStep - 1].a}</p>
                      <p className="text-white/40 text-[10px] mt-1">{QUIZ_QUESTIONS[quizStep - 1].aEn}</p>
                    </button>
                    <button 
                      onClick={() => handleAnswer('B')}
                      className="p-6 rounded-2xl border border-white/10 bg-white/5 text-left hover:bg-white/10 transition-all group"
                    >
                      <span className="text-xs text-white/30 block mb-1 group-hover:text-white/50">B.</span>
                      <p className="text-white text-sm">{QUIZ_QUESTIONS[quizStep - 1].b}</p>
                      <p className="text-white/40 text-[10px] mt-1">{QUIZ_QUESTIONS[quizStep - 1].bEn}</p>
                    </button>
                  </div>
                </div>
              )}

              {quizStep === 'result' && (
                <div className="space-y-8">
                  <h3 className="text-xl font-light text-white/50 uppercase tracking-widest flex flex-col items-center">
                    <span>测试结果</span>
                    <span className="text-xs">Your Result</span>
                  </h3>
                  <div className="space-y-4">
                    <div className="w-20 h-20 rounded-full mx-auto border-2 border-white/20 flex items-center justify-center">
                      <Flower size={32} style={{ color: getQuizResult().color }} />
                    </div>
                    <div className="space-y-1">
                      <p className="text-3xl font-light text-white">{getQuizResult().loveTypeCn}</p>
                      <p className="text-lg font-light text-white/60 italic">{getQuizResult().loveType}</p>
                    </div>
                    <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                      <p className="text-xs text-white/70 leading-relaxed">{getQuizResult().summaryCn}</p>
                      <p className="text-[10px] text-white/40 mt-2 italic">{getQuizResult().summary}</p>
                    </div>
                  </div>
                  <button 
                    onClick={closeQuizAndView}
                    className="w-full py-4 rounded-full bg-white text-black text-xs font-bold uppercase tracking-widest hover:bg-white/80 transition-all"
                  >
                    查看专属花卉特效 View Flower Effect
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});

export default UIOverlay;
