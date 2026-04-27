import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { FlowerData } from './UIOverlay';
import { Flower } from 'lucide-react';
import { cn } from '../lib/utils';

interface CircularGalleryProps {
  flowers: FlowerData[];
  currentFlower: FlowerData | null;
  onSelectFlower: (flower: FlowerData) => void;
  onConfirmSelection: () => void;
  handPos: { x: number; y: number } | null;
  gestureScale: number;
}

export const CircularGallery: React.FC<CircularGalleryProps> = ({
  flowers,
  currentFlower,
  onSelectFlower,
  onConfirmSelection,
  handPos,
  gestureScale
}) => {
  const [activeIndex, setActiveIndex] = useState(() => {
    if (!currentFlower) return 0;
    return flowers.findIndex(f => f.id === currentFlower.id);
  });
  
  useEffect(() => {
    if (currentFlower) {
      const idx = flowers.findIndex(f => f.id === currentFlower.id);
      if (idx !== -1) setActiveIndex(idx);
    }
  }, [currentFlower, flowers]);

  const [isPinching, setIsPinching] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const swipeStartRef = useRef<{ x: number, time: number } | null>(null);
  const lastSwipeTimeRef = useRef<number>(0);
  const pinchStartRef = useRef<number | null>(null);

  useEffect(() => {
    if (!handPos) {
      if (pinchStartRef.current !== null) {
        setIsPinching(false);
        pinchStartRef.current = null;
      }
      setDragOffset(0);
      return;
    }

    // Swipe Detection (Continuous Distance based)
    const now = Date.now();
    if (!swipeStartRef.current) {
      swipeStartRef.current = { x: handPos.x, time: now };
    } else {
      const dx = handPos.x - swipeStartRef.current.x;
      const dt = now - swipeStartRef.current.time;

      // Add continuous drag offset for visual feedback
      const maxDrag = 150;
      let calcOffset = dx * 1000;
      if (calcOffset > maxDrag) calcOffset = maxDrag;
      if (calcOffset < -maxDrag) calcOffset = -maxDrag;
      
      setDragOffset(calcOffset);
      
      // Threshold for triggering swipe (0.1 means 10% of screen width)
      if (Math.abs(dx) > 0.1) {
        // Cooldown of 600ms between swipes
        if (now - lastSwipeTimeRef.current > 600) {
          if (dx > 0) {
            // Swiped left
            setActiveIndex(prev => (prev + 1) % flowers.length);
          } else {
            // Swiped right
            setActiveIndex(prev => (prev - 1 + flowers.length) % flowers.length);
          }
          lastSwipeTimeRef.current = now;
        }
        
        // Update reference point
        swipeStartRef.current = { x: handPos.x, time: now };
        setDragOffset(0);
      } else if (dt > 1000) {
        // Reset anchor if hand is mostly still for 1 second
        swipeStartRef.current = { x: handPos.x, time: now };
        setDragOffset(0);
      }
    }

    // Require a tighter pinch (gestureScale < 0.25)
    const currentlyPinching = gestureScale < 0.25;
    
    if (currentlyPinching) {
      if (pinchStartRef.current === null) {
        // Just started pinching
        pinchStartRef.current = Date.now();
        setIsPinching(true);
        onSelectFlower(flowers[activeIndex]);
      }
    } else {
      if (pinchStartRef.current !== null) {
        const pinchDuration = Date.now() - pinchStartRef.current;
        setIsPinching(false);
        pinchStartRef.current = null;
        
        // Confirm only if held for slightly longer to avoid accidental jumps
        if (pinchDuration > 300) {
          onConfirmSelection();
        }
      }
    }

  }, [handPos, gestureScale, flowers, activeIndex, onSelectFlower, onConfirmSelection]);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center overflow-hidden">
      <div className="relative w-full h-[60vh] max-w-4xl flex items-center justify-center" style={{ perspective: '1000px' }}>
        <AnimatePresence initial={false}>
          {flowers.map((flower, index) => {
            const distance = Math.min(Math.abs(index - activeIndex), flowers.length - Math.abs(index - activeIndex));
            const isActive = index === activeIndex;
            const isNext = index === (activeIndex + 1) % flowers.length;
            const isPrev = index === (activeIndex - 1 + flowers.length) % flowers.length;
            
            let xOffset = 0;
            let zOffset = 0;
            let rotateY = 0;
            let scale = 0;
            let opacity = 0;
            let zIndex = 0;

            if (isActive) {
              xOffset = 0 + dragOffset;
              zOffset = 100;
              rotateY = 0 + (dragOffset * 0.05);
              scale = 1.1;
              opacity = 1;
              zIndex = 10;
            } else if (isNext) {
              xOffset = 250 + dragOffset;
              zOffset = -100;
              rotateY = -25 + (dragOffset * 0.05);
              scale = 0.8;
              opacity = 0.6;
              zIndex = 5;
            } else if (isPrev) {
              xOffset = -250 + dragOffset;
              zOffset = -100;
              rotateY = 25 + (dragOffset * 0.05);
              scale = 0.8;
              opacity = 0.6;
              zIndex = 5;
            } else {
              xOffset = (index > activeIndex ? 400 : -400) + dragOffset;
              zOffset = -300;
              rotateY = index > activeIndex ? -45 : 45;
              scale = 0.5;
              opacity = 0;
              zIndex = 1;
            }

            return (
              <motion.div
                key={flower.id}
                className="absolute w-64 h-96 rounded-2xl border flex flex-col group overflow-hidden"
                animate={{
                  x: xOffset,
                  z: zOffset,
                  rotateY: rotateY,
                  scale: scale,
                  opacity: opacity,
                  borderColor: isActive && isPinching ? flower.color : "rgba(255,255,255,0.2)",
                  boxShadow: isActive ? `0 0 50px ${flower.color}88` : `0 0 0px rgba(0,0,0,0)`,
                  zIndex: zIndex
                }}
                transition={{
                  type: 'spring',
                  stiffness: 150,
                  damping: 20,
                  mass: 0.8
                }}
                style={{
                  transformStyle: 'preserve-3d'
                }}
              >
                <div className="absolute inset-0 w-full h-full -z-10 bg-black/60">
                  <img 
                    src={`/${index + 1}.jpg`} 
                    alt={flower.nameCn} 
                    className="w-full h-full object-cover transition-transform duration-700"
                  />
                  <div className={cn(
                    "absolute inset-0 transition-opacity duration-500",
                    isActive ? "bg-gradient-to-t from-black/90 via-black/40 to-transparent" : "bg-black/60"
                  )} />
                </div>
                
                <div className="mt-auto p-6 text-left relative z-10 w-full">
                  <div className="flex items-center gap-3 mb-2">
                    <Flower 
                      size={24} 
                      className={cn(
                        "transition-colors duration-500",
                        isActive ? "text-white" : "text-white/50"
                      )}
                      style={isActive ? { color: flower.color } : {}}
                    />
                    <p className="text-sm font-bold uppercase tracking-wider text-white">{flower.nameCn}</p>
                  </div>
                  <p className="text-[10px] uppercase tracking-tighter text-white/70 mb-1">{flower.name}</p>
                  <p className="text-[10px] text-white/50">{flower.loveTypeCn} / {flower.loveType}</p>
                  
                  {isActive && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="mt-4 flex items-center justify-center transition-opacity"
                    >
                      <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-[9px] uppercase tracking-widest text-white border border-white/30">
                        {isPinching ? '松开发送确认 Release to Enter...' : '捏合确认选择 Pinch to Select'}
                      </span>
                    </motion.div>
                  )}
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      <div className="absolute bottom-12 left-1/2 -translate-x-1/2 text-white/50 flex flex-col items-center gap-2 pointer-events-none">
         <div className="flex gap-4">
           {flowers.map((_, idx) => (
             <div 
               key={idx} 
               className={cn(
                 "w-1.5 h-1.5 rounded-full transition-all duration-300", 
                 idx === activeIndex ? "bg-white scale-150" : "bg-white/20"
               )} 
             />
           ))}
         </div>
         <p className="text-[9px] uppercase tracking-widest font-mono">
           左右滑动切换卡图 / Swipe to Navigate
         </p>
      </div>
    </div>
  );
};
