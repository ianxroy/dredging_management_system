
import type { Region } from './types';

interface EquipmentSeedData {
    dpcn: string;
    type: string;
    model: string;
    region: Region;
}

export const equipmentData: EquipmentSeedData[] = [
    { dpcn: 'K4-12', type: 'Amphibious Excavator', model: 'DOOSAN DX140AM', region: 'Region V' },
    { dpcn: 'K4-34', type: 'Amphibious Excavator', model: 'DOOSAN DX225AM', region: 'Region V' },
    { dpcn: 'K4-45', type: 'Amphibious Excavator', model: 'DOOSAN DX225AM', region: 'Region V' },
    { dpcn: 'K4-58', type: 'Amphibious Excavator', model: 'VOLVO EC300DL', region: 'NCR' },
    { dpcn: 'K4-59', type: 'Amphibious Excavator', model: 'DOOSAN DX225AM', region: 'Region IV-A' },
    { dpcn: 'K4-97', type: 'Amphibious Excavator', model: 'VOLVO EC300DL', region: 'Region VII' },
    { dpcn: 'K4-98', type: 'Amphibious Excavator', model: 'REMO/KOBELCO SR210', region: 'Region VII' },
    { dpcn: 'K4-109', type: 'Amphibious Excavator', model: 'XCMG 210DSLG', region: 'Region X' },
    { dpcn: 'K3-27', type: 'Multipurpose Amphibious Dredger', model: 'WATERMASTER V', region: 'Region I' },
    { dpcn: 'K3-40', type: 'Multipurpose Amphibious Dredger', model: 'WATERMASTER V', region: 'Region III' },
    { dpcn: 'F16-71', type: 'Crawler Excavator', model: 'DOOSAN DX420LC', region: 'Region V' },
    { dpcn: 'F16-106', type: 'Crawler Excavator', model: 'DOOSAN 530DX-7M', region: 'Region XI' },
    { dpcn: 'L1-1709', type: 'Bulldozer', model: 'DRESSTA', region: 'Region V' },
    { dpcn: 'L1-1708', type: 'Bulldozer', model: 'SHANTUI', region: 'CAR' },
    { dpcn: 'F16-162', type: 'Crawler Excavator', model: 'DOOSAN DX220LC', region: 'BARMM' },
];


export const dpcnToTypeMap = equipmentData.reduce((acc, item) => {
    acc[item.dpcn] = item.type;
    return acc;
}, {} as Record<string, string>);

export const allDpcn = equipmentData.map(item => item.dpcn);
