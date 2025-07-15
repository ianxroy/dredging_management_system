
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getUsers } from "@/app/actions";
import { UsersTable } from "./_components/users-table";


export default async function ManageUsersPage() {
  const users = await getUsers();
  
  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-3xl font-bold tracking-tight font-headline">Manage Users</h2>
        <p className="text-muted-foreground">
          View, edit, and manage user accounts in the system.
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

