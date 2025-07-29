

'use client';

import { useState, useEffect } from 'react';
import { StatCard } from '@/components/stat-card';
import { CheckCircle, Package, Users, FileText, Wrench, PlusCircle, UserCheck, Mail, Activity } from 'lucide-react';
import { ProjectsTable } from '@/components/projects-table';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getProjects, getUsers, getEquipment, getRegistrationRequests, getProjectRequests } from '../actions';
import { DashboardMap } from './_components/dashboard-map';
import type { Region, Project } from '@/lib/types';
import { useDashboardRegion } from './layout';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { selectedRegion } = useDashboardRegion();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    ongoingProjects: 0,
    completedProjects: 0,
    pendingProjectRequests: 0,
    pendingRegistrations: 0,
  });
  const [projects, setProjects] = useState<Project[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  useEffect(() => {
    async function fetchData(region: Region) {
      setLoading(true);
      const regionFilter = region === 'National' ? undefined : region;

      const [
        fetchedProjects,
        fetchedUsers,
        fetchedRegistrationRequests,
        fetchedProjectRequests,
      ] = await Promise.all([
        getProjects(regionFilter),
        getUsers(regionFilter),
        getRegistrationRequests(regionFilter),
        getProjectRequests(regionFilter),
      ]);
      
      setProjects(fetchedProjects);
      setAllUsers(fetchedUsers);
      
      setStats({
        ongoingProjects: fetchedProjects.filter(p => !p.completionData).length,
        completedProjects: fetchedProjects.filter(p => p.completionData).length,
        pendingProjectRequests: fetchedProjectRequests.length,
        pendingRegistrations: fetchedRegistrationRequests.length,
      });

      setLoading(false);
    }
    fetchData(selectedRegion);
  }, [selectedRegion]);


  if (loading) {
    return (
        <div className='space-y-8'>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
                <Skeleton className="h-28" />
            </div>
             <Card>
                <CardHeader>
                    <Skeleton className="h-8 w-1/2" />
                    <Skeleton className="h-4 w-3/4" />
                </CardHeader>
                <CardContent>
                    <Skeleton className="h-[500px] w-full" />
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className='space-y-8'>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard 
          title="Ongoing Projects"
          value={stats.ongoingProjects.toString()}
          Icon={Activity}
          href="/dashboard/projects"
        />
        <StatCard 
          title="Completed Projects"
          value={stats.completedProjects.toString()}
          Icon={CheckCircle}
          href="/dashboard/projects"
        />
        <StatCard 
          title="Pending Requests"
          value={stats.pendingProjectRequests.toString()}
          Icon={Mail}
          href="/dashboard/requests"
        />
         <StatCard 
          title="Pending Registrations"
          value={stats.pendingRegistrations.toString()}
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
