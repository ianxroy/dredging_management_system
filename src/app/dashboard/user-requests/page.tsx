
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRegistrationRequests } from "@/app/actions";
import { UserRequestsTable } from "./_components/user-requests-table";

export default async function UserRequestsPage() {
  const requests = await getRegistrationRequests();

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">User Registration Requests</h2>
        <p className="text-muted-foreground">
          Review and approve new user registrations.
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
