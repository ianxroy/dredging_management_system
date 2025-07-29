
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getRegistrationRequests } from "@/app/actions";
import { UserRequestsTable } from "./_components/user-requests-table";
import type { Region } from "@/lib/types";

interface UserRequestsPageProps {
  selectedRegion?: Region;
}

export default async function UserRequestsPage({ selectedRegion = 'National' }: UserRequestsPageProps) {
  const regionFilter = selectedRegion === 'National' ? undefined : selectedRegion;
  const requests = await getRegistrationRequests(regionFilter);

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
          <UserRequestsTable requests={requests} />
        </CardContent>
      </Card>
    </div>
  );
}
