
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getAccomplishmentItems, updateAccomplishmentItems } from "@/app/actions";
import { MediaManagerForm } from "../_components/media-manager-form";

export default async function AccomplishmentsSettingsPage() {
  const initialData = await getAccomplishmentItems();

  const handleUpdate = async (formData: FormData) => {
    return await updateAccomplishmentItems(formData);
  }

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Accomplishments Gallery</h2>
        <p className="text-muted-foreground">
          Manage the media displayed on the public Accomplishment page.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Gallery Content</CardTitle>
          <CardDescription>
            Add, remove, or edit media. Changes are saved to the database and will reflect on the public page.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <MediaManagerForm 
                initialData={initialData} 
                updateAction={handleUpdate}
                fetchAction={getAccomplishmentItems}
            />
        </CardContent>
      </Card>
    </div>
  );
}
