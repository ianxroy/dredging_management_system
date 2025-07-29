

'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { ProjectCard } from "@/components/project-card";
import { getProjects } from "@/app/actions";
import { FolderSearch } from "lucide-react";
import type { Project, Region } from '@/lib/types';
import { RegionSelector } from '@/components/region-selector';
import { Skeleton } from '@/components/ui/skeleton';

export default function PublicProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProjects = useCallback(async (region?: Region) => {
    setLoading(true);
    const fetchedProjects = await getProjects(region);
    setProjects(fetchedProjects);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchProjects(); // Initial fetch for all regions
  }, [fetchProjects]);

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow">
        <section className="w-full py-12 md:py-24 lg:py-32">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center mb-12">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl font-headline">
                Public Projects
              </h1>
              <p className="max-w-[700px] text-muted-foreground md:text-xl">
                An overview of ongoing and completed dredging projects in DPWH.
              </p>
              <RegionSelector onRegionChange={(region) => fetchProjects(region === 'National' ? undefined : region)} />
            </div>
            {loading ? (
                 <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-96 w-full" />)}
                </div>
            ) : projects.length > 0 ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            ) : (
              <div className="text-center text-muted-foreground py-16 flex flex-col items-center gap-4">
                <FolderSearch className="w-16 h-16" />
                <h3 className="text-xl font-semibold">No Projects Found</h3>
                <p>There are currently no public projects to display for this region. Please check back later.</p>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
