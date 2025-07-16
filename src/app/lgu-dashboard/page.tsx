
'use client';

import { ProjectRequestForm } from "./_components/request-form";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

export default function LGUDashboardPage() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return (
       <div className="space-y-6">
        <div>
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-4 w-96 mt-2" />
        </div>
        <Skeleton className="h-[500px] w-full" />
       </div>
    );
  }

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">LGU Dashboard</h2>
        <p className="text-muted-foreground">
          Welcome, LGU Representative.
        </p>
      </div>

      <ProjectRequestForm userId={user.id} />
      
    </div>
  );
}
