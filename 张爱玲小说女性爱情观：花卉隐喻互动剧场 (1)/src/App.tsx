import React, { useState, useCallback, useEffect } from 'react';
import ParticleSystem, { ParticleConfig } from './components/ParticleSystem';
import HandTracker from './components/HandTracker';
import UIOverlay, { FLOWERS, FlowerData } from './components/UIOverlay';

export default React.memo(function App() {
  const [currentFlower, setCurrentFlower] = useState<FlowerData | null>(null); // Initial state is null
  const [gestureScale, setGestureScale] = useState(0);
  const [handPos, setHandPos] = useState<{ x: number; y: number } | null>(null);
  const [isTrackerActive, setIsTrackerActive] = useState(true);
  const [hasStarted, setHasStarted] = useState(true);
  const [isStarting, setIsStarting] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const [useMouseFallback, setUseMouseFallback] = useState(false);
  const [viewMode, setViewMode] = useState<'splash' | 'quiz' | 'gallery' | 'particle'>('splash');

  useEffect(() => {
    if (viewMode !== 'splash' && useMouseFallback) {
      const handleMouseMove = (e: MouseEvent) => {
        const x = 1 - (e.clientX / window.innerWidth); // reversed to match camera mirroring
        const y = e.clientY / window.innerHeight;
        setHandPos({ x, y });
      };

      const handleMouseDown = () => {
        setGestureScale(0.1); // Pinch!
      };

      const handleMouseUp = () => {
        setGestureScale(1.0); // Release pinch
      };

      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mousedown', handleMouseDown);
      window.addEventListener('mouseup', handleMouseUp);
      
      // Initialize with center
      setHandPos({ x: 0.5, y: 0.5 });
      setGestureScale(1.0);

      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mousedown', handleMouseDown);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [viewMode, useMouseFallback]);

  const startTheater = async () => {
    if (!window.isSecureContext) {
      setStartError('NOT_SECURE');
      setUseMouseFallback(true);
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStartError('NOT_SUPPORTED');
      setUseMouseFallback(true);
      return;
    }

    setIsStarting(true);
    setStartError(null);
    setUseMouseFallback(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: { ideal: 320 }, height: { ideal: 240 } } 
      });
      stream.getTracks().forEach(track => track.stop());
      setHasStarted(true);
      setViewMode('quiz');
    } catch (err: any) {
      console.warn("Initial camera request failed:", err);
      const errorName = err.name || '';
      const errorMsg = err.message || '';
      
      if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError' || errorMsg.toLowerCase().includes('permission') || errorMsg.toLowerCase().includes('denied')) {
        setStartError('PERMISSION_DENIED');
        setUseMouseFallback(true);
      } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
        setStartError('NOT_FOUND');
        setUseMouseFallback(true);
      } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
        setStartError('IN_USE');
        setUseMouseFallback(true);
      } else {
        setStartError('GENERIC_ERROR');
        setUseMouseFallback(true);
      }
    } finally {
      setIsStarting(false);
    }
  };

  const handleGesture = useCallback((scale: number, pos: { x: number; y: number } | null) => {
    const safeScale = isNaN(scale) ? 0 : scale;
    const safePos = (pos && !isNaN(pos.x) && !isNaN(pos.y)) ? pos : null;
    
    setGestureScale(safeScale);
    setHandPos(safePos);
    
    // Debug logging for hand position
    if (safePos && Math.random() < 0.01) {
      console.log("App HandPos Update:", safePos);
    }
  }, []);

  const handleSelectFlower = useCallback((flower: FlowerData) => {
    console.log("Flower selected:", flower.nameCn);
    setCurrentFlower(flower);
  }, []);

  const handleColorChange = useCallback((color: string) => {
    if (currentFlower) {
      setCurrentFlower(prev => prev ? ({ ...prev, color }) : null);
    }
  }, [currentFlower]);

  const isPinching = gestureScale < 0.5;

  const particleConfig: ParticleConfig = React.useMemo(() => ({
    color: currentFlower?.color || '#ffffff',
    count: 5000,
    motionType: currentFlower ? currentFlower.motion : 'none',
    gestureScale: gestureScale,
    handPos: handPos,
    modelUrl: currentFlower?.modelUrl,
  }), [currentFlower, gestureScale, handPos]);

  return (
    <div className="relative w-full h-screen bg-[#050505] overflow-hidden">
      {/* Welcome Screen */}
      {viewMode === 'splash' && (
        <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 backdrop-blur-xl p-8 text-center">
          <div className="max-w-md space-y-8 animate-in fade-in zoom-in duration-1000">
            <div className="space-y-4">
              <h1 className="text-2xl md:text-3xl font-serif text-white tracking-[0.2em] leading-tight">
                张爱玲小说女性爱情观<br/>
                <span className="text-white/40 text-lg md:text-xl">花卉隐喻互动剧场</span>
              </h1>
              <div className="h-px w-24 bg-gradient-to-r from-transparent via-white/30 to-transparent mx-auto" />
              <p className="text-[10px] md:text-xs text-white/50 font-mono uppercase tracking-[0.3em]">
                Eileen Chang's Floral Metaphors: Interactive Theater
              </p>
            </div>

            <div className="space-y-4 py-8">
              <p className="text-xs md:text-sm text-white/70 leading-relaxed font-light">
                本剧场通过手势追踪探索女性爱情观。<br/>
                请确保在光线充足的环境下使用摄像头。
              </p>
              <p className="text-[10px] text-white/30 italic leading-relaxed">
                Explore female perspectives on love through hand gestures.<br/>
                Please ensure camera access in a well-lit environment.
              </p>
            </div>

            {startError && (
              <div className="p-6 bg-red-500/10 border border-red-500/30 rounded-2xl animate-in fade-in slide-in-from-top-4 duration-500 shadow-2xl shadow-red-500/5">
                <div className="flex items-center justify-center mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse" />
                  </div>
                </div>
                
                <h3 className="text-xs text-red-400 uppercase tracking-[0.3em] font-bold mb-3">
                  {startError === 'PERMISSION_DENIED' ? '摄像头权限被拒绝' : 
                   startError === 'NOT_FOUND' ? '未检测到摄像头' : 
                   startError === 'IN_USE' ? '摄像头正被占用' :
                   startError === 'NOT_SECURE' ? '环境不安全' :
                   startError === 'NOT_SUPPORTED' ? '浏览器不支持' : '启动剧场失败'}
                </h3>

                <div className="space-y-4 text-left max-w-[320px] mx-auto">
                  <div className="text-[10px] text-white/80 leading-relaxed space-y-3">
                    {startError === 'PERMISSION_DENIED' ? (
                      <>
                        <div className="p-3 bg-white/5 rounded-lg border border-white/10 space-y-2">
                          <p className="font-bold text-white">如何开启权限：</p>
                          <p>1. 点击浏览器地址栏左侧的 <span className="px-1.5 py-0.5 bg-white/20 rounded border border-white/30 text-white">🔒 锁头</span> 图标。</p>
                          <p>2. 将 <strong>摄像头 (Camera)</strong> 权限设为 <span className="text-green-400 font-bold">允许 (Allow)</span>。</p>
                          <p>3. 修改后点击下方“刷新页面”按钮。</p>
                        </div>
                        <p className="opacity-60">如果上述操作无效，请尝试点击右上角按钮在<strong>新标签页</strong>中打开应用。</p>
                      </>
                    ) : startError === 'NOT_SECURE' ? (
                      <p>摄像头访问需要 HTTPS 安全连接。请确保您正在通过安全链接访问此页面。</p>
                    ) : (
                      <p>请检查摄像头连接是否稳固，或尝试在系统隐私设置中开启浏览器的摄像头访问权限。</p>
                    )}
                  </div>
                  
                  <div className="text-[9px] text-white/40 italic leading-tight border-t border-white/5 pt-3">
                    {startError === 'PERMISSION_DENIED' ? 
                      'Camera access blocked. Click the "Lock" icon in your address bar, set Camera to "Allow", and retry. If it persists, try opening the app in a new tab.' : 
                      'Please check your connection or system privacy settings.'}
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-2 justify-center items-center">
                  <button 
                    onClick={() => {
                      setHasStarted(true);
                       setViewMode('quiz');
                    }}
                    className="px-6 py-3 rounded-full bg-white text-[10px] sm:text-xs text-black font-bold uppercase hover:bg-white/90 transition-colors"
                  >
                    使用鼠标继续 / Continue with Mouse
                  </button>
                  <button 
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 mt-2 rounded-full border border-white/10 text-[9px] text-white/50 uppercase tracking-widest hover:bg-white/5 transition-colors"
                  >
                    刷新重试 / Refresh & Retry
                  </button>
                </div>
              </div>
            )}

            <button 
              onClick={startTheater}
              disabled={isStarting}
              className={`group relative px-12 py-4 overflow-hidden rounded-full border border-white/20 transition-all hover:border-white/40 active:scale-95 ${isStarting ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className={`absolute inset-0 bg-white/5 ${isStarting ? 'translate-y-0' : 'translate-y-full group-hover:translate-y-0'} transition-transform duration-500`} />
              <span className="relative text-xs md:text-sm text-white tracking-[0.5em] uppercase pl-[0.5em]">
                {isStarting ? '正在启动 / Starting...' : startError ? '重试 / Retry' : '开启剧场 / Enter Theater'}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Background Particle System */}
      {viewMode === 'particle' && <ParticleSystem config={particleConfig} />}

      {/* UI Overlay */}
      <UIOverlay 
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        currentFlower={currentFlower}
        onSelectFlower={handleSelectFlower}
        onColorChange={handleColorChange}
        gestureScale={gestureScale}
        handPos={handPos}
      />

      {/* Hand Tracker Feed */}
      {(viewMode !== 'splash') && !useMouseFallback && (
        <HandTracker 
          onGesture={handleGesture} 
          isActive={isTrackerActive} 
        />
      )}

      {/* Tracker Toggle */}
      {(viewMode !== 'splash') && !useMouseFallback && (
        <button 
          onClick={() => setIsTrackerActive(!isTrackerActive)}
          className="fixed bottom-4 left-4 z-[100] px-4 py-2 rounded-full bg-black/40 border border-white/10 text-[10px] font-mono text-white/50 uppercase tracking-widest hover:bg-white/10 transition-colors flex flex-col items-start"
        >
          <span>{isTrackerActive ? '禁用摄像头' : '启用摄像头'}</span>
          <span className="text-[8px] opacity-60">{isTrackerActive ? 'Disable Camera' : 'Enable Camera'}</span>
        </button>
      )}

      {/* Mouse Fallback Hint */}
      {(viewMode !== 'splash') && useMouseFallback && (
        <div className="fixed bottom-4 left-4 z-[100] px-4 py-2 rounded-full bg-black/40 border border-white/10 text-[10px] font-mono text-white/50 uppercase tracking-widest flex flex-col items-start">
          <span>鼠标模式激活</span>
          <span className="text-[8px] opacity-60">Mouse Event Tracker Active (Click to Pinch)</span>
        </div>
      )}

      {/* Ambient Vignette */}
      <div className="fixed inset-0 pointer-events-none z-[1] bg-radial-gradient from-transparent via-transparent to-black/60" />
    </div>
  );
});
