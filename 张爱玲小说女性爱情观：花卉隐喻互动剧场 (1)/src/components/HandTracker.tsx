import React, { useEffect, useRef } from 'react';
import { Hands, Results } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

interface HandTrackerProps {
  onGesture: (scale: number, position: { x: number; y: number } | null) => void;
  isActive: boolean;
}

const HandTracker: React.FC<HandTrackerProps> = React.memo(({ onGesture, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [retryCount, setRetryCount] = React.useState(0);
  
  // Smoothing refs
  const lastPosRef = useRef<{ x: number; y: number } | null>(null);
  const lastOpenRef = useRef<number>(0);
  const lastSentOpenRef = useRef<number>(0);
  const lastSentPosRef = useRef<{ x: number; y: number } | null>(null);
  const frameCountRef = useRef(0);
  const smoothingFactor = 0.65; // Increased from 0.45 for more responsiveness

  useEffect(() => {
    if (!isActive) return;

    let isMounted = true;
    const hands = new Hands({
      locateFile: (file) => {
        return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
      },
    });

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.4,
      minTrackingConfidence: 0.4,
    });

    hands.onResults((results: Results) => {
      if (!isMounted) return;
      frameCountRef.current++;

      // Draw debug landmarks if canvas is available
      if (canvasRef.current && videoRef.current) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            ctx.fillStyle = '#00ff00';
            ctx.strokeStyle = '#00ff00';
            ctx.lineWidth = 2;
            
            // Draw points
            for (const landmark of landmarks) {
              ctx.beginPath();
              ctx.arc(landmark.x * canvas.width, landmark.y * canvas.height, 2, 0, 2 * Math.PI);
              ctx.fill();
            }
          }
          ctx.restore();
        }
      }

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        // Use relative distance to handle variable hand sizes / distances from camera
        const wrist = landmarks[0];
        const middleMcp = landmarks[9];
        const palmSize = Math.max(0.01, Math.sqrt(
          Math.pow(wrist.x - middleMcp.x, 2) +
          Math.pow(wrist.y - middleMcp.y, 2) +
          Math.pow(wrist.z - middleMcp.z, 2)
        ));

        // Simple gesture: distance between thumb tip (4) and index tip (8)
        const thumbTip = landmarks[4];
        const indexTip = landmarks[8];
        const pinchDistance = Math.sqrt(
          Math.pow(thumbTip.x - indexTip.x, 2) +
          Math.pow(thumbTip.y - indexTip.y, 2) +
          Math.pow(thumbTip.z - indexTip.z, 2)
        );

        // Normalize distance
        const ratio = pinchDistance / palmSize;
        // Map ratio 0.1 -> 0 (pinch), 0.8 -> 1.0 (open)
        let rawOpenFactor = Math.min(Math.max((ratio - 0.1) / 0.7, 0), 1);
        
        // Apply a small deadzone to prevent flickering at extremes
        if (rawOpenFactor < 0.05) rawOpenFactor = 0;
        if (rawOpenFactor > 0.95) rawOpenFactor = 1;
        
        // Apply EMA smoothing to open factor
        // Less smoothing for open factor to respond quickly
        const smoothedOpen = lastOpenRef.current * 0.5 + rawOpenFactor * 0.5;
        lastOpenRef.current = smoothedOpen;

        // Apply EMA smoothing to position
        // More smoothing for position to avoid jitter
        let smoothedPos = { x: indexTip.x, y: indexTip.y };
        if (lastPosRef.current) {
          const moveDist = Math.sqrt(Math.pow(indexTip.x - lastPosRef.current.x, 2) + Math.pow(indexTip.y - lastPosRef.current.y, 2));
          // Adaptive smoothing: if moving fast, respond faster. If slow, smooth more.
          const adaptiveSmooth = Math.min(Math.max(moveDist * 10, 0.2), 0.8);
          smoothedPos = {
            x: lastPosRef.current.x * (1 - adaptiveSmooth) + indexTip.x * adaptiveSmooth,
            y: lastPosRef.current.y * (1 - adaptiveSmooth) + indexTip.y * adaptiveSmooth
          };
        }
        lastPosRef.current = smoothedPos;
        
        // Use smoothed values for the callback
        if (frameCountRef.current % 30 === 0) {
          console.log("HandTracker Update:", { open: smoothedOpen.toFixed(2), x: smoothedPos.x.toFixed(2), y: smoothedPos.y.toFixed(2) });
        }
        // Throttle state updates to reduce React re-renders
        const posChanged = !lastSentPosRef.current || 
          Math.abs(smoothedPos.x - lastSentPosRef.current.x) * window.innerWidth > 1 || 
          Math.abs(smoothedPos.y - lastSentPosRef.current.y) * window.innerHeight > 1;
        const openChanged = Math.abs(smoothedOpen - lastSentOpenRef.current) > 0.01;

        if (posChanged || openChanged || frameCountRef.current % 3 === 0) {
          onGesture(smoothedOpen, smoothedPos);
          lastSentPosRef.current = smoothedPos;
          lastSentOpenRef.current = smoothedOpen;
        }
      } else {
        if (lastPosRef.current !== null && frameCountRef.current % 30 === 0) {
          console.log("HandTracker: No hand detected");
        }
        lastPosRef.current = null;
        lastOpenRef.current = 0;
        onGesture(0, null);
      }
    });

    if (videoRef.current) {
      const camera = new Camera(videoRef.current, {
        onFrame: async () => {
          if (videoRef.current && isMounted) {
            try {
              await hands.send({ image: videoRef.current });
            } catch (e) {
              console.warn("MediaPipe hands.send failed:", e);
            }
          }
        },
        width: 320,
        height: 240,
      });

      // Small delay to ensure browser is ready after component mount
      const startTimeout = setTimeout(() => {
        if (!isMounted) return;
        camera.start().catch(err => {
          console.warn("Camera start failed:", err);
          if (isMounted) {
            const errorMsg = err.message || '';
            const errorName = err.name || '';
            
            if (errorName === 'NotAllowedError' || errorMsg.includes('Permission') || errorMsg.includes('denied')) {
              setError('PERMISSION_DENIED');
            } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
              setError('NOT_FOUND');
            } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
              setError('IN_USE');
            } else {
              setError('GENERIC_ERROR');
            }
          }
        });
      }, 500);

      return () => {
        isMounted = false;
        clearTimeout(startTimeout);
        camera.stop();
        hands.close();
      };
    }
  }, [isActive, onGesture, retryCount]);

  const handleRetry = () => {
    setError(null);
    setRetryCount(prev => prev + 1);
  };

  const renderError = () => {
    if (!error) return null;

    const errorConfigs: Record<string, { title: string, titleEn: string, desc: string, descEn: string }> = {
      'PERMISSION_DENIED': {
        title: '摄像头权限未开启',
        titleEn: 'CAMERA PERMISSION REQUIRED',
        desc: '请点击浏览器地址栏左侧的“锁头”或“设置”图标，将“摄像头”权限设为“允许”，然后刷新页面。',
        descEn: 'Click the "Lock" or "Settings" icon in your browser address bar, set Camera to "Allow", and refresh the page.'
      },
      'NOT_FOUND': {
        title: '找不到摄像头设备',
        titleEn: 'NO CAMERA DEVICE FOUND',
        desc: '系统未检测到可用的摄像头。请确认设备已连接并开启，或尝试重新插拔 USB 接口。',
        descEn: 'No camera detected. Please ensure your device is plugged in and powered on, or try a different USB port.'
      },
      'IN_USE': {
        title: '摄像头正被占用',
        titleEn: 'CAMERA ALREADY IN USE',
        desc: '其他程序（如 Zoom, Teams 或其他网页）正在使用摄像头。请关闭它们后重试。',
        descEn: 'Another application (like Zoom, Teams, or another tab) is using the camera. Please close it and try again.'
      },
      'GENERIC_ERROR': {
        title: '摄像头启动异常',
        titleEn: 'CAMERA STARTUP ERROR',
        desc: '无法启动视频流。请尝试刷新页面，或检查系统隐私设置中是否允许浏览器访问摄像头。',
        descEn: 'Could not start video stream. Try refreshing the page or checking your system privacy settings.'
      }
    };

    const config = errorConfigs[error] || errorConfigs['GENERIC_ERROR'];

    return (
      <div className="absolute inset-0 bg-black/95 flex flex-col items-center justify-center p-4 text-center backdrop-blur-md z-50">
        <div className="w-10 h-10 rounded-full border-2 border-red-500/50 flex items-center justify-center mb-4 animate-pulse">
          <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
        </div>
        
        <p className="text-[11px] text-red-400 font-bold uppercase tracking-widest mb-1">
          {config.title}
        </p>
        <p className="text-[8px] text-white/40 uppercase mb-4 tracking-tighter">
          {config.titleEn}
        </p>
        
        <div className="space-y-3 max-w-[160px] mb-6">
          <p className="text-[10px] text-white/70 leading-relaxed">
            {config.desc}
          </p>
          <p className="text-[8px] text-white/30 italic leading-tight">
            {config.descEn}
          </p>
        </div>

        <button 
          onClick={() => window.location.reload()}
          className="px-6 py-2 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-[10px] text-white uppercase tracking-widest transition-all active:scale-95"
        >
          刷新页面 / Refresh
        </button>
      </div>
    );
  };

  return (
    <div className="fixed bottom-4 right-4 w-48 h-36 border-2 border-white/20 rounded-lg overflow-hidden z-[100] bg-black/50 shadow-2xl">
      <video
        ref={videoRef}
        className="w-full h-full object-cover scale-x-[-1]"
        playsInline
      />
      <canvas 
        ref={canvasRef} 
        className="absolute inset-0 w-full h-full object-cover scale-x-[-1] pointer-events-none"
        width={320}
        height={240}
      />
      
      {error ? renderError() : (
        <div className="absolute top-2 left-2 text-[10px] text-white/70 font-mono uppercase tracking-widest flex flex-col">
          <span>手势追踪 {isActive ? '激活' : '暂停'}</span>
          <span className="text-[8px] opacity-60">Hand Tracking {isActive ? 'Active' : 'Paused'}</span>
        </div>
      )}
    </div>
  );
});

export default HandTracker;
