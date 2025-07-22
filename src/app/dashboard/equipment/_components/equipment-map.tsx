
'use client';

import React, { useState } from 'react';
import { APIProvider, Map, AdvancedMarker, InfoWindow, Pin } from '@vis.gl/react-google-maps';
import type { Equipment } from '@/lib/types';

interface EquipmentMapProps {
    equipment: Equipment[];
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


export function EquipmentMap({ equipment }: EquipmentMapProps) {
    const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
    const [selectedEquipmentId, setSelectedEquipmentId] = useState<string | null>(null);

    if (!apiKey) {
        return <div className="text-center text-red-500 p-4 bg-red-50 rounded-md">Map API Key is not configured. Please add NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to your .env file.</div>;
    }
    
    const equipmentWithCoords = equipment.map(e => ({
        ...e,
        position: parseCoordinates(e.coordinates)
    })).filter(e => e.position !== null);


    return (
        <APIProvider apiKey={apiKey}>
            <div style={{ height: '500px', width: '100%' }} className="rounded-lg overflow-hidden border">
                <Map
                    mapId="equipment-dashboard-map"
                    defaultCenter={Bicol_Center}
                    defaultZoom={8}
                    gestureHandling={'greedy'}
                    disableDefaultUI={true}
                    mapTypeId={'satellite'}
                >
                    {equipmentWithCoords.map(item => (
                        <AdvancedMarker
                            key={item.id}
                            position={item.position!}
                            onClick={() => setSelectedEquipmentId(item.id)}
                        >
                            <Pin 
                                background={'#f97316'} // Orange color
                                borderColor={'#ffffff'} 
                                glyphColor={'#ffffff'}
                            />
                        </AdvancedMarker>
                    ))}
                    
                    {selectedEquipmentId && (
                        <InfoWindow
                            position={equipmentWithCoords.find(e => e.id === selectedEquipmentId)?.position}
                            onCloseClick={() => setSelectedEquipmentId(null)}
                        >
                            <div className="p-1">
                                <h4 className="font-bold text-md">{equipment.find(p => p.id === selectedEquipmentId)?.dpcn}</h4>
                                <p className="text-sm text-muted-foreground">{equipment.find(p => p.id === selectedEquipmentId)?.type}</p>
                            </div>
                        </InfoWindow>
                    )}

                </Map>
            </div>
        </APIProvider>
    );
}

