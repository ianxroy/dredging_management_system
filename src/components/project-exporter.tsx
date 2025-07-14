
'use client';

import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx-js-style';
import { Button } from './ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { Project, ExcelTemplate, Material, CrewMember } from '@/lib/types';
import { format } from 'date-fns';
import { getExcelTemplate } from '@/app/actions';

interface ProjectExporterProps {
  project: Project;
}

export function ProjectExporter({ project }: ProjectExporterProps) {
  const [template, setTemplate] = useState<ExcelTemplate | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      try {
        const fetchedTemplate = await getExcelTemplate();
        setTemplate(fetchedTemplate);
      } catch (error) {
        console.error("Failed to fetch template", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTemplate();
  }, []);

  const replacePlaceholders = (text: string, projectData: Record<string, any>) => {
    if (typeof text !== 'string') return text;
    return text.replace(/\{\{([\w\s.-]+)\}\}/g, (match, key) => {
        const trimmedKey = key.trim();
        return projectData.hasOwnProperty(trimmedKey) ? projectData[trimmedKey] : match;
    });
  };

  const handleExport = () => {
    if (!template) {
      alert("Excel template is not available or has not been uploaded.");
      return;
    }

    try {
        const workbook = XLSX.read(template.data, { type: 'base64', cellStyles: true });

        // --- Prepare Project Data for Mail Merge ---
        const completionData = project.completionData;
        const totalVolumeDredged = project.progressUpdates.reduce((acc, u) => acc + (u.volumeDredged || 0), 0);
        const daysOperated = completionData ? new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size : 'N/A';
        const periodCovered = completionData
            ? `${format(new Date(project.startDate), 'MM/dd/yyyy')} - ${format(new Date(completionData.completionDate), 'MM/dd/yyyy')}`
            : `${format(new Date(project.startDate), 'MM/dd/yyyy')} - Present`;

        const projectData = {
            'ProjectName': project.name,
            'DredgeDpcn': project.equipment?.[0] || 'N/A',
            'EquipmentType': 'N/A', // This data is not in the project model
            'ProjectLocation': project.location,
            'FinalHourmeterReading': completionData?.finalHourmeterReading ?? 'N/A',
            'TotalHoursOperated': completionData?.totalHoursOperated ?? 'N/A',
            'DredgingProjectId': project.dredgingProjectId,
            'ProjectDurationDays': project.durationDays,
            'NumberOfDaysOperated': daysOperated,
            'EccCncNumber': project.eccCncNumber,
            'TargetVolume': project.targetVolume.toLocaleString(),
            'TotalVolumeDredged': totalVolumeDredged.toLocaleString(),
            'DateStarted': format(new Date(project.startDate), 'MM/dd/yyyy'),
            'FundingSource': project.fundingSource,
            'ProjectCost': project.projectCost.toLocaleString(),
            'SupportEquipment': project.equipment.slice(1).join(', '),
            'Office': project.office,
            'ProjectEngineer': project.projectEngineer,
            'DredgeMaster': project.dredgeMaster,
            'PeriodCovered': periodCovered,
        };

        const newWorkbook = XLSX.utils.book_new();

        workbook.SheetNames.forEach(sheetName => {
            const ws = workbook.Sheets[sheetName];
            const range = XLSX.utils.decode_range(ws['!ref'] as string);

            for (let R = range.s.r; R <= range.e.r; ++R) {
                for (let C = range.s.c; C <= range.e.c; ++C) {
                    const cell_address = { c: C, r: R };
                    const cell_ref = XLSX.utils.encode_cell(cell_address);
                    const cell = ws[cell_ref];
                    if (cell && cell.v) {
                        cell.v = replacePlaceholders(String(cell.v), projectData);
                        if (typeof cell.v === 'string' && cell.v.startsWith('{{')) {
                            cell.v = ''; // Clear unresolved placeholders
                        }
                    }
                }
            }
            XLSX.utils.book_append_sheet(newWorkbook, ws, sheetName);
        });

        const fileName = `${project.dredgingProjectId || 'Project'}_Report.xlsx`;
        XLSX.writeFile(newWorkbook, fileName);

    } catch(error) {
        console.error("Error generating excel file:", error);
        alert("Failed to generate Excel file. The template might be corrupted or invalid.");
    }
  };

  if (loading) {
    return (
      <Button variant="outline" size="sm" disabled>
        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        Loading...
      </Button>
    )
  }

  return (
    <Button variant="outline" size="sm" onClick={handleExport} disabled={!template}>
      <Download className="mr-2 h-4 w-4" />
      Export
    </Button>
  );
}
