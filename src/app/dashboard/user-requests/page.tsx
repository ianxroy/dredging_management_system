
'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getRegistrationRequests } from "@/app/actions";
import { UserRequestsTable } from "./_components/user-requests-table";
import type { Region, RegistrationRequest } from "@/lib/types";
import { useDashboardRegion } from '../layout';
import { Skeleton } from '@/components/ui/skeleton';

export default function UserRequestsPage() {
  const { selectedRegion } = useDashboardRegion();
  const [requests, setRequests] = useState<RegistrationRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData(region: Region) {
      setLoading(true);
      const regionFilter = region === 'National' ? undefined : region;
      const fetchedRequests = await getRegistrationRequests(regionFilter);
      setRequests(fetchedRequests);
      setLoading(false);
    }
    fetchData(selectedRegion);
  }, [selectedRegion]);

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">User Registration Requests</h2>
        <p className="text-muted-foreground">
          Review and approve new user registrations for {selectedRegion}.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <UserRequestsTable requests={requests} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
