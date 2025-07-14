
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TemplateEditor } from "./_components/template-editor";
import { getExcelTemplate } from "@/app/actions";

export default async function TemplatesPage() {
  const initialTemplate = await getExcelTemplate();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight font-headline">Reports & Templates</h2>
        <p className="text-muted-foreground">
          Manage the template used for Excel exports.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Excel Export Template</CardTitle>
          <CardDescription>
            Upload a styled Excel (.xlsx) file with placeholders to serve as the template. 
            The system will replace placeholders like <code>{`{{ProjectName}}`}</code> with actual project data during export.
            This preserves all your original formatting and styling.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateEditor initialTemplate={initialTemplate} />
        </CardContent>
      </Card>
    </div>
  );
}
