
'use client';

import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getProjectRequests, getUsers } from "@/app/actions";
import { RequestsTable } from "./_components/requests-table";
import type { Region, ProjectRequest, User } from "@/lib/types";
import { useDashboardRegion } from '../layout';
import { Skeleton } from '@/components/ui/skeleton';

export default function ProjectRequestsPage() {
  const { selectedRegion } = useDashboardRegion();
  const [requests, setRequests] = useState<ProjectRequest[]>([]);
  const [facilitators, setFacilitators] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData(region: Region) {
      setLoading(true);
      const regionFilter = region === 'National' ? undefined : region;
      const [fetchedRequests, fetchedFacilitators] = await Promise.all([
        getProjectRequests(regionFilter),
        getUsers(regionFilter, 'Facilitator')
      ]);
      setRequests(fetchedRequests);
      setFacilitators(fetchedFacilitators);
      setLoading(false);
    }
    fetchData(selectedRegion);
  }, [selectedRegion]);


  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Project Requests</h2>
        <p className="text-muted-foreground">
          Review and approve incoming project requests for {selectedRegion}.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="p-4">
              <Skeleton className="h-40 w-full" />
            </div>
          ) : (
            <RequestsTable requests={requests} facilitators={facilitators} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
