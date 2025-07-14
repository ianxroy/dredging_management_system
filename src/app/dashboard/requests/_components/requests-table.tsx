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
import { FileText, FolderSearch, Check } from "lucide-react"
import { NewProjectFormDialog } from "./new-project-form-dialog";
import type { User } from '@/lib/types';


type ProjectRequest = {
    id: string;
    riverName: string;
    location: string;
    requestDate: string;
    status: string;
    letterUrl: string;
    picturesUrl: string[];
}

interface RequestsTableProps {
  requests: ProjectRequest[];
  facilitators: User[];
}


export function RequestsTable({ requests, facilitators }: RequestsTableProps) {
  const [selectedRequest, setSelectedRequest] = React.useState<ProjectRequest | null>(null);
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

  const handleAccept = (request: ProjectRequest) => {
    setSelectedRequest(request);
    setIsDialogOpen(true);
  }

  return (
    <>
    <div className="rounded-lg border shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>River Name</TableHead>
            <TableHead>Location</TableHead>
            <TableHead>Date Requested</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-center">Documents</TableHead>
            <TableHead>
              <span className="sr-only">Actions</span>
            </TableHead>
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
                    <Badge variant={request.status === 'Pending' ? "outline" : 'default'}>
                      {request.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button variant="ghost" size="icon" asChild>
                        <a href={request.letterUrl} target="_blank" rel="noopener noreferrer">
                            <FileText className="h-4 w-4" />
                            <span className="sr-only">View Letter</span>
                        </a>
                    </Button>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button size="sm" onClick={() => handleAccept(request)}>
                        <Check className="mr-2"/>
                        Accept
                    </Button>
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                <div className="flex justify-center items-center gap-2">
                  <FolderSearch className="h-5 w-5" />
                  No new project requests.
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
    {selectedRequest && (
        <NewProjectFormDialog
            isOpen={isDialogOpen}
            setIsOpen={setIsDialogOpen}
            request={selectedRequest}
            facilitators={facilitators}
        />
    )}
    </>
  )
}
