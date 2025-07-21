
'use client'

import React, { useState, useEffect, useCallback } from "react";
import { getEquipment } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EquipmentMap } from "./_components/equipment-map";
import { AddEquipmentDialog } from "./_components/add-equipment-dialog";
import { EquipmentCard } from "./_components/equipment-card";
import { EditEquipmentDialog } from "./_components/edit-equipment-dialog";
import type { Equipment } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { FolderSearch } from "lucide-react";

function EquipmentGrid({ onEdit, onDataChange }: { onEdit: (equipment: Equipment) => void, onDataChange: (data: Equipment[]) => void }) {
    const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
    const [loading, setLoading] = useState(true);

    const loadEquipment = useCallback(async () => {
        setLoading(true);
        const list = await getEquipment();
        setEquipmentList(list);
        onDataChange(list); // Pass data up to parent for the map
        setLoading(false);
    }, [onDataChange]);
    
    useEffect(() => {
        loadEquipment();
    }, [loadEquipment]);

    if (loading) {
        return (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="space-y-2">
                        <Skeleton className="h-48 w-full" />
                        <Skeleton className="h-6 w-3/4" />
                        <Skeleton className="h-4 w-1/2" />
                    </div>
                ))}
            </div>
        )
    }

    return (
        <>
            {equipmentList.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {equipmentList.map((equipment) => (
                        <EquipmentCard key={equipment.id} equipment={equipment} onEdit={() => onEdit(equipment)} />
                    ))}
                </div>
            ) : (
                 <div className="flex flex-col items-center justify-center text-center py-16 text-muted-foreground bg-muted/50 rounded-lg">
                    <FolderSearch className="h-12 w-12 mb-4" />
                    <h3 className="text-xl font-semibold">No Equipment Found</h3>
                    <p>Start by adding a new piece of equipment to your fleet.</p>
                </div>
            )}
        </>
    );
}


export default function EquipmentPage() {
    const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [key, setKey] = useState(0); // Key to force re-render of grid
    
    // Memoize equipment list for map to prevent re-renders
    const [mapEquipment, setMapEquipment] = useState<Equipment[]>([]);

    const handleDataChange = useCallback(() => {
        // This function forces the grid to re-fetch its data.
        setKey(prevKey => prevKey + 1);
    }, []);

    const handleEdit = (equipment: Equipment) => {
        setSelectedEquipment(equipment);
        setIsEditDialogOpen(true);
    };
    
    useEffect(() => {
        if(!isEditDialogOpen) {
            handleDataChange();
        }
    }, [isEditDialogOpen, handleDataChange]);

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight font-headline">Equipment Fleet</h2>
                    <p className="text-muted-foreground">Overview of all available equipment and their current status and location.</p>
                </div>
                <AddEquipmentDialog onEquipmentAdded={handleDataChange} />
            </div>

             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Equipment Location Map</CardTitle>
                    <CardDescription>
                        An overview of all equipment locations. Click a pin to see the DPCN.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EquipmentMap equipment={mapEquipment} />
                </CardContent>
            </Card>
            
            <EquipmentGrid key={key} onEdit={handleEdit} onDataChange={setMapEquipment} />

            {selectedEquipment && (
                <EditEquipmentDialog
                    equipment={selectedEquipment}
                    isOpen={isEditDialogOpen}
                    setIsOpen={setIsEditDialogOpen}
                />
            )}
        </div>
    );
}
