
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
import { FolderSearch } from "lucide-react"
import type { Equipment } from '@/lib/types';

interface EquipmentTableProps {
  equipment: Equipment[];
}

export function EquipmentTable({ equipment }: EquipmentTableProps) {

  return (
    <div className="rounded-lg border shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>DPWH No.</TableHead>
            <TableHead>Equipment Type</TableHead>
            <TableHead>Model/Manufacturer</TableHead>
            <TableHead>Current Location</TableHead>
            <TableHead>Status</TableHead>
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
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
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
  )
}
