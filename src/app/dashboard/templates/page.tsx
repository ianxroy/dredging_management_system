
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
          Configure the layout for Excel exports.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Excel Export Template</CardTitle>
          <CardDescription>
            Map project data fields to specific cells in the Excel export.
            For table data like progress history, specify the starting row and the columns will be generated automatically.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateEditor initialTemplate={initialTemplate} />
        </CardContent>
      </Card>
    </div>
  );
}

    