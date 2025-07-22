
'use client';

import React, { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow, Pin } from '@vis.gl/react-google-maps';
import type { Project } from '@/lib/types';
import Link from 'next/link';

interface DashboardMapProps {
    projects: Project[];
}

const Bicol_Center = { lat: 13.4, lng: 123.5 };

const parseCoordinates = (coords?: string): { lat: number; lng: number } | null => {
    if (!coords || typeof coords !== 'string' || !coords.includes(',')) {
        return null;
    }
    const parts = coords.split(',').map(part => parseFloat(part.trim()));
    if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
        return { lat: parts[0], lng: parts[1] };
    }
    return null;
};

const isProjectCompleted = (project: Project): boolean => {
    return !!project.completionData || project.progressUpdates?.some(p => p.remarkSubCategory === 'Completed');
};


export function DashboardMap({ projects }: DashboardMapProps) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

    if (!apiKey) {
        return <div className="text-center text-red-500 p-4 bg-red-50 rounded-md">Map API Key is not configured. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env file.</div>;
    }
    
    const projectsWithCoords = projects.map(p => ({
        ...p,
        position: parseCoordinates(p.coordinates),
        isCompleted: isProjectCompleted(p)
    })).filter(p => p.position !== null);


    return (
        <APIProvider apiKey={apiKey}>
            <div style={{ height: '500px', width: '100%' }} className="rounded-lg overflow-hidden border">
                <Map
                    mapId="dredge-dashboard-map"
                    defaultCenter={Bicol_Center}
                    defaultZoom={8}
                    gestureHandling={'greedy'}
                    disableDefaultUI={true}
                    mapTypeId={'satellite'}
                >
                    {projectsWithCoords.map(project => (
                        <AdvancedMarker
                            key={project.id}
                            position={project.position!}
                            onClick={() => setSelectedProjectId(project.id)}
                        >
                            <Pin 
                                background={project.isCompleted ? '#020165' : '#FB923C'} // Blue for completed, Orange for active
                                borderColor={'#ffffff'} 
                                glyphColor={'#ffffff'}
                            />
                        </AdvancedMarker>
                    ))}
                    
                    {selectedProjectId && (
                        <InfoWindow
                            position={projectsWithCoords.find(p => p.id === selectedProjectId)?.position}
                            onCloseClick={() => setSelectedProjectId(null)}
                        >
                            <div className="p-1">
                                <h4 className="font-bold text-md">{projects.find(p => p.id === selectedProjectId)?.name}</h4>
                                <Link href={`/dashboard/projects/${selectedProjectId}`} className="text-sm text-primary hover:underline">
                                    View Details
                                </Link>
                            </div>
                        </InfoWindow>
                    )}

                </Map>
            </div>
        </APIProvider>
    );
}
