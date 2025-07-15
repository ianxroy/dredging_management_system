import { getEquipment, getProjects } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { HardHat, Link as LinkIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default async function EquipmentPage() {
    const equipmentList = await getEquipment();
    const projects = await getProjects();
    const projectMap = new Map(projects.map(p => [p.id, p]));

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-3xl font-bold tracking-tight font-headline">Equipment Fleet</h2>
                <p className="text-muted-foreground">Overview of all available equipment and their current status.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {equipmentList.map(equipment => {
                    const assignedProject = equipment.currentProjectId ? projectMap.get(equipment.currentProjectId) : null;
                    const dataAiHint = equipment.type.toLowerCase().includes('excavator') ? 'excavator construction' : 'bulldozer construction';
                    
                    return (
                        <Card key={equipment.id} className="flex flex-col">
                            <CardHeader className="p-0">
                                <div className="relative aspect-video">
                                    <Image
                                        src={equipment.imageUrl}
                                        alt={equipment.description}
                                        fill
                                        className="object-cover rounded-t-lg"
                                        data-ai-hint={dataAiHint}
                                    />
                                </div>
                            </CardHeader>
                            <CardContent className="p-4 flex-grow">
                                <Badge variant="secondary" className="mb-2">{equipment.type}</Badge>
                                <CardTitle className="font-headline text-xl mb-1">{equipment.dpcn}</CardTitle>
                                <CardDescription>{equipment.description}</CardDescription>
                            </CardContent>
                            <CardFooter className="p-4 bg-muted/50 border-t">
                                <div className="flex items-center gap-3 text-sm">
                                    <HardHat className="h-5 w-5 text-muted-foreground" />
                                    {assignedProject ? (
                                        <div className="flex items-center gap-2">
                                            <span className="font-semibold">Assigned to:</span>
                                            <Link href={`/dashboard/projects/${assignedProject.id}`} className="text-primary hover:underline flex items-center gap-1">
                                                {assignedProject.name}
                                                <LinkIcon className="h-3 w-3"/>
                                            </Link>
                                        </div>
                                    ) : (
                                        <span className="text-muted-foreground">Available</span>
                                    )}
                                </div>
                            </CardFooter>
                        </Card>
                    );
                })}
            </div>
        </div>
    );
}
