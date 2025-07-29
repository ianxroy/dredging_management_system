

import { StatCard } from '@/components/stat-card';
import { CheckCircle, Package, Users, FileText, Wrench, PlusCircle, UserCheck, Mail, Activity } from 'lucide-react';
import { ProjectsTable } from '@/components/projects-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getProjects, getUsers, getEquipment, getRegistrationRequests, getProjectRequests } from '../actions';
import { DashboardMap } from './_components/dashboard-map';
import type { Region } from '@/lib/types';

interface DashboardPageProps {
  selectedRegion?: Region;
}

const GreenDotIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="8" cy="8" r="4" fill="#22C55E" />
    <circle cx="8" cy="8" r="4" fill="#22C55E" className="animate-ping" />
  </svg>
);


export default async function DashboardPage({ selectedRegion = 'National' }: DashboardPageProps) {
  const regionFilter = selectedRegion === 'National' ? undefined : selectedRegion;

  const projects = await getProjects(regionFilter);
  const allUsers = await getUsers(regionFilter);
  const allEquipment = await getEquipment(); // Equipment is global for now
  const registrationRequests = await getRegistrationRequests(regionFilter);
  const projectRequests = await getProjectRequests(regionFilter);

  const ongoingProjects = projects.filter(p => !p.completionData).length;
  const completedProjects = projects.filter(p => p.completionData).length;
  const pendingRegistrations = registrationRequests.length;
  const pendingProjectRequests = projectRequests.length;
  
  const totalDocuments = projects.reduce((acc, p) => {
    const initialDocs = p.initialDocuments?.length || 0;
    const updateDocs = p.progressUpdates?.filter(u => u.attachmentUrl).length || 0;
    return acc + initialDocs + updateDocs;
  }, 0);


  return (
    <div className='space-y-8'>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Ongoing Projects"
          value={ongoingProjects.toString()}
          Icon={Activity}
          href="/dashboard/projects"
        />
        <StatCard 
          title="Completed Projects"
          value={completedProjects.toString()}
          Icon={CheckCircle}
          href="/dashboard/projects"
        />
        <StatCard 
          title="Pending Requests"
          value={pendingProjectRequests.toString()}
          Icon={Mail}
          href="/dashboard/requests"
        />
         <StatCard 
          title="Pending Registrations"
          value={pendingRegistrations.toString()}
          Icon={UserCheck}
          href="/dashboard/user-requests"
        />
      </div>
      
      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Projects Map</CardTitle>
          <CardDescription>
            An overview of all project locations for {selectedRegion}. Click a pin to see the project name.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DashboardMap projects={projects} />
        </CardContent>
      </Card>


      <div className="space-y-6">
         <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight font-headline">Project Overview</h2>
              <p className="text-muted-foreground">An overview of all dredging projects for {selectedRegion}.</p>
            </div>
          </div>
        
        <Card>
          <CardContent className="p-0">
             <ProjectsTable projects={projects} users={allUsers} userRole="Admin" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
