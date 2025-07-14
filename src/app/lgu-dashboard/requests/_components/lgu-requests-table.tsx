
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
import { Button } from "@/components/ui/button"
import { FileText, FolderSearch, Eye } from "lucide-react"
import type { ProjectRequest } from '@/lib/types';
import Link from 'next/link';


interface RequestsTableProps {
  requests: ProjectRequest[];
}

const getStatusVariant = (status?: string): "destructive" | "default" | "secondary" | "outline" | null | undefined => {
  switch (status) {
    case "Pending":
      return "outline";
    case "Accepted":
      return "default";
    case "Rejected":
      return "destructive";
    default:
      return "secondary";
  }
};


export function RequestsTable({ requests }: RequestsTableProps) {
  
  return (
    <div className="rounded-lg border shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>River Name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Date Requested</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-center">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.length > 0 ? (
            requests.map((request) => {
              return (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{request.riverName}</TableCell>
                  <TableCell className="text-muted-foreground">{request.location}</TableCell>
                  <TableCell>{new Date(request.requestDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(request.status)}>
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" asChild>
                        <a href={request.letterUrl} target="_blank" rel="noopener noreferrer" title="View Letter of Request">
                            <FileText className="h-4 w-4" />
                            <span className="sr-only">View Letter</span>
                        </a>
                    </Button>
                    {request.status === 'Accepted' && (
                       <Button variant="ghost" size="icon" asChild>
                            <Link href={`/lgu-dashboard/projects`} title="View Approved Projects">
                                <Eye className="h-4 w-4" />
                                <span className="sr-only">View Approved Projects</span>
                            </Link>
                        </Button>
                    )}
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={5} className="h-24 text-center text-muted-foreground">
                <div className="flex justify-center items-center gap-2">
                  <FolderSearch className="h-5 w-5" />
                  You have not submitted any project requests.
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
