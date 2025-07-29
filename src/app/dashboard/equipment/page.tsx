
'use client'

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { getEquipment } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EquipmentMap } from "./_components/equipment-map";
import { AddEquipmentDialog } from "./_components/add-equipment-dialog";
import { EquipmentCard } from "./_components/equipment-card";
import { EditEquipmentDialog } from "./_components/edit-equipment-dialog";
import type { Equipment, Region } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
import { FolderSearch, ListFilter, SortAsc } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

type FilterStatus = 'all' | 'available' | 'in-use';
type SortKey = 'dpcn-asc' | 'type-asc';

function EquipmentGrid({ onEdit, region, filter, sort, searchTerm, onMapDataChange }: { 
    onEdit: (equipment: Equipment) => void, 
    region: Region,
    filter: FilterStatus,
    sort: SortKey,
    searchTerm: string,
    onMapDataChange: (data: Equipment[]) => void,
}) {
    const [equipmentList, setEquipmentList] = useState<Equipment[]>([]);
    const [loading, setLoading] = useState(true);

    const loadEquipment = useCallback(async () => {
        setLoading(true);
        const regionFilter = region === 'National' ? undefined : region;
        const list = await getEquipment(regionFilter);
        setEquipmentList(list);
        onMapDataChange(list); // Update map data
        setLoading(false);
    }, [region, onMapDataChange]);
    
    useEffect(() => {
        loadEquipment();
    }, [loadEquipment]);

    const filteredAndSortedEquipment = useMemo(() => {
        let items = [...equipmentList];

        // Filtering
        if (filter === 'available') {
            items = items.filter(e => !e.currentProjectId);
        } else if (filter === 'in-use') {
            items = items.filter(e => !!e.currentProjectId);
        }

        if (searchTerm) {
            items = items.filter(e => 
                e.dpcn.toLowerCase().includes(searchTerm.toLowerCase()) ||
                e.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
                e.model.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Sorting
        if (sort === 'dpcn-asc') {
            items.sort((a, b) => a.dpcn.localeCompare(b.dpcn));
        } else if (sort === 'type-asc') {
            items.sort((a, b) => a.type.localeCompare(b.type));
        }

        return items;
    }, [equipmentList, filter, sort, searchTerm]);


    if (loading) {
        return (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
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
            {filteredAndSortedEquipment.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredAndSortedEquipment.map((equipment) => (
                        <EquipmentCard key={equipment.id} equipment={equipment} onEdit={() => onEdit(equipment)} />
                    ))}
                </div>
            ) : (
                 <div className="flex flex-col items-center justify-center text-center py-16 text-muted-foreground bg-muted/50 rounded-lg col-span-full">
                    <FolderSearch className="h-12 w-12 mb-4" />
                    <h3 className="text-xl font-semibold">No Equipment Found</h3>
                    <p>Your search or filter returned no results for {region}.</p>
                </div>
            )}
        </>
    );
}

interface EquipmentPageProps {
  selectedRegion?: Region; 
}

export default function EquipmentPage({ selectedRegion = 'National' }: EquipmentPageProps) {
    const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [key, setKey] = useState(0); 
    const [mapEquipment, setMapEquipment] = useState<Equipment[]>([]);
    
    // State for filtering and sorting
    const [filter, setFilter] = useState<FilterStatus>('all');
    const [sort, setSort] = useState<SortKey>('dpcn-asc');
    const [searchTerm, setSearchTerm] = useState('');

    const handleDataChange = useCallback(() => {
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
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight font-headline">Equipment Fleet</h2>
                    <p className="text-muted-foreground">Equipment overview for {selectedRegion}.</p>
                </div>
                <AddEquipmentDialog onEquipmentAdded={handleDataChange} region={selectedRegion} />
            </div>

             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Equipment Location Map</CardTitle>
                    <CardDescription>
                        An overview of all equipment currently deployed to projects in {selectedRegion}.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EquipmentMap equipment={mapEquipment.filter(e => e.currentProjectId)} />
                </CardContent>
            </Card>
            
             <Card>
                <CardHeader>
                    <div className="flex flex-col md:flex-row justify-between gap-4">
                         <Input 
                            placeholder="Search equipment by DPCN, type, model..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="max-w-sm"
                        />
                        <div className="flex gap-2">
                             <Select onValueChange={(value) => setFilter(value as FilterStatus)} defaultValue={filter}>
                                <SelectTrigger className="w-[180px]">
                                    <ListFilter className="mr-2 h-4 w-4" />
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Equipment</SelectItem>
                                    <SelectItem value="available">Available</SelectItem>
                                    <SelectItem value="in-use">In Use</SelectItem>
                                </SelectContent>
                            </Select>
                             <Select onValueChange={(value) => setSort(value as SortKey)} defaultValue={sort}>
                                <SelectTrigger className="w-[180px]">
                                    <SortAsc className="mr-2 h-4 w-4" />
                                    <SelectValue placeholder="Sort by" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="dpcn-asc">DPCN (A-Z)</SelectItem>
                                    <SelectItem value="type-asc">Type (A-Z)</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <EquipmentGrid 
                        key={key} 
                        onEdit={handleEdit}
                        region={selectedRegion}
                        filter={filter}
                        sort={sort}
                        searchTerm={searchTerm}
                        onMapDataChange={setMapEquipment}
                    />
                </CardContent>
            </Card>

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
