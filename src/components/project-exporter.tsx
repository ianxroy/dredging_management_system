
'use client';

import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx-js-style';
import { Button } from './ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { Project, ExcelTemplate, Material, CrewMember, ProgressUpdate } from '@/lib/types';
import { format } from 'date-fns';
import { getExcelTemplate } from '@/app/actions';

interface ProjectExporterProps {
  project: Project;
  children: React.ReactNode;
}

export function ProjectExporter({ project, children }: ProjectExporterProps) {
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

  const findHeaderRow = (ws: XLSX.WorkSheet, header: string): number => {
      const range = XLSX.utils.decode_range(ws['!ref'] as string);
      for (let R = range.s.r; R <= range.e.r; ++R) {
          const cell = ws[XLSX.utils.encode_cell({c: 0, r: R})]; // Assuming header is in column A
          if (cell && cell.v === header) {
              return R;
          }
      }
      return -1;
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
            'FinalHourmeterReading': completionData?.finalHourmeterReading?.toLocaleString() ?? 'N/A',
            'TotalHoursOperated': completionData?.totalHoursOperated ?? 'N/A',
            'DredgingProjectId': project.dredgingProjectId,
            'ProjectDurationDays': project.durationDays,
            'NumberOfDaysOperated': daysOperated,
            'EccCncNumber': project.eccCncNumber,
            'TargetVolume': project.targetVolume.toLocaleString(),
            'TotalVolumeDredged': totalVolumeDredged.toLocaleString(),
            'DateStarted': format(new Date(project.startDate), 'MM/dd/yyyy'),
            'FundingSource': project.fundingSource,
            'ProjectCost': `₱${project.projectCost.toLocaleString()}`,
            'SupportEquipment': project.equipment.slice(1).join(', '),
            'Office': project.office,
            'Region': 'V',
            'ProjectEngineer': project.projectEngineer,
            'DredgeMaster': project.dredgeMaster,
            'PeriodCovered': periodCovered,
        };

        const newWorkbook = XLSX.utils.book_new();

        workbook.SheetNames.forEach(sheetName => {
            const ws = workbook.Sheets[sheetName];
            const originalJson = XLSX.utils.sheet_to_json(ws, { header: 1 });
            
            // 1. Replace all single placeholders
            const replacedJson = originalJson.map(row => 
                (row as any[]).map(cell => 
                    typeof cell === 'string' ? replacePlaceholders(cell, projectData) : cell
                )
            );
            const newWs = XLSX.utils.aoa_to_sheet(replacedJson, { cellStyles: true });
            newWs['!merges'] = ws['!merges'];
            newWs['!cols'] = ws['!cols'];

            // 2. Handle Daily Progress Log table
            const dailyLogHeaderRowIndex = findHeaderRow(newWs, 'Date');
            if (dailyLogHeaderRowIndex !== -1) {
                const dailyLogData = project.progressUpdates.map(update => [
                    format(new Date(update.date), 'MM/dd/yyyy'),
                    update.dredgingHours,
                    update.hourMeterReading,
                    update.cutDepth,
                    update.cutAdvance,
                    update.cutWidth,
                    update.volumeDredged,
                    update.fuelConsumedDredge,
                    update.fuelConsumedSupport,
                    update.fuelIssuanceNo,
                    update.fuelIssuanceLitres,
                    update.fuelBalanceInStock,
                    update.fuelTotalStock,
                    update.fuelCost,
                    update.activitiesPerformed,
                ]);
                XLSX.utils.sheet_add_aoa(newWs, dailyLogData, { origin: `A${dailyLogHeaderRowIndex + 2}` });
            }

            // 3. Handle Crew Members table
            const crewHeaderRowIndex = findHeaderRow(newWs, 'Crew Members:');
            if (crewHeaderRowIndex !== -1) {
                const crewData = (project.crew || []).map(member => [
                    member.name,
                    member.position,
                    '', // Rate - not in base crew data
                    '', // Days
                    '', // Cost
                ]);
                 XLSX.utils.sheet_add_aoa(newWs, crewData, { origin: `A${crewHeaderRowIndex + 2}` });
            }
            
            // 4. Handle Materials Supplied table
            const materialsHeaderRowIndex = findHeaderRow(newWs, 'Other Materials Supplied:');
            if (materialsHeaderRowIndex !== -1) {
                 const allMaterials = project.progressUpdates.flatMap(u => u.materials || []);
                 const materialData = allMaterials.map(mat => [
                    mat.quantity,
                    mat.unit,
                    mat.description,
                    mat.cost,
                    format(new Date(mat.dateDelivered), 'MM/dd/yyyy'),
                 ]);
                 XLSX.utils.sheet_add_aoa(newWs, materialData, { origin: `I${materialsHeaderRowIndex + 2}` });
            }


            XLSX.utils.book_append_sheet(newWorkbook, newWs, sheetName);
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
      {children}
    </Button>
  );
}
