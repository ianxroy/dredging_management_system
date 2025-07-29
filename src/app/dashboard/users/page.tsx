

import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getUsers } from "@/app/actions";
import { UsersTable } from "./_components/users-table";
import type { Region } from "@/lib/types";

interface ManageUsersPageProps {
  selectedRegion?: Region;
}

export default async function ManageUsersPage({ selectedRegion = 'National' }: ManageUsersPageProps) {
  const regionFilter = selectedRegion === 'National' ? undefined : selectedRegion;
  const users = await getUsers(regionFilter);
  
  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-3xl font-bold tracking-tight font-headline">Manage Users</h2>
        <p className="text-muted-foreground">
          View, edit, and manage user accounts for {selectedRegion}.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <UsersTable users={users} />
        </CardContent>
      </Card>
    </div>
  );
}
