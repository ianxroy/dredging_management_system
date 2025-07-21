
'use client'

import React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { FolderSearch, MoreHorizontal, Edit } from "lucide-react"
import type { Equipment } from '@/lib/types';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { EditEquipmentDialog } from './edit-equipment-dialog';

interface EquipmentTableProps {
  equipment: Equipment[];
}

export function EquipmentTable({ equipment }: EquipmentTableProps) {
  const [selectedEquipment, setSelectedEquipment] = React.useState<Equipment | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = React.useState(false);

  const handleEdit = (item: Equipment) => {
    setSelectedEquipment(item);
    setIsEditDialogOpen(true);
  };

  return (
    <>
    <div className="rounded-lg border shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>DPWH No.</TableHead>
            <TableHead>Equipment Type</TableHead>
            <TableHead>Model/Manufacturer</TableHead>
            <TableHead>Current Location</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {equipment.length > 0 ? (
            equipment.map((item) => {
              const isAssigned = !!item.currentProjectId;
              return (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.dpcn}</TableCell>
                  <TableCell>{item.type}</TableCell>
                  <TableCell>{item.model}</TableCell>
                  <TableCell className="text-muted-foreground">{item.location}</TableCell>
                  <TableCell>
                    <Badge variant={isAssigned ? 'outline' : 'default'}>
                        {isAssigned ? 'In Use' : 'Available'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                     <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" className="h-8 w-8 p-0">
                          <span className="sr-only">Open menu</span>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(item)}>
                          <Edit className="mr-2 h-4 w-4" />
                          <span>Edit</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                <div className="flex justify-center items-center gap-2">
                  <FolderSearch className="h-5 w-5" />
                  No equipment data found.
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
    {selectedEquipment && (
        <EditEquipmentDialog 
            equipment={selectedEquipment} 
            isOpen={isEditDialogOpen} 
            setIsOpen={setIsEditDialogOpen} 
        />
    )}
    </>
  )
}

    