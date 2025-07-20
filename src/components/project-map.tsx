
'use client';

import React from 'react';
import { APIProvider, Map, AdvancedMarker } from '@vis.gl/react-google-maps';
import { Loader2 } from 'lucide-react';

interface ProjectMapProps {
    coordinates: string;
}

// Bicol Region coordinates as default center
const DEFAULT_CENTER = { lat: 13.4, lng: 123.5 };

export function ProjectMap({ coordinates }: ProjectMapProps) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

    if (!apiKey) {
        return <div className="text-center text-red-500">Map API Key is not configured.</div>;
    }

    const parseCoordinates = (coords: string): { lat: number; lng: number } | null => {
        if (!coords || typeof coords !== 'string' || !coords.includes(',')) {
            return null;
        }
        const parts = coords.split(',').map(part => parseFloat(part.trim()));
        if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
            return { lat: parts[0], lng: parts[1] };
        }
        return null;
    };

    const position = parseCoordinates(coordinates);
    const mapCenter = position || DEFAULT_CENTER;

    return (
        <APIProvider apiKey={apiKey} onLoad={() => console.log('Maps API loaded.')}>
            <div style={{ height: '250px', width: '100%' }} className="rounded-lg overflow-hidden border">
                <Map
                    mapId="dredgetrack-map"
                    defaultCenter={mapCenter}
                    defaultZoom={position ? 14 : 8}
                    gestureHandling={'greedy'}
                    disableDefaultUI={true}
                >
                    {position && (
                        <AdvancedMarker position={position} title="Project Location" />
                    )}
                </Map>
            </div>
        </APIProvider>
    );
}
