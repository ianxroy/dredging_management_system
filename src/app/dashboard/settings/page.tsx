import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FrontPageForm } from "./_components/front-page-form";
import { getCarouselItems } from "@/app/actions";

export default async function SettingsPage() {
  const initialData = await getCarouselItems();

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Settings</h2>
        <p className="text-muted-foreground">
          Manage your application settings.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Front Page Configuration</CardTitle>
          <CardDescription>
            Update the content displayed on the public-facing homepage carousel. Add, remove, or edit slides. Changes are saved to the database.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <FrontPageForm initialData={initialData} />
        </CardContent>
      </Card>
    </div>
  );
}
