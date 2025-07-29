
'use client';

import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { PlusCircle } from "lucide-react";
import { ProjectsTable } from "@/components/projects-table";
import { getProjects, getUsers } from "@/app/actions";
import { Card, CardContent } from "@/components/ui/card";
import type { Region, Project, User } from "@/lib/types";
import { useDashboardRegion } from "../layout";
import { Skeleton } from '@/components/ui/skeleton';

export default function ProjectsPage() {
  const { selectedRegion } = useDashboardRegion();
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData(region: Region) {
      setLoading(true);
      const regionFilter = region === 'National' ? undefined : region;
      const [fetchedProjects, fetchedUsers] = await Promise.all([
        getProjects(regionFilter),
        getUsers(regionFilter)
      ]);
      setProjects(fetchedProjects);
      setUsers(fetchedUsers);
      setLoading(false);
    }
    fetchData(selectedRegion);
  }, [selectedRegion]);


  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight font-headline">Projects</h2>
          <p className="text-muted-foreground">Manage and track all dredging projects for {selectedRegion}.</p>
        </div>
      </div>
       <Card>
          <CardContent className="p-0">
            {loading ? (
                 <div className="p-4 space-y-2">
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-12 w-full" />
                 </div>
            ) : (
                <ProjectsTable projects={projects} users={users} userRole="Admin" />
            )}
          </CardContent>
        </Card>
    </div>
  );
}
