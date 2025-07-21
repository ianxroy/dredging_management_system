
'use client';

import { useState, useEffect } from 'react';

export const useMediaDimensions = (src: string) => {
    const [dimensions, setDimensions] = useState<{ width: number | null, height: number | null }>({ width: null, height: null });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!src) return;

        let isCancelled = false;
        setLoading(true);

        // Check if it's a video or image
        const isVideo = src.includes('.mp4') || src.includes('video');

        if (isVideo) {
            const video = document.createElement('video');
            video.src = src;
            video.onloadedmetadata = () => {
                if (!isCancelled) {
                    setDimensions({ width: video.videoWidth, height: video.videoHeight });
                    setLoading(false);
                }
            };
            video.onerror = () => {
                 if (!isCancelled) {
                    setDimensions({ width: 16, height: 9 }); // Default aspect ratio on error
                    setLoading(false);
                }
            }
        } else {
            const img = new Image();
            img.src = src;
            img.onload = () => {
                if (!isCancelled) {
                    setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
                    setLoading(false);
                }
            };
            img.onerror = () => {
                 if (!isCancelled) {
                    setDimensions({ width: 16, height: 9 }); // Default aspect ratio on error
                    setLoading(false);
                }
            }
        }
        
        return () => {
            isCancelled = true;
        };

    }, [src]);

    return { ...dimensions, loading };
};
