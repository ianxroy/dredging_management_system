
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { TemplateEditor } from "./_components/template-editor";
import { getExcelTemplate } from "@/app/actions";
import { Badge } from "@/components/ui/badge";

const placeholders = [
    'ProjectName', 'ProjectLocation', 'DredgingProjectId', 'Office', 'Region', 
    'PeriodCovered', 'DredgeDpcn', 'EquipmentType', 'FinalHourmeterReading', 
    'TotalHoursOperated', 'ProjectDurationDays', 'NumberOfDaysOperated', 
    'EccCncNumber', 'TargetVolume', 'TotalVolumeDredged', 'DateStarted', 
    'FundingSource', 'ProjectCost', 'SupportEquipment', 'ProjectEngineer', 
    'DredgeMaster'
];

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
      
      <Card>
          <CardHeader>
            <CardTitle>Available Placeholders</CardTitle>
            <CardDescription>
                Use these placeholders in your Excel template file. They will be replaced with the corresponding project data upon export. The daily progress log, crew members, and materials tables are generated automatically.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
                {placeholders.map(placeholder => (
                    <Badge key={placeholder} variant="outline" className="font-mono">
                        {`{{${placeholder}}}`}
                    </Badge>
                ))}
            </div>
          </CardContent>
      </Card>
    </div>
  );
}
