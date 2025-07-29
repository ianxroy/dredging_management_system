

'use client';

import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getProjectRequests } from "@/app/actions";
import { RequestsTable } from "./_components/lgu-requests-table";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import type { ProjectRequest } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";


export default function MyRequestsPage() {
  const { user, loading } = useAuth();
  const [requests, setRequests] = useState<ProjectRequest[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  
  useEffect(() => {
    if (user) {
      getProjectRequests(user.region, user.id).then(data => {
        setRequests(data);
        setDataLoading(false);
      });
    }
  }, [user]);

  if (loading || dataLoading) {
     return (
       <div className="space-y-6">
         <div>
          <Skeleton className="h-8 w-80" />
          <Skeleton className="h-4 w-96 mt-2" />
        </div>
         <Card>
           <CardContent className="p-4">
             <Skeleton className="h-40 w-full" />
           </CardContent>
         </Card>
       </div>
    )
  }
  
  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">My Submitted Requests</h2>
        <p className="text-muted-foreground">
          Track the status of your project requests.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <RequestsTable requests={requests} />
        </CardContent>
      </Card>
    </div>
  );
}
