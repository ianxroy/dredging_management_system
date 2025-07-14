
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProjectRequestForm } from "./_components/request-form";

export default function LGUDashboardPage() {
  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">LGU Dashboard</h2>
        <p className="text-muted-foreground">
          Welcome, LGU Representative.
        </p>
      </div>

      <ProjectRequestForm />
      
    </div>
  );
}
