
'use client'

import React, { useState } from 'react';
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
import { FolderSearch, Check, X, Loader2 } from "lucide-react"
import type { RegistrationRequest } from '@/lib/types';
import { approveRegistrationRequest, rejectRegistrationRequest } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

interface UserRequestsTableProps {
  requests: RegistrationRequest[];
}

export function UserRequestsTable({ requests: initialRequests }: UserRequestsTableProps) {
  const { toast } = useToast();
  const [requests, setRequests] = useState(initialRequests);
  const [loadingState, setLoadingState] = useState<Record<string, boolean>>({});
  const [rejectionReason, setRejectionReason] = useState('');

  const handleApprove = async (request: RegistrationRequest) => {
    setLoadingState(prev => ({ ...prev, [request.id]: true }));
    const result = await approveRegistrationRequest(request.id, request.userId);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
      setRequests(requests.filter(r => r.id !== request.id));
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
    setLoadingState(prev => ({ ...prev, [request.id]: false }));
  };

  const handleReject = async (request: RegistrationRequest) => {
    if (!rejectionReason) {
        toast({ title: 'Reason Required', description: 'Please provide a reason for rejection.', variant: 'destructive' });
        return;
    }
    setLoadingState(prev => ({ ...prev, [request.id]: true }));
    const result = await rejectRegistrationRequest(request.id, request.userId, rejectionReason);
    if (result.success) {
      toast({ title: 'Success', description: result.message });
      setRequests(requests.filter(r => r.id !== request.id));
    } else {
      toast({ title: 'Error', description: result.message, variant: 'destructive' });
    }
    setLoadingState(prev => ({ ...prev, [request.id]: false }));
    setRejectionReason('');
  };
  
  return (
    <div className="rounded-lg border shadow-sm bg-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Date Requested</TableHead>
            <TableHead>Details</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {requests.length > 0 ? (
            requests.map((request) => {
              const fullName = `${request.lastName}, ${request.firstName} ${request.middleName || ''} ${request.suffix || ''}`.trim();
              const isLoading = loadingState[request.id];
              return (
                <TableRow key={request.id}>
                  <TableCell className="font-medium">{fullName}</TableCell>
                  <TableCell className="text-muted-foreground">{request.email}</TableCell>
                  <TableCell><Badge variant="outline">{request.role}</Badge></TableCell>
                  <TableCell>{new Date(request.timestamp).toLocaleDateString()}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {request.role === 'LGU' && (
                        <div>LGU: {request.lgu}<br />Office: {request.headOfOffice}</div>
                    )}
                    {request.role === 'Facilitator' && (
                        <div>Role: {request.jobRole}</div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-2 justify-end">
                      <Button size="sm" onClick={() => handleApprove(request)} disabled={isLoading}>
                        {isLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <Check className="h-4 w-4"/>}
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                           <Button size="sm" variant="destructive" disabled={isLoading}>
                             {isLoading ? <Loader2 className="h-4 w-4 animate-spin"/> : <X className="h-4 w-4"/>}
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Reject Registration?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This will permanently delete the user's account and registration request. This action cannot be undone. Please provide a reason for rejection.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <div className="grid gap-2">
                                <Label htmlFor="reason">Reason for Rejection</Label>
                                <Textarea 
                                    id="reason"
                                    placeholder="e.g., Invalid credentials provided."
                                    value={rejectionReason}
                                    onChange={(e) => setRejectionReason(e.target.value)}
                                />
                            </div>
                            <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setRejectionReason('')}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={() => handleReject(request)} disabled={!rejectionReason}>Confirm Rejection</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                <div className="flex justify-center items-center gap-2">
                  <FolderSearch className="h-5 w-5" />
                  No new user registration requests.
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  )
}
