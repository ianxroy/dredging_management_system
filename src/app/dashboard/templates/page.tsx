

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TemplateEditor } from "./_components/template-editor";
import { getExcelTemplate } from "@/app/actions";
import { PlaceholderList } from "./_components/placeholder-list";


export default async function TemplatesPage() {
  const initialTemplate = await getExcelTemplate();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Reports & Templates</h2>
        <p className="text-muted-foreground">
          Manage the template used for Excel exports. This template is global and applies to all regions.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Excel Export Template</CardTitle>
          <CardDescription>
            Upload a styled Excel (.xlsx) file with placeholders to serve as the template. 
            The system will replace placeholders like <code>{`{{ProjectName}}`}</code> with actual project data during export.
            To indicate where dynamic tables should start, place the corresponding placeholder (e.g., <code>{`{{DailyUpdatesStart}}`}</code>) in the first cell of the row where the data should begin.
            This preserves all your original formatting and styling.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateEditor initialTemplate={initialTemplate} />
        </CardContent>
      </Card>
      
      <Card>
          <CardHeader>
            <CardTitle>Available Placeholders</CardTitle>
            <CardDescription>
                Use these placeholders in your Excel template file. They will be replaced with the corresponding project data upon export. The daily progress log, crew members, and materials tables are generated automatically at the position of their `Start` placeholder.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <PlaceholderList />
          </CardContent>
      </Card>
    </div>
  );
}
