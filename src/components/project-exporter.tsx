
'use client';

import React, { useEffect, useState } from 'react';
import * as XLSX from 'xlsx-js-style';
import { Button } from './ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { Project, ExcelTemplate } from '@/lib/types';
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

  const replacePlaceholdersInSheet = (ws: XLSX.WorkSheet, projectData: Record<string, any>) => {
      const range = XLSX.utils.decode_range(ws['!ref'] as string);
      for (let R = range.s.r; R <= range.e.r; ++R) {
          for (let C = range.s.c; C <= range.e.c; ++C) {
              const cellAddress = XLSX.utils.encode_cell({c: C, r: R});
              const cell = ws[cellAddress];
              if (cell && cell.v && typeof cell.v === 'string') {
                  const originalValue = cell.v;
                  const newValue = originalValue.replace(/\{\{([\w\s.-]+)\}\}/g, (match, key) => {
                      const trimmedKey = key.trim();
                      return projectData.hasOwnProperty(trimmedKey) ? projectData[trimmedKey] : match;
                  });
                   if (originalValue !== newValue) {
                     cell.v = newValue;
                   }
              }
          }
      }
  };

  const findPlaceholderRow = (ws: XLSX.WorkSheet, placeholder: string): number => {
      const range = XLSX.utils.decode_range(ws['!ref'] as string);
      for (let R = range.s.r; R <= range.e.r; ++R) {
          for (let C = range.s.c; C <= range.e.c; ++C) {
              const cellAddress = XLSX.utils.encode_cell({c: C, r: R});
              const cell = ws[cellAddress];
              if (cell && cell.v && typeof cell.v === 'string' && cell.v.trim() === placeholder) {
                  // Clear the placeholder cell
                  cell.v = '';
                  return R;
              }
          }
      }
      return -1;
  };

  const handleExport = () => {
    if (loading) return;
    if (!template || !template.data) {
      alert("Excel template has not been uploaded. Please go to the 'Reports & Templates' page in the admin dashboard to upload a template.");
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
        
        const finalHourmeterReading = Math.max(0, ...project.progressUpdates.map(u => u.hourMeterReading || 0));

        const projectData: Record<string, any> = {
            'ProjectName': project.name,
            'ProjectLocation': project.location,
            'DredgingProjectId': project.dredgingProjectId,
            'Office': project.office,
            'Region': 'V',
            'PeriodCovered': periodCovered,
            'DredgeDpcn': project.equipment?.[0] || 'N/A',
            'EquipmentType': 'N/A', // This data is not in the project model
            'FinalHourmeterReading': completionData?.finalHourmeterReading?.toLocaleString() ?? finalHourmeterReading.toLocaleString(),
            'TotalHoursOperated': completionData?.totalHoursOperated ?? 'N/A',
            'ProjectDurationDays': project.durationDays,
            'NumberOfDaysOperated': daysOperated,
            'EccCncNumber': project.eccCncNumber,
            'TargetVolume': project.targetVolume.toLocaleString(),
            'TotalVolumeDredged': totalVolumeDredged.toLocaleString(),
            'DateStarted': format(new Date(project.startDate), 'MM/dd/yyyy'),
            'FundingSource': project.fundingSource,
            'ProjectCost': `₱${project.projectCost.toLocaleString()}`,
            'SupportEquipment': project.equipment.slice(1).join(', '),
            'ProjectEngineer': project.projectEngineer,
            'DredgeMaster': project.dredgeMaster,
        };
        
        workbook.SheetNames.forEach(sheetName => {
            const ws = workbook.Sheets[sheetName];
            
            replacePlaceholdersInSheet(ws, projectData);
            
            const dailyLogStartRow = findPlaceholderRow(ws, '{{DailyUpdatesStart}}');
            if (dailyLogStartRow !== -1) {
                const dailyLogData = project.progressUpdates.map(update => {
                    return [
                        format(new Date(update.date), 'd'),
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
                    ];
                });
                XLSX.utils.sheet_add_aoa(ws, dailyLogData, { origin: `A${dailyLogStartRow + 1}`, skipHeader: true });
            }

            const crewStartRow = findPlaceholderRow(ws, '{{CrewListStart}}');
            if (crewStartRow !== -1) {
                const crewData = (project.crew || []).map(member => [
                    member.name,
                    member.position,
                ]);
                 XLSX.utils.sheet_add_aoa(ws, crewData, { origin: `A${crewStartRow + 1}`, skipHeader: true });
            }
            
            const materialsStartRow = findPlaceholderRow(ws, '{{MaterialsListStart}}');
            if (materialsStartRow !== -1) {
                 const allMaterials = project.progressUpdates.flatMap(u => u.materials || []);
                 const materialData = allMaterials.map(mat => [
                    mat.quantity,
                    mat.unit,
                    mat.description,
                    mat.cost,
                    format(new Date(mat.dateDelivered), 'MM/dd/yyyy'),
                 ]);
                 XLSX.utils.sheet_add_aoa(ws, materialData, { origin: `I${materialsStartRow + 1}`, skipHeader: true });
            }

             if (ws['!cols']) {
                ws['!cols'] = [
                    { wch: 10 }, { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 10 },
                    { wch: 10 }, { wch: 18 }, { wch: 20 }, { wch: 20 }, { wch: 15 },
                    { wch: 15 }, { wch: 18 }, { wch: 15 }, { wch: 15 }, { wch: 30 }
                ];
            }
        });

        const fileName = `${project.dredgingProjectId || 'Project'}_Report.xlsx`;
        XLSX.writeFile(workbook, fileName, { cellStyles: true });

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
    <Button variant="outline" size="sm" onClick={handleExport} className="flex-shrink-0">
      {children}
    </Button>
  );
}
