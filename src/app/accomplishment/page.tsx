
'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getAccomplishmentItems } from '@/app/actions';
import type { CarouselItem } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { X, Camera } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const TRANSITION_SPEED = 0.1;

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
    targetX: number = 0;
    targetY: number = 0;
    isActive: boolean = false;
    isTransitioning: boolean = false;
    isLoaded: boolean = false;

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
        this.updatePosition();
    }

    setDimensions() {
        const dimensions = this.calculateDimensions();
        this.width = dimensions.width;
        this.height = dimensions.height;
        this.activeWidth = dimensions.activeWidth;
        this.activeHeight = dimensions.activeHeight;
        if (this.element) {
            this.element.style.width = `${this.width}px`;
            this.element.style.height = `${this.height}px`;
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
        if (this.isActive || this.isTransitioning) {
            this.handleActiveState();
        } else {
            this.move();
        }
        this.updatePosition();
    }

    handleActiveState() {
        if (this.isTransitioning) {
            const dx = this.targetX - this.x;
            const dy = this.targetY - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            const targetWidth = this.isActive ? this.activeWidth : this.width;
            const targetHeight = this.isActive ? this.activeHeight : this.height;

            if (this.element) {
                const currentWidth = this.element.style.width ? parseFloat(this.element.style.width) : 0;
                const currentHeight = this.element.style.height ? parseFloat(this.element.style.height) : 0;
                this.element.style.width = `${currentWidth + (targetWidth - currentWidth) * TRANSITION_SPEED}px`;
                this.element.style.height = `${currentHeight + (targetHeight - currentHeight) * TRANSITION_SPEED}px`;
            }

            if (distance < 1) {
                this.x = this.targetX;
                this.y = this.targetY;
                if (this.element) {
                    this.element.style.width = `${targetWidth}px`;
                    this.element.style.height = `${targetHeight}px`;
                }
                this.isTransitioning = false;
            } else {
                this.x += dx * TRANSITION_SPEED;
                this.y += dy * TRANSITION_SPEED;
            }
        }
    }

    move() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.handleBoundaries();
        this.originalX = this.x;
        this.originalY = this.y;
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

    updatePosition() {
        if (this.element) {
            this.element.style.transform = `translate(${this.x}px, ${this.y}px)`;
        }
    }

    activate() {
        this.isActive = true;
        if(this.element) this.element.classList.add('active');
        this.targetX = this.calculateTargetX();
        this.targetY = this.calculateTargetY();
        this.isTransitioning = true;
    }
    
    deactivate() {
        this.isActive = false;
        if(this.element) this.element.classList.remove('active');
        this.targetX = this.originalX;
        this.targetY = this.originalY;
        this.isTransitioning = true;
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
        if (!this.isActive) {
            const oldWidth = this.width;
            const oldHeight = this.height;
            this.setDimensions();
            this.x = (this.x / oldWidth) * this.width;
            this.y = (this.y / oldHeight) * this.height;
            this.x = Math.min(this.x, this.containerWidth - this.width);
            this.y = Math.min(this.y, this.containerHeight - this.height);
            this.originalX = this.x;
            this.originalY = this.y;
        } else {
            this.setDimensions();
            this.targetX = this.calculateTargetX();
            this.targetY = this.calculateTargetY();
            this.isTransitioning = true;
        }
        this.updatePosition();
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
            if (galleryInstance.current) {
                galleryInstance.current.removeEventListeners();
            }
            galleryRef.current.innerHTML = '';

            galleryInstance.current = new Gallery(galleryRef.current, items, onActivate);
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

    useEffect(() => {
        const fetchItems = async () => {
            setLoading(true);
            const fetchedItems = await getAccomplishmentItems();
            setItems(fetchedItems);
            setLoading(false);
        };
        fetchItems();
    }, []);

    const handleActivate = useCallback((item: FloatingImage | null) => {
        setSelectedItem(item);
    }, []);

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
                    background: linear-gradient(-45deg, #020165, #22679A, #3399CC, #339999);
                    background-size: 400% 400%;
                    animation: gradientBG 15s ease infinite;
                }
                @keyframes gradientBG {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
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
                    transition: all 0.5s ease;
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
                    <h1 className="text-4xl md:text-6xl font-headline font-bold text-white mb-8 text-center drop-shadow-lg">
                        Accomplishments Gallery
                    </h1>
                    <div className="gallery-container">
                        {loading ? (
                            <div className="w-full h-full flex justify-center items-center">
                                <Skeleton className="w-48 h-12 bg-white/20" />
                            </div>
                        ) : (
                            <FloatingGallery items={items} onActivate={handleActivate} />
                        )}
                         <AnimatePresence>
                            {selectedItem && (
                                <motion.div
                                    className="absolute inset-0 bg-black/50 z-[999]"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    onClick={handleDeselect}
                                >
                                    <div className="absolute bottom-4 left-4 text-white max-w-sm p-4 rounded-lg bg-black/30 backdrop-blur-sm">
                                        <h2 className="text-2xl font-bold font-headline">{selectedItem.title}</h2>
                                        <p>{selectedItem.description}</p>
                                        {selectedItem.mediaBy && (
                                            <p className="text-sm text-white/70 mt-2 flex items-center gap-2">
                                                <Camera className="h-4 w-4" /> Media by {selectedItem.mediaBy}
                                            </p>
                                        )}
                                    </div>
                                    <button onClick={handleDeselect} className="absolute top-4 right-4 text-white/70 hover:text-white">
                                        <X className="h-8 w-8" />
                                    </button>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </main>
                <Footer />
            </div>
        </>
    );
}
