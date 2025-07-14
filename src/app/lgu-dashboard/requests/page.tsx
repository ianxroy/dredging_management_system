
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getProjectRequests } from "@/app/actions";
import { RequestsTable } from "./_components/lgu-requests-table";


export default async function MyRequestsPage() {
  const lguId = 'user-lgu-01'; // MOCK: Get from session
  const requests = await getProjectRequests(lguId);
  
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
