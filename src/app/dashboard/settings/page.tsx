import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FrontPageForm } from "./_components/front-page-form";
import { carouselItems } from "@/lib/data";


export default function SettingsPage() {
  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-3xl font-bold tracking-tight font-headline">Settings</h2>
        <p className="text-muted-foreground">
          Manage your application settings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Front Page Configuration</CardTitle>
          <CardDescription>
            Update the content displayed on the public-facing homepage carousel.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <FrontPageForm initialData={carouselItems} />
        </CardContent>
      </Card>
    </div>
  );
}
