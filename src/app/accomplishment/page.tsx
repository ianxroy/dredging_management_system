
'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getAccomplishmentItems } from '@/app/actions';
import type { CarouselItem } from '@/lib/types';
import { X, Camera } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

interface Position {
  top: number;
  left: number;
  width: number;
  height: number;
  zIndex: number;
}

const generateNonCollidingPositions = (count: number): Position[] => {
    const positions: Position[] = [];
    const maxAttempts = 500; // Increased attempts for a more robust search
    
    const baseMinSize = 15; // vmin
    const baseMaxSize = 25; // vmin
    const sizeAdjustmentFactor = count < 10 ? (10 - count) * 2 : 0;
    let minSize = baseMinSize + sizeAdjustmentFactor;
    let maxSize = baseMaxSize + sizeAdjustmentFactor;

    const doesCollide = (newPos: Position, existingPositions: Position[]): boolean => {
        for (const existingPos of existingPositions) {
            // AABB collision detection with a small buffer to prevent touching edges
            const buffer = 1; // 1% buffer
            if (
                newPos.left < existingPos.left + existingPos.width + buffer &&
                newPos.left + newPos.width + buffer > existingPos.left &&
                newPos.top < existingPos.top + existingPos.height + buffer &&
                newPos.top + newPos.height + buffer > existingPos.top
            ) {
                return true;
            }
        }
        return false;
    };

    const safeBottomMargin = 10;
    const maxAllowedTop = 100 - maxSize - safeBottomMargin;
    const maxAllowedLeft = 100 - maxSize;

    const centralArea = { top: [40, Math.min(60, maxAllowedTop)], left: [30, Math.min(70, maxAllowedLeft)] };
    const wideArea = { top: [35, Math.min(85, maxAllowedTop)], left: [5, Math.min(95, maxAllowedLeft)] };

    for (let i = 0; i < count; i++) {
        let newPos: Position | null = null;
        let attempt = 0;
        let currentSize = Math.random() * (maxSize - minSize) + minSize;

        const isCentral = i < Math.ceil(count / 3);
        const area = isCentral ? centralArea : wideArea;

        while (attempt < maxAttempts) {
            const potentialPos: Position = {
                top: Math.random() * (area.top[1] - area.top[0]) + area.top[0], 
                left: Math.random() * (area.left[1] - area.left[0]) + area.left[0], 
                width: currentSize,
                height: currentSize,
                zIndex: Math.floor(Math.random() * 10),
            };

            if (!doesCollide(potentialPos, positions)) {
                newPos = potentialPos;
                break; // Found a valid position
            }

            // After a certain number of failed attempts, try reducing the size
            if (attempt > 100 && currentSize > minSize) {
                currentSize *= 0.98; // Reduce size by 2%
            }
            
            attempt++;
        }
        
        // Only push the position if a non-colliding one was found
        if (newPos) {
            positions.push(newPos);
        } else {
             console.warn(`Could not place item ${i}. It will be hidden.`);
             // To keep array lengths consistent for mapping, push a "hidden" position
             positions.push({ top: -100, left: -100, width: 0, height: 0, zIndex: -1 });
        }
    }
    return positions;
};


export default function AccomplishmentPage() {
  const [items, setItems] = useState<CarouselItem[]>([]);
  const [positions, setPositions] = useState<Position[]>([]);
  const [selectedItem, setSelectedItem] = useState<CarouselItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [skeletonPositions, setSkeletonPositions] = useState<Position[]>([]);

  useEffect(() => {
    // Generate skeleton positions only once on the client
    // We can pass a placeholder count here as the actual count is fetched later
    setSkeletonPositions(generateNonCollidingPositions(8)); 
  }, []);

  useEffect(() => {
    const fetchItems = async () => {
      setLoading(true);
      const fetchedItems = await getAccomplishmentItems();
      setItems(fetchedItems);
      if (fetchedItems.length > 0) {
        // Pass the actual count to generateNonCollidingPositions
        setPositions(generateNonCollidingPositions(fetchedItems.length));
      }
      setLoading(false);
    };
    fetchItems();
  }, []);

  const handleSelect = (item: CarouselItem) => {
    setSelectedItem(item);
  };

  const handleDeselect = () => {
    setSelectedItem(null);
  };
  
  const floatingVariants = {
    initial: { y: 0, scale: 1, filter: 'blur(0px)' },
    animate: {
      y: [0, -10, 0, 10, 0],
      x: [0, 5, 0, -5, 0], // Added horizontal motion
      transition: {
        duration: Math.random() * 5 + 8, // Slower, more varied
        repeat: Infinity,
        ease: 'easeInOut',
      },
    },
    hover: {
      scale: 1.15,
      zIndex: 20,
      filter: 'blur(0px) brightness(1.1)',
      transition: { duration: 0.3 },
    },
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-900">
      <Header />
      <main className="flex-1 flex flex-col relative overflow-hidden pb-16">
        <div className="absolute inset-x-0 top-0 container px-4 md:px-6 py-12 text-center z-20 pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline text-white">
              Accomplishments Gallery
            </h1>
            <p className="max-w-[700px] mx-auto text-white/70 md:text-xl mt-4">
              Hover to zoom, click to learn more. An interactive showcase of our recent achievements.
            </p>
          </motion.div>
        </div>
        
        <div className="flex-1 relative w-full h-full px-4 pb-8">
            <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-primary/40 to-gray-900 opacity-60" />
            <div className="absolute inset-0 bg-gradient-radial from-transparent to-black/70" />
            
            {loading ? (
                <>
                    {skeletonPositions.map((pos, i) => (
                        <Skeleton 
                            key={i} 
                            style={{ top: `${pos.top}%`, left: `${pos.left}%`, width: `${pos.width}vmin`, height: `${pos.height}vmin`, position: 'absolute' }} 
                            className="rounded-lg bg-white/10" 
                        />
                    ))}
                </>
            ) : (
                items.map((item, index) => {
                  const position = positions[index];
                  // If an item couldn't be placed, it will have a negative position and shouldn't be rendered.
                  if (!position || position.top < 0) return null;

                  return (
                    <motion.div
                      key={item.id || index}
                      layoutId={item.id || `item-${index}`}
                      initial="initial"
                      animate="animate"
                      whileHover="hover"
                      variants={floatingVariants}
                      style={{
                        top: `${position.top}%`,
                        left: `${position.left}%`,
                        width: `${position.width}vmin`,
                        height: `${position.height}vmin`,
                        position: 'absolute',
                        cursor: 'pointer',
                      }}
                      className="rounded-lg shadow-2xl overflow-hidden group"
                      onClick={() => handleSelect(item)}
                    >
                      {item.mediaType === 'video' ? (
                        <video src={item.src} className="w-full h-full object-cover" muted autoPlay loop playsInline />
                      ) : (
                        <img src={item.src} alt={item.alt} className="w-full h-full object-cover" />
                      )}
                      <div className="absolute inset-x-0 bottom-0 p-2 bg-black/40 backdrop-blur-sm transition-opacity opacity-0 group-hover:opacity-100">
                          <h3 className="text-white text-xs font-bold truncate">{item.title}</h3>
                      </div>
                    </motion.div>
                  )
                })
            )}
        </div>

        <AnimatePresence>
          {selectedItem && (
            <motion.div
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-30 flex items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="w-full h-full" onClick={handleDeselect} />
              <motion.div
                layoutId={selectedItem.id || `item-${items.findIndex(i => i.id === selectedItem.id)}`}
                className="absolute w-[80vw] h-[70vh] max-w-4xl max-h-[70vh] rounded-lg shadow-2xl overflow-hidden z-40"
              >
                {selectedItem.mediaType === 'video' ? (
                   <video src={selectedItem.src} className="w-full h-full object-contain" controls autoPlay loop />
                ) : (
                   <img src={selectedItem.src} alt={selectedItem.alt} className="w-full h-full object-contain" />
                )}
              </motion.div>
               <motion.div 
                 className="absolute bottom-8 text-center text-white p-4 z-40"
                 initial={{y: 20, opacity: 0}}
                 animate={{y: 0, opacity: 1, transition: {delay: 0.3}}}
               >
                 <h2 className="text-3xl font-bold font-headline">{selectedItem.title}</h2>
                 <p className="max-w-2xl">{selectedItem.description}</p>
                 {selectedItem.mediaBy && (
                    <p className="text-sm text-white/70 mt-2 flex items-center justify-center gap-2">
                        <Camera className="h-4 w-4" /> Media by {selectedItem.mediaBy}
                    </p>
                 )}
              </motion.div>
              <motion.button
                onClick={handleDeselect}
                className="absolute top-4 right-4 text-white/70 hover:text-white z-50"
                initial={{scale:0, opacity: 0}}
                animate={{scale:1, opacity: 1, transition: {delay: 0.3}}}
              >
                <X className="h-8 w-8" />
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
      <Footer />
    </div>
  );
}
