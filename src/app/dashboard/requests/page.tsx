import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { getProjectRequests, getUsers } from "@/app/actions";
import { RequestsTable } from "./_components/requests-table";


export default async function ProjectRequestsPage() {
  const requests = await getProjectRequests();
  const facilitators = await getUsers('Facilitator');

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Project Requests</h2>
        <p className="text-muted-foreground">
          Review and approve incoming project requests from LGUs.
        </p>
      </div>

      <Card>
        <CardContent className="p-0">
          <RequestsTable requests={requests} facilitators={facilitators} />
        </CardContent>
      </Card>
    </div>
  );
}
