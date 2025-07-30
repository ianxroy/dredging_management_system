

'use client';

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import type { CarouselItem, Equipment, Region } from '@/lib/types';
import { getCarouselItems, getEquipment } from '@/app/actions';
import { MediaCarousel } from './media-carousel';
import { EquipmentCarousel } from './equipment-carousel';
import { RegionSelector } from './region-selector';
import { Skeleton } from './ui/skeleton';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Flag, Goal, CheckCircle, Camera, X, Phone } from 'lucide-react';
import { Button } from './ui/button';
import Link from 'next/link';
import { TransparencySeal } from './transparency-seal';

// --- Floating Gallery Logic ---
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
    aspectRatio: number = 16 / 9;
    x: number = 0;
    y: number = 0;
    originalX: number = 0;
    originalY: number = 0;
    speedX: number = 0;
    speedY: number = 0;
    isActive: boolean = false;
    isLoaded: boolean = false;
    tween: any | null = null;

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
            if(img.naturalWidth > 0 && img.naturalHeight > 0) this.aspectRatio = img.naturalWidth / img.naturalHeight;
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
        if(this.element) {
            this.element.style.transform = `translate(${this.x}px, ${this.y}px)`;
        }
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
        if (this.containerWidth <= 480) { baseWidth = 100; activeBaseWidth = 250; }
        else if (this.containerWidth <= 768) { baseWidth = 140; activeBaseWidth = 350; }
        else { baseWidth = 200; activeBaseWidth = 500; }
        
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
            if (this.element) this.element.style.transform = `translate(${this.x}px, ${this.y}px)`;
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
        const targetX = Math.max(0, Math.min(this.containerWidth / 2 - this.activeWidth / 2, this.containerWidth - this.activeWidth));
        const targetY = Math.max(0, Math.min(this.containerHeight / 2 - this.activeHeight / 2, this.containerHeight - this.activeHeight));
        if (this.element) {
            this.element.style.transition = 'transform 0.3s ease-out, width 0.3s ease-out, height 0.3s ease-out';
            this.element.style.transform = `translate(${targetX}px, ${targetY}px)`;
            this.element.style.width = `${this.activeWidth}px`;
            this.element.style.height = `${this.activeHeight}px`;
        }
    }
    
    deactivate() {
        this.isActive = false;
        if(this.element) this.element.classList.remove('active');
        if (this.element) {
            this.element.style.transform = `translate(${this.originalX}px, ${this.originalY}px)`;
            this.element.style.width = `${this.width}px`;
            this.element.style.height = `${this.height}px`;
            setTimeout(() => {
                if (this.element) this.element.style.transition = '';
                this.x = this.originalX;
                this.y = this.originalY;
            }, 300);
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
        if (this.images.every(img => img.isLoaded)) this.init();
    }

    init() {
        while (this.container.firstChild) this.container.removeChild(this.container.firstChild);
        const containerWidth = this.container.offsetWidth;
        const containerHeight = this.container.offsetHeight;
        this.images.forEach(image => image.setDimensions());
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
            element.style.transform = `translate(${image.x}px, ${image.y}px)`;
            element.style.width = `${image.width}px`;
            element.style.height = `${image.height}px`;
        });
        this.addEventListeners();
        this.animate();
    }
    
    generateNonCollidingPositions(images: FloatingImage[], containerWidth: number, containerHeight: number) {
        const positions: { x: number, y: number, width: number, height: number }[] = [];
        const maxAttempts = 200;
        const doesCollide = (rect1: any, rect2: any) => { const buffer = 10; return !(rect1.x + rect1.width + buffer < rect2.x || rect1.x > rect2.x + rect2.width + buffer || rect1.y + rect1.height + buffer < rect2.y || rect1.y > rect2.y + rect2.height + buffer); };
        images.forEach((image) => {
            let placed = false;
            let attempts = 0;
            const { width, height } = image;
            while (!placed && attempts < maxAttempts) {
                const newPos = { x: Math.random() * (containerWidth - width), y: Math.random() * (containerHeight - height), width, height };
                if (!positions.some(pos => doesCollide(newPos, pos))) {
                    positions.push(newPos);
                    placed = true;
                }
                attempts++;
            }
            if (!placed) positions.push({ x: Math.random() * (containerWidth - width), y: Math.random() * (containerHeight - height), width, height });
        });
        return positions;
    }

    activateImage(image: FloatingImage) {
        if (this.activeImage && this.activeImage !== image) this.activeImage.deactivate();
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

    addEventListeners() { this.container.addEventListener('click', this.handleDocumentClick); }
    removeEventListeners() { this.container.removeEventListener('click', this.handleDocumentClick); cancelAnimationFrame(this.animationFrameId); }
    handleDocumentClick = (e: MouseEvent) => { if (this.activeImage && e.target === this.container) this.activateImage(this.activeImage); }
    animate = () => { this.images.forEach(img => img.update()); this.animationFrameId = requestAnimationFrame(this.animate); }
}

const FloatingGallery: React.FC<{ items: CarouselItem[], onActivate: (item: FloatingImage | null) => void }> = ({ items, onActivate }) => {
    const galleryRef = useRef<HTMLDivElement>(null);
    const galleryInstance = useRef<Gallery | null>(null);

    useEffect(() => {
        if (galleryRef.current && items.length > 0) {
            if (galleryInstance.current) galleryInstance.current.removeEventListeners();
            galleryInstance.current = new Gallery(galleryRef.current, items, onActivate);
        } else if (galleryRef.current && items.length === 0) {
            while (galleryRef.current.firstChild) galleryRef.current.removeChild(galleryRef.current.firstChild);
        }
        return () => galleryInstance.current?.removeEventListeners();
    }, [items, onActivate]);

    return <div ref={galleryRef} id="gallery" className="gallery-container" />;
};
// --- End Floating Gallery ---

interface HomepageContentProps {
  initialCarouselItems: CarouselItem[];
  initialEquipmentList: Equipment[];
  initialAccomplishmentItems: CarouselItem[];
}

export function HomepageContent({ initialCarouselItems, initialEquipmentList, initialAccomplishmentItems }: HomepageContentProps) {
  const [carouselItems, setCarouselItems] = useState(initialCarouselItems);
  const [equipmentList, setEquipmentList] = useState(initialEquipmentList);
  const [carouselLoading, setCarouselLoading] = useState(false);
  const [equipmentLoading, setEquipmentLoading] = useState(false);
  const [selectedGalleryItem, setSelectedGalleryItem] = useState<FloatingImage | null>(null);
  const sectionRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                } else {
                    entry.target.classList.remove('is-visible');
                }
            });
        },
        {
            root: null,
            rootMargin: '0px',
            threshold: 0.5, // Trigger when 50% of the section is visible
        }
    );

    sectionRefs.current.forEach((ref) => {
        if (ref) {
            observer.observe(ref);
        }
    });

    return () => {
        sectionRefs.current.forEach((ref) => {
            if (ref) {
                observer.unobserve(ref);
            }
        });
    };
  }, [initialCarouselItems, initialEquipmentList, initialAccomplishmentItems]); // Re-run if content changes

  const handleCarouselRegionChange = useCallback(async (region: Region) => {
    setCarouselLoading(true);
    const regionFilter = region === 'National' ? undefined : region;
    const items = await getCarouselItems(regionFilter);
    setCarouselItems(items);
    setCarouselLoading(false);
  }, []);
  
  const handleEquipmentRegionChange = useCallback(async (region: Region) => {
    setEquipmentLoading(true);
    const regionFilter = region === 'National' ? undefined : region;
    const equipment = await getEquipment(regionFilter);
    setEquipmentList(equipment);
    setEquipmentLoading(false);
  }, []);

  const handleGalleryItemActivate = useCallback((item: FloatingImage | null) => {
    setSelectedGalleryItem(item);
  }, []);
  
  const equipmentTypes = useMemo(() => {
      if (!equipmentList) return [];
      return [...new Set(equipmentList.map(e => e.type))];
  }, [equipmentList]);

  return (
    <main className="h-screen overflow-y-scroll snap-y snap-mandatory">
      {/* Head Section */}
      <section
        id="head"
        ref={el => sectionRefs.current[0] = el}
        className="h-screen w-full flex items-center py-12 md:py-24 bg-primary text-primary-foreground snap-start shrink-0"
      >
        <div className="container px-4 md:px-6 h-full">
          <div className="grid lg:grid-cols-3 lg:grid-rows-3 gap-8 h-full">
            
            <div className="lg:col-start-1 lg:row-start-1 flex flex-col justify-center text-center lg:text-left animated-content">
              <h1 className="text-4xl md:text-6xl font-bold font-headline tracking-tighter">Department of Public Works and Highways</h1>
              <p className="max-w-3xl mx-auto lg:mx-0 mt-4 text-lg md:text-xl text-primary-foreground/80">Mobilizing and Managing Equipment that safeguards communities and infrastructures.</p>
              <div className="mt-8 flex justify-center lg:justify-start">
                  <RegionSelector onRegionChange={handleCarouselRegionChange} />
              </div>
            </div>

            <div className="lg:col-start-2 lg:col-span-2 lg:row-start-1 lg:row-span-3 relative z-10 w-full min-h-[50vh] lg:min-h-0 lg:h-full animated-content">
              {carouselLoading ? <Skeleton className="h-full w-full" /> : <MediaCarousel items={carouselItems} />}
            </div>

            <div className="lg:col-start-1 lg:row-start-2 lg:row-span-2 flex flex-col justify-center items-center gap-4 animated-content">
               <Card className="flex flex-col bg-white/10 border-white/20 text-white w-full h-full">
                    <CardHeader className="flex-row gap-4 items-center"><Goal className="h-10 w-10 text-white" /><CardTitle className="font-headline text-xl">Our Mission</CardTitle></CardHeader>
                    <CardContent className="flex-grow text-left text-sm"><p>To provide and manage quality infrastructure facilities and services responsive to the needs of the Filipino people in the pursuit of national development objectives.</p></CardContent>
                </Card>
                 <Card className="flex flex-col bg-white/10 border-white/20 text-white w-full h-full">
                    <CardHeader className="flex-row gap-4 items-center"><Flag className="h-10 w-10 text-white" /><CardTitle className="font-headline text-xl">Our Vision</CardTitle></CardHeader>
                    <CardContent className="flex-grow text-left text-sm"><p>By 2030, DPWH is an effective and efficient government agency, improving the life of every Filipino through quality infrastructure.</p></CardContent>
                </Card>
            </div>
            
            <div className="lg:col-start-2 lg:row-start-3 flex flex-col justify-center items-center gap-4 animated-content">
                {/* This cell is intentionally left blank for layout */}
            </div>
            
             <div className="lg:col-start-3 lg:row-start-3 flex justify-center items-center gap-4 animated-content">
                <TransparencySeal />
                 <Card className="flex flex-col justify-center bg-white/10 border-white/20 text-white h-20">
                    <CardHeader className="flex-row gap-4 items-center p-4">
                        <Phone className="h-8 w-8 text-white" />
                        <div>
                            <CardTitle className="font-headline text-lg">Contact Us</CardTitle>
                            <CardDescription className="text-white/80 text-xs">(052) 482-0395</CardDescription>
                        </div>
                    </CardHeader>
                </Card>
            </div>

          </div>
        </div>
      </section>

      {/* Accomplishments Section */}
      <section 
        id="accomplishments"
        ref={el => sectionRefs.current[1] = el}
        className="content-section h-screen w-full flex flex-col justify-center py-12 md:py-24 bg-black snap-start shrink-0"
       >
        <style jsx global>{`
          .gallery-container { position: relative; width: 100%; height: 100%; min-height: 70vh; }
          .image { position: absolute; background-size: cover; background-position: center; border-radius: 10px; cursor: pointer; }
          .image.active { z-index: 1000; }
        `}</style>
        <div className="container px-4 md:px-6 animated-content">
          <div className="flex flex-col items-center justify-center space-y-4 text-center text-white">
            <div className="inline-block rounded-lg bg-white/20 px-3 py-1 text-sm font-semibold">Our Accomplishments</div>
            <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Gallery of Work</h2>
          </div>
          <FloatingGallery items={initialAccomplishmentItems} onActivate={handleGalleryItemActivate} />
          {selectedGalleryItem && (
              <div className="fixed inset-0 bg-black/50 z-[999]" onClick={() => selectedGalleryItem.gallery.activateImage(selectedGalleryItem)}>
                  <div className="absolute bottom-4 left-4 text-white max-w-sm p-4 rounded-lg bg-black/30 backdrop-blur-sm">
                      <h2 className="text-2xl font-bold font-headline">{selectedGalleryItem.title}</h2>
                      <p>{selectedGalleryItem.description}</p>
                      {selectedGalleryItem.mediaBy && ( <p className="text-sm text-white/70 mt-2 flex items-center gap-2"><Camera className="h-4 w-4" /> Media by {selectedGalleryItem.mediaBy}</p> )}
                  </div>
                  <button onClick={() => selectedGalleryItem.gallery.activateImage(selectedGalleryItem)} className="absolute top-4 right-4 text-white/70 hover:text-white"><X className="h-8 w-8" /></button>
              </div>
          )}
        </div>
      </section>
      
      {/* Equipment Section */}
      <section 
        id="equipment"
        ref={el => sectionRefs.current[2] = el}
        className="content-section h-screen w-full flex flex-col justify-center py-12 md:py-24 bg-orange-custom snap-start shrink-0"
      >
        <div className="container px-4 md:px-6 animated-content">
           <div className="flex flex-col items-center justify-center space-y-4 text-center text-primary-foreground">
              <div className="inline-block rounded-lg bg-white/20 px-3 py-1 text-sm font-semibold">Our Fleet</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Dredging Equipments</h2>
              <p className="max-w-[900px] text-white/80 md:text-xl/relaxed">We utilize a modern fleet of specialized machinery to ensure efficient and effective dredging operations.</p>
              <div className="mt-4 flex justify-center"><RegionSelector onRegionChange={handleEquipmentRegionChange} /></div>
            </div>
            <div className="max-w-6xl mx-auto w-full mt-8">{equipmentLoading ? <Skeleton className="h-[450px] w-full" /> : <EquipmentCarousel equipmentList={equipmentList} />}</div>
            <div className="max-w-4xl mx-auto mt-12 text-center">
              <h3 className="text-lg font-semibold text-white mb-4">Available Equipment Types</h3>
                {equipmentLoading ? <Skeleton className="h-10 w-full" /> : equipmentTypes.length > 0 ?
                  <div className="flex flex-wrap gap-3 justify-center">
                    {equipmentTypes.map(type => <Button key={type} variant="secondary" className="pointer-events-none rounded-full"><CheckCircle className="mr-2 h-4 w-4"/>{type}</Button>)}
                  </div> : <p className="text-sm text-white/70">No equipment types available for this region.</p>
                }
            </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        ref={el => sectionRefs.current[3] = el}
        className="content-section h-screen w-full flex flex-col justify-center py-12 md:py-24 bg-white snap-start shrink-0"
      >
        <div className="container px-4 md:px-6 text-foreground animated-content">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm font-semibold">Our Services</div>
              <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Services Offered</h2>
              <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed">Our specialized teams and equipment are ready to serve local government units.</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6"><CardTitle>Dredging Operations</CardTitle><CardContent className="pt-4">Routine and targeted dredging to maintain river depth, prevent flooding, and ensure navigability.</CardContent></Card>
                <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6"><CardTitle>Clearing Operations</CardTitle><CardContent className="pt-4">Removal of debris, silt, and obstructions from waterways to improve flow and capacity.</CardContent></Card>
                <Card className="lg:col-span-1 md:col-span-1 flex flex-col items-center text-center p-6"><CardTitle>Emergency and Operations</CardTitle><CardContent className="pt-4">Rapid response for urgent clearing and dredging needs following natural calamities or incidents.</CardContent></Card>
            </div>
            <div className="text-center mt-12"><Button size="lg" asChild><Link href="/how-to-apply">Click to Apply</Link></Button></div>
        </div>
      </section>
    </main>
  );
}
