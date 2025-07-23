
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCarouselItems, updateCarouselItems } from "@/app/actions";
import { MediaManagerForm } from "../_components/media-manager-form";

export default async function CustomizePage() {
  const initialData = await getCarouselItems();

  const handleUpdate = async (formData: FormData) => {
    return await updateCarouselItems(formData);
  }

  return (
    <div className="space-y-6">
       <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Customize Page</h2>
        <p className="text-muted-foreground">
          Manage your public-facing page content.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Homepage Carousel</CardTitle>
          <CardDescription>
            Update the content displayed on the homepage carousel. Add, remove, or edit slides. Changes are saved to the database.
          </CardDescription>
        </CardHeader>
        <CardContent>
            <MediaManagerForm 
                initialData={initialData} 
                updateAction={handleUpdate}
                fetchAction={getCarouselItems}
            />
        </CardContent>
      </Card>
    </div>
  );
}
