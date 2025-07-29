

'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getAccomplishmentItems } from '@/app/actions';
import type { CarouselItem, Region } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { X, Camera } from 'lucide-react';
import { gsap } from 'gsap';
import { RegionSelector } from '@/components/region-selector';

const TRANSITION_SPEED = 0.3;

class FloatingImage {
    id: string;
    containerWidth: number;
    containerHeight: number;
    imageUrl: string;
    title: string;
    description: string;
    mediaBy?: string;
    gallery: Gallery;
    element: HTMLDivElement | null = null;
    width: number = 0;
    height: number = 0;
    activeWidth: number = 0;
    activeHeight: number = 0;
    aspectRatio: number = 16 / 9; // Default aspect ratio
    x: number = 0;
    y: number = 0;
    originalX: number = 0;
    originalY: number = 0;
    speedX: number = 0;
    speedY: number = 0;
    isActive: boolean = false;
    isLoaded: boolean = false;
    tween: gsap.core.Tween | null = null;

    constructor(containerWidth: number, containerHeight: number, item: CarouselItem, gallery: Gallery) {
        this.id = item.id || Math.random().toString();
        this.containerWidth = containerWidth;
        this.containerHeight = containerHeight;
        this.imageUrl = item.src;
        this.title = item.title;
        this.description = item.description;
        this.mediaBy = item.mediaBy;
        this.gallery = gallery;
        this.load();
    }
    
    load() {
        const img = new Image();
        img.src = this.imageUrl;
        img.onload = () => {
            if(img.naturalWidth > 0 && img.naturalHeight > 0) {
                this.aspectRatio = img.naturalWidth / img.naturalHeight;
            }
            this.isLoaded = true;
            this.gallery.checkIfAllLoaded();
        };
        img.onerror = () => {
            this.isLoaded = true;
            this.gallery.checkIfAllLoaded();
        }
    }

    createImageElement(): HTMLDivElement {
        const img = document.createElement('div');
        img.className = 'image';
        img.style.backgroundImage = `url('${this.imageUrl}')`;
        img.addEventListener('click', (e) => {
            e.stopPropagation();
            this.gallery.activateImage(this);
        });
        this.element = img;
        return img;
    }

    setInitialPosition() {
        this.x = Math.random() * (this.containerWidth - this.width);
        this.y = Math.random() * (this.containerHeight - this.height);
        this.originalX = this.x;
        this.originalY = this.y;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        gsap.set(this.element, { x: this.x, y: this.y });
    }

    setDimensions() {
        const dimensions = this.calculateDimensions();
        this.width = dimensions.width;
        this.height = dimensions.height;
        this.activeWidth = dimensions.activeWidth;
        this.activeHeight = dimensions.activeHeight;
        if (this.element) {
            gsap.set(this.element, { width: this.width, height: this.height });
        }
    }

    calculateDimensions() {
        let baseWidth, activeBaseWidth;
        if (this.containerWidth <= 480) {
            baseWidth = 100; activeBaseWidth = 250;
        } else if (this.containerWidth <= 768) {
            baseWidth = 140; activeBaseWidth = 350;
        } else {
            baseWidth = 200; activeBaseWidth = 500;
        }
        
        const width = baseWidth;
        const height = width / this.aspectRatio;
        const activeWidth = Math.min(activeBaseWidth, this.containerWidth * 0.9);
        const activeHeight = activeWidth / this.aspectRatio;

        return { width, height, activeWidth, activeHeight };
    }

    update() {
        if (!this.isActive) {
            this.x += this.speedX;
            this.y += this.speedY;
            this.handleBoundaries();
            this.originalX = this.x;
            this.originalY = this.y;
            gsap.set(this.element, { x: this.x, y: this.y });
        }
    }

    handleBoundaries() {
        if (this.x <= 0 || this.x >= this.containerWidth - this.width) {
            this.speedX *= -1;
            this.x = Math.max(0, Math.min(this.x, this.containerWidth - this.width));
        }
        if (this.y <= 0 || this.y >= this.containerHeight - this.height) {
            this.speedY *= -1;
            this.y = Math.max(0, Math.min(this.y, this.containerHeight - this.height));
        }
    }

    activate() {
        this.isActive = true;
        if(this.element) this.element.classList.add('active');
        const targetX = this.calculateTargetX();
        const targetY = this.calculateTargetY();
        this.tween = gsap.to(this.element, {
            x: targetX,
            y: targetY,
            width: this.activeWidth,
            height: this.activeHeight,
            duration: TRANSITION_SPEED,
            ease: 'power2.out'
        });
    }
    
    deactivate() {
        this.isActive = false;
        if(this.element) this.element.classList.remove('active');
        this.tween = gsap.to(this.element, {
            x: this.originalX,
            y: this.originalY,
            width: this.width,
            height: this.height,
            duration: TRANSITION_SPEED,
            ease: 'power2.out',
            onComplete: () => {
                this.x = this.originalX;
                this.y = this.originalY;
            }
        });
    }
    
    calculateTargetX() {
        return Math.max(0, Math.min(this.containerWidth / 2 - this.activeWidth / 2, this.containerWidth - this.activeWidth));
    }
    
    calculateTargetY() {
        return Math.max(0, Math.min(this.containerHeight / 2 - this.activeHeight / 2, this.containerHeight - this.activeHeight));
    }

    resize(containerWidth: number, containerHeight: number) {
        this.containerWidth = containerWidth;
        this.containerHeight = containerHeight;
        
        const oldWidth = this.width;
        this.setDimensions();

        if (!this.isActive) {
            this.x = (this.x / oldWidth) * this.width;
            this.y = (this.y / oldWidth) * this.height; // Assuming proportional height change
            this.x = Math.min(this.x, this.containerWidth - this.width);
            this.y = Math.min(this.y, this.containerHeight - this.height);
            this.originalX = this.x;
            this.originalY = this.y;
            gsap.set(this.element, { x: this.x, y: this.y, width: this.width, height: this.height });
        } else {
            const targetX = this.calculateTargetX();
            const targetY = this.calculateTargetY();
            gsap.to(this.element, {
                x: targetX,
                y: targetY,
                width: this.activeWidth,
                height: this.activeHeight,
                duration: TRANSITION_SPEED,
                ease: 'power2.out'
            });
        }
    }
}

class Gallery {
    container: HTMLElement;
    images: FloatingImage[] = [];
    activeImage: FloatingImage | null = null;
    animationFrameId: number = 0;
    onActivate: (image: FloatingImage | null) => void;

    constructor(container: HTMLElement, items: CarouselItem[], onActivate: (image: FloatingImage | null) => void) {
        this.container = container;
        this.onActivate = onActivate;
        this.images = items.map(item => new FloatingImage(container.offsetWidth, container.offsetHeight, item, this));
    }
    
    checkIfAllLoaded() {
        if (this.images.every(img => img.isLoaded)) {
            this.init();
        }
    }

    init() {
        // Clear previous gallery content
        while (this.container.firstChild) {
            this.container.removeChild(this.container.firstChild);
        }

        const containerWidth = this.container.offsetWidth;
        const containerHeight = this.container.offsetHeight;

        this.images.forEach(image => {
            image.setDimensions();
        });

        const positions = this.generateNonCollidingPositions(this.images, containerWidth, containerHeight);

        positions.forEach((pos, index) => {
            const image = this.images[index];
            const element = image.createImageElement();
            this.container.appendChild(element);
            
            image.x = pos.x;
            image.y = pos.y;
            image.originalX = pos.x;
            image.originalY = pos.y;
            image.speedX = (Math.random() - 0.5) * 0.5;
            image.speedY = (Math.random() - 0.5) * 0.5;
            gsap.set(element, { x: image.x, y: image.y, width: image.width, height: image.height });
        });

        this.addEventListeners();
        this.animate();
    }
    
    generateNonCollidingPositions(images: FloatingImage[], containerWidth: number, containerHeight: number) {
        const positions: { x: number, y: number, width: number, height: number }[] = [];
        const maxAttempts = 200;

        const doesCollide = (rect1: any, rect2: any) => {
            const buffer = 10; // 10px buffer
            return !(
                rect1.x + rect1.width + buffer < rect2.x ||
                rect1.x > rect2.x + rect2.width + buffer ||
                rect1.y + rect1.height + buffer < rect2.y ||
                rect1.y > rect2.y + rect2.height + buffer
            );
        };
        
        images.forEach((image) => {
            let placed = false;
            let attempts = 0;
            
            const width = image.width;
            const height = image.height;

            while (!placed && attempts < maxAttempts) {
                const newPos = {
                    x: Math.random() * (containerWidth - width),
                    y: Math.random() * (containerHeight - height),
                    width: width,
                    height: height
                };
                
                let collision = false;
                for (const pos of positions) {
                    if (doesCollide(newPos, pos)) {
                        collision = true;
                        break;
                    }
                }

                if (!collision) {
                    positions.push(newPos);
                    placed = true;
                }
                attempts++;
            }
             if (!placed) {
                console.warn("Could not place an image without collision. It will be placed at a random spot.");
                positions.push({
                    x: Math.random() * (containerWidth - width),
                    y: Math.random() * (containerHeight - height),
                    width: width,
                    height: height
                });
            }
        });
        
        return positions;
    }


    activateImage(image: FloatingImage) {
        if (this.activeImage && this.activeImage !== image) {
            this.activeImage.deactivate();
        }

        if (this.activeImage !== image) {
            image.activate();
            this.activeImage = image;
            this.onActivate(image);
        } else {
            this.activeImage.deactivate();
            this.activeImage = null;
            this.onActivate(null);
        }
    }

    addEventListeners() {
        window.addEventListener('resize', this.handleResize);
        this.container.addEventListener('click', this.handleDocumentClick);
    }

    removeEventListeners() {
        window.removeEventListener('resize', this.handleResize);
        this.container.removeEventListener('click', this.handleDocumentClick);
        cancelAnimationFrame(this.animationFrameId);
    }

    handleResize = () => {
        const containerWidth = this.container.offsetWidth;
        const containerHeight = this.container.offsetHeight;
        this.images.forEach(img => img.resize(containerWidth, containerHeight));
    }

    handleDocumentClick = (e: MouseEvent) => {
        if (this.activeImage && e.target === this.container) {
            this.activeImage.deactivate();
            this.activeImage = null;
            this.onActivate(null);
        }
    }

    animate = () => {
        this.images.forEach(img => img.update());
        this.animationFrameId = requestAnimationFrame(this.animate);
    }
}

const FloatingGallery: React.FC<{ items: CarouselItem[], onActivate: (item: FloatingImage | null) => void }> = ({ items, onActivate }) => {
    const galleryRef = useRef<HTMLDivElement>(null);
    const galleryInstance = useRef<Gallery | null>(null);

    useEffect(() => {
        if (galleryRef.current && items.length > 0) {
             // Destroy old instance if it exists
            if (galleryInstance.current) {
                galleryInstance.current.removeEventListeners();
            }
            galleryInstance.current = new Gallery(galleryRef.current, items, onActivate);
        } else if (galleryRef.current && items.length === 0) {
            // Clear the gallery if no items
             while (galleryRef.current.firstChild) {
                galleryRef.current.removeChild(galleryRef.current.firstChild);
            }
        }

        return () => {
            galleryInstance.current?.removeEventListeners();
        };
    }, [items, onActivate]);

    return <div ref={galleryRef} id="gallery" className="gallery" />;
};


export default function AccomplishmentPage() {
    const [items, setItems] = useState<CarouselItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState<FloatingImage | null>(null);

    const overlayRef = useRef<HTMLDivElement>(null);
    const infoBoxRef = useRef<HTMLDivElement>(null);
    const closeBtnRef = useRef<HTMLButtonElement>(null);

    const fetchItems = useCallback(async (region?: Region) => {
        setLoading(true);
        const regionParam = region === 'National' ? undefined : region;
        const fetchedItems = await getAccomplishmentItems(regionParam);
        setItems(fetchedItems);
        setLoading(false);
    }, []);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleActivate = useCallback((item: FloatingImage | null) => {
        setSelectedItem(item);
    }, []);

    useEffect(() => {
        if (selectedItem) {
            gsap.to(overlayRef.current, { opacity: 1, duration: 0.3 });
            gsap.fromTo(infoBoxRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.3, delay: 0.1 });
            gsap.fromTo(closeBtnRef.current, { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 0.3, delay: 0.2 });
        } else {
             gsap.to(overlayRef.current, { opacity: 0, duration: 0.3 });
        }
    }, [selectedItem])


    const handleDeselect = () => {
        if(selectedItem) {
            const gallery = selectedItem.gallery;
            gallery.activateImage(selectedItem);
        }
    };


    return (
        <>
            <style jsx global>{`
                body {
                    margin: 0;
                    height: 100vh;
                    overflow: hidden;
                    font-family: 'Inter', sans-serif;
                    background-color: hsl(var(--primary));
                }
                .gallery-page-container {
                    display: flex;
                    flex-direction: column;
                    height: 100vh;
                    position: relative;
                }
                 .gallery-page-container::after {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: radial-gradient(circle, transparent 50%, rgba(0,0,0,0.5) 100%);
                    pointer-events: none;
                    z-index: 1;
                }
                main.gallery-main {
                    flex-grow: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                    align-items: center;
                    z-index: 2;
                }
                .gallery-container {
                    width: 80%;
                    height: 80%;
                    position: relative;
                }
                .gallery {
                    position: relative;
                    width: 100%;
                    height: 100%;
                }
                .image {
                    position: absolute;
                    background-size: cover;
                    background-position: center;
                    border-radius: 10px;
                    cursor: pointer;
                }
                .image.active {
                    z-index: 1000;
                }
                @media (max-width: 768px) {
                    .gallery-container { width: 90%; height: 70%; }
                }
                @media (max-width: 480px) {
                    .gallery-container { width: 95%; height: 60%; }
                }
            `}</style>
            <div className="gallery-page-container">
                <Header />
                <main className="gallery-main">
                    <div className="text-center mb-8">
                        <h1 className="text-4xl md:text-6xl font-headline font-bold text-white drop-shadow-lg">
                            Accomplishments Gallery
                        </h1>
                         <div className="mt-4 flex justify-center">
                            <RegionSelector onRegionChange={fetchItems} />
                        </div>
                    </div>
                   
                    <div className="gallery-container">
                        {loading ? (
                            <div className="w-full h-full flex justify-center items-center">
                                <Skeleton className="w-48 h-12 bg-white/20" />
                            </div>
                        ) : (
                            <FloatingGallery items={items} onActivate={handleActivate} />
                        )}
                        {selectedItem && (
                            <div
                                ref={overlayRef}
                                className="absolute inset-0 bg-black/50 z-[999] opacity-0"
                                onClick={handleDeselect}
                            >
                                <div ref={infoBoxRef} className="absolute bottom-4 left-4 text-white max-w-sm p-4 rounded-lg bg-black/30 backdrop-blur-sm">
                                    <h2 className="text-2xl font-bold font-headline">{selectedItem.title}</h2>
                                    <p>{selectedItem.description}</p>
                                    {selectedItem.mediaBy && (
                                        <p className="text-sm text-white/70 mt-2 flex items-center gap-2">
                                            <Camera className="h-4 w-4" /> Media by {selectedItem.mediaBy}
                                        </p>
                                    )}
                                </div>
                                <button ref={closeBtnRef} onClick={handleDeselect} className="absolute top-4 right-4 text-white/70 hover:text-white">
                                    <X className="h-8 w-8" />
                                </button>
                            </div>
                        )}
                    </div>
                </main>
                <Footer />
            </div>
        </>
    );
}
