

'use client'

import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { Project } from "@/lib/types";
import { Badge } from "./ui/badge";
import { User, Calendar, Clock, Target, HardHat, FileText, Banknote, Edit, Users2, Building, UserCheck, MapPin, Download, GanttChartSquare } from "lucide-react";
import { UpdateProjectDialog } from './update-project-dialog';
import { ProjectExporter } from './project-exporter';
import Link from 'next/link';
import { Button } from './ui/button';
import { ProjectMap } from './project-map';

interface ProjectDetailsProps {
  project: Project;
  facilitatorName: string;
  userRole: 'Admin' | 'Facilitator' | 'LGU';
  authorId?: string; // Optional: only for facilitator
  children?: React.ReactNode;
}

const DetailItem = ({ Icon, label, value }: { Icon: React.ElementType, label: string, value: React.ReactNode }) => (
  <div className="flex items-start gap-3">
    <Icon className="h-5 w-5 text-muted-foreground mt-1 flex-shrink-0" />
    <div className="flex flex-col">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="font-medium break-words">{value || 'N/A'}</span>
    </div>
  </div>
);

const getStatusVariant = (status?: string): 'destructive' | 'secondary' | 'default' | 'outline' => {
  switch (status) {
    case 'Completed':
      return 'secondary';
    case 'Cancelled':
    case 'Rejected':
    case 'Not feasible':
      return 'destructive';
    case 'Ongoing Operation':
      return 'default';
    default:
      return 'outline';
  }
};


export function ProjectDetails({ project, facilitatorName, userRole, children }: ProjectDetailsProps) {
  const latestUpdate = project.progressUpdates?.[project.progressUpdates.length - 1];
  const canUpdate = userRole === 'Admin' || userRole === 'Facilitator';

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <div className="flex flex-wrap justify-between items-start gap-4">
            <div className="flex-1 min-w-0">
                <CardTitle className="font-headline text-2xl break-words">{project.name}</CardTitle>
                <CardDescription className="break-words">{project.location}</CardDescription>
            </div>
        </div>
         {latestUpdate && (
          <div className="space-y-2 pt-4">
              <h3 className="font-semibold text-md flex items-center gap-2 text-muted-foreground"><GanttChartSquare className="h-5 w-5"/> Current Status</h3>
              <div className='flex flex-wrap gap-2'>
                <Badge variant={getStatusVariant(latestUpdate.remarkSubCategory)}>
                  {latestUpdate.remarkCategory}
                </Badge>
                <Badge variant={getStatusVariant(latestUpdate.remarkSubCategory)}>
                  {latestUpdate.remarkSubCategory}
                </Badge>
              </div>
          </div>
        )}
      </CardHeader>
      <CardContent className="space-y-6">
        {project.coordinates && (
          <>
            <ProjectMap coordinates={project.coordinates} />
            <Separator />
          </>
        )}
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap justify-end items-start gap-2">
                {canUpdate && (
                <UpdateProjectDialog project={project}>
                    <Edit />
                    <span className="hidden md:inline">Update Details</span>
                </UpdateProjectDialog>
                )}
                {userRole === 'Admin' && (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/dashboard/projects/${project.id}/documents`}>
                      <FileText />
                       <span className="hidden md:inline">Documents</span>
                    </Link>
                  </Button>
                )}
                
                {children}
            </div>
            <ProjectExporter project={project} />
        </div>
        
        <Separator />
        
        <div className="space-y-6">
            <h3 className="font-semibold text-md">Project Information</h3>
            <div className="grid grid-cols-1 gap-x-4 gap-y-6">
              <DetailItem Icon={User} label="Facilitator" value={facilitatorName} />
              <DetailItem Icon={FileText} label="ECC/CNC No." value={project.eccCncNumber} />
              <DetailItem Icon={Calendar} label="Start Date" value={new Date(project.startDate).toLocaleDateString()} />
              <DetailItem Icon={Clock} label="Duration" value={`${project.durationDays} days`} />
              <DetailItem Icon={Target} label="Target Volume" value={`${project.targetVolume.toLocaleString()} m³`} />
              <DetailItem Icon={Banknote} label="Project Cost" value={`₱${project.projectCost.toLocaleString()}`} />
              <DetailItem Icon={Building} label="Office" value={project.office} />
              <DetailItem Icon={UserCheck} label="Dredge Master" value={project.dredgeMaster} />
              <DetailItem Icon={UserCheck} label="Project Engineer" value={project.projectEngineer} />
              <DetailItem Icon={MapPin} label="Coordinates" value={project.coordinates} />
            </div>
        </div>

        <Separator />
        <div className="grid gap-4">
            <h3 className="font-semibold text-md flex items-center gap-2"><HardHat className="h-4 w-4" /> Equipment</h3>
            <div className="flex flex-wrap gap-2">
            {project.equipment.map((item, index) => (
                <Badge key={index} variant="outline">
                    {item}
                </Badge>
            ))}
            </div>
        </div>
         {project.crew && project.crew.length > 0 && (
            <>
                <Separator />
                <div className="grid gap-4">
                    <h3 className="font-semibold text-md flex items-center gap-2"><Users2 className="h-4 w-4" /> Crew Members</h3>
                    <div className="space-y-2">
                        {project.crew.map((member, index) => (
                            <div key={index} className="flex justify-between items-center text-sm p-2 bg-muted/50 rounded-md">
                                <span className="font-medium">{member.name}</span>
                                <span className="text-muted-foreground">{member.position}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </>
        )}
        {project.adminNotes.length > 0 && (
          <>
            <Separator />
            <div className="grid gap-2">
              <h3 className="font-semibold text-md">Admin Notes</h3>
              <div className="text-sm p-3 bg-secondary/50 rounded-md border border-secondary">
                {project.adminNotes[0]}
              </div>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
