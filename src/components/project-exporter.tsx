'use client';

import React, { useEffect, useState } from 'react';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { Button } from './ui/button';
import { Download, Loader2 } from 'lucide-react';
import type { Project, ExcelTemplate } from '@/lib/types';
import { format } from 'date-fns';
import { getExcelTemplate } from '@/app/actions';

interface ProjectExporterProps {
  project: Project;
  children: React.ReactNode;
}

// Function to convert base64 to ArrayBuffer
const base64ToArrayBuffer = (base64: string) => {
    const binaryString = window.atob(base64);
    const len = binaryString.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
    }
    return bytes.buffer;
};


export function ProjectExporter({ project, children }: ProjectExporterProps) {
  const [template, setTemplate] = useState<ExcelTemplate | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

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

  const findPlaceholderPosition = (worksheet: ExcelJS.Worksheet, placeholder: string): { row: number, col: number } | null => {
      let position: { row: number, col: number } | null = null;
      worksheet.eachRow((row, rowNumber) => {
          row.eachCell((cell, colNumber) => {
              if (typeof cell.value === 'string' && cell.value.includes(placeholder)) {
                  position = { row: rowNumber, col: colNumber };
                  return false; // break loops
              }
          });
          if(position) return false;
      });
      return position;
  };
  
  const handleExport = async () => {
    if (loading || exporting) return;
    if (!template || !template.data) {
      alert("Excel template has not been uploaded. Please go to the 'Reports & Templates' page in the admin dashboard to upload a template.");
      return;
    }

    setExporting(true);
    try {
        const arrayBuffer = base64ToArrayBuffer(template.data);
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.load(arrayBuffer);

        const completionData = project.completionData;
        const totalVolumeDredged = project.progressUpdates.reduce((acc, u) => acc + (u.volumeDredged || 0), 0);
        const daysOperated = completionData ? new Set(project.progressUpdates.map(u => new Date(u.date).toDateString())).size : 'N/A';
        const periodCovered = completionData
            ? `${format(new Date(project.startDate), 'MM/dd/yyyy')} - ${format(new Date(completionData.completionDate), 'MM/dd/yyyy')}`
            : `${format(new Date(project.startDate), 'MM/dd/yyyy')} - Present`;
        
        const finalHourmeterReading = Math.max(0, ...project.progressUpdates.map(u => u.hourMeterReading || 0));
        const totalHoursOperated = completionData?.totalHoursOperated ?? 'N/A';
        
        const placeholderData: Record<string, any> = {
            '{{ProjectName}}': project.name,
            '{{ProjectLocation}}': project.location,
            '{{DredgingProjectId}}': project.dredgingProjectId,
            '{{Office}}': project.office,
            '{{Region}}': 'V',
            '{{PeriodCovered}}': periodCovered,
            '{{DredgeDpcn}}': project.equipment?.[0] || 'N/A',
            '{{EquipmentType}}': 'N/A', // This needs to be defined if used
            '{{FinalHourmeterReading}}': completionData?.finalHourmeterReading?.toLocaleString() ?? finalHourmeterReading.toLocaleString(),
            '{{TotalHoursOperated}}': totalHoursOperated,
            '{{ProjectDurationDays}}': project.durationDays,
            '{{NumberOfDaysOperated}}': daysOperated,
            '{{EccCncNumber}}': project.eccCncNumber,
            '{{TargetVolume}}': project.targetVolume.toLocaleString(),
            '{{TotalVolumeDredged}}': totalVolumeDredged.toLocaleString(),
            '{{DateStarted}}': format(new Date(project.startDate), 'MM/dd/yyyy'),
            '{{FundingSource}}': project.fundingSource,
            '{{ProjectCost}}': project.projectCost > 0 ? project.projectCost : 'N/A', // ExcelJS handles currency formatting better
            '{{SupportEquipment}}': project.equipment.slice(1).join(', ') || 'N/A',
            '{{ProjectEngineer}}': project.projectEngineer,
            '{{DredgeMaster}}': project.dredgeMaster,
        };

        workbook.eachSheet(worksheet => {
            // Replace simple placeholders
            worksheet.eachRow({ includeEmpty: true }, (row) => {
                row.eachCell({ includeEmpty: true }, (cell) => {
                    if (cell.value && typeof cell.value === 'string') {
                        let originalValue = cell.value;
                        Object.keys(placeholderData).forEach(key => {
                            const regex = new RegExp(key.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'), 'g');
                            if (regex.test(originalValue)) {
                                originalValue = originalValue.replace(regex, placeholderData[key]);
                            }
                        });
                        cell.value = originalValue;
                    }
                });
            });
            
            // Handle dynamic tables
            const tables = [
                {
                    placeholder: '{{DailyUpdatesStart}}',
                    data: project.progressUpdates.map(update => ([
                        format(new Date(update.date), 'd'), update.dredgingHours || 0, update.hourMeterReading || 0,
                        update.cutDepth || 0, update.cutAdvance || 0, update.cutWidth || 0, update.volumeDredged || 0,
                        update.fuelConsumedDredge || 0, update.fuelConsumedSupport || 0, update.fuelIssuanceNo || '',
                        update.fuelIssuanceLitres || 0, update.fuelBalanceInStock || 0, update.fuelTotalStock || 0,
                        update.fuelCost || 0, update.activitiesPerformed || ''
                    ]))
                },
                {
                    placeholder: '{{CrewListStart}}',
                    data: (project.crew || []).map(member => [member.name, member.position])
                },
                {
                    placeholder: '{{MaterialsListStart}}',
                    data: project.progressUpdates.flatMap(u => u.materials || []).map(mat => [
                        mat.quantity, mat.unit, mat.description, mat.cost, format(new Date(mat.dateDelivered), 'MM/dd/yyyy')
                    ])
                }
            ];

            tables.forEach(({ placeholder, data }) => {
                const startPos = findPlaceholderPosition(worksheet, placeholder);
                if (startPos) {
                    const placeholderRow = worksheet.getRow(startPos.row);
                    const placeholderCell = placeholderRow.getCell(startPos.col);
                    placeholderCell.value = null; // Clear placeholder

                    if (data.length > 0) {
                        worksheet.spliceRows(startPos.row + 1, 0, ...data.slice(1).map(() => []));
                        
                        data.forEach((rowData, rowIndex) => {
                            const newRow = worksheet.getRow(startPos.row + rowIndex);
                            newRow.values = rowData;

                            // Copy styles from placeholder row to new rows
                            placeholderRow.eachCell({ includeEmpty: true }, (cell, colNumber) => {
                                const newCell = newRow.getCell(colNumber);
                                newCell.style = JSON.parse(JSON.stringify(cell.style)); // Deep copy style
                            });
                            newRow.commit();
                        });
                    }
                }
            });
        });

        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
        saveAs(blob, `${project.dredgingProjectId || 'Project'}_Report.xlsx`);

    } catch (error) {
        console.error("Error generating excel file:", error);
        alert("Failed to generate Excel file. The template might be corrupted or invalid.");
    } finally {
        setExporting(false);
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
    <Button variant="outline" size="sm" onClick={handleExport} disabled={exporting} className="flex-shrink-0">
      {exporting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : children}
    </Button>
  );
}
