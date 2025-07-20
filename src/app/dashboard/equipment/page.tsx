import { getEquipment } from "@/app/actions";
import { Card, CardContent } from "@/components/ui/card";
import { EquipmentTable } from "./_components/equipment-table";

export default async function EquipmentPage() {
    const equipmentList = await getEquipment();

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight font-headline">Equipment Fleet</h2>
                <p className="text-muted-foreground">Overview of all available equipment and their current status and location.</p>
            </div>
            
            <Card>
                <CardContent className="p-0">
                    <EquipmentTable equipment={equipmentList} />
                </CardContent>
            </Card>
        </div>
    );
}
