
import { getEquipment } from "@/app/actions";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { EquipmentTable } from "./_components/equipment-table";
import { EquipmentMap } from "./_components/equipment-map";
import { AddEquipmentDialog } from "./_components/add-equipment-dialog";

export default async function EquipmentPage() {
    const equipmentList = await getEquipment();

    return (
        <div className="space-y-6">
            <div className="flex items-start justify-between">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight font-headline">Equipment Fleet</h2>
                    <p className="text-muted-foreground">Overview of all available equipment and their current status and location.</p>
                </div>
                <AddEquipmentDialog />
            </div>

             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Equipment Location Map</CardTitle>
                    <CardDescription>
                        An overview of all equipment locations. Click a pin to see the DPCN.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <EquipmentMap equipment={equipmentList} />
                </CardContent>
            </Card>
            
            <Card>
                <CardHeader>
                    <CardTitle>Equipment Details</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                    <EquipmentTable equipment={equipmentList} />
                </CardContent>
            </Card>
        </div>
    );
}

    