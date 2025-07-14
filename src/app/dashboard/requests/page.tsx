import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { projectRequests, users } from "@/lib/data";
import { RequestsTable } from "./_components/requests-table";


export default function ProjectRequestsPage() {

  const facilitators = users.filter(u => u.role === 'Facilitator');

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
          <RequestsTable requests={projectRequests} facilitators={facilitators} />
        </CardContent>
      </Card>
    </div>
  );
}
