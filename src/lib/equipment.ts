
import type { Region } from './types';

interface EquipmentSeedData {
    dpcn: string;
    type: string;
    model: string;
    region: Region;
}

// All seed data has been removed. Equipment should be added via the admin dashboard.
export const equipmentData: EquipmentSeedData[] = [];

export const dpcnToTypeMap = equipmentData.reduce((acc, item) => {
    acc[item.dpcn] = item.type;
    return acc;
}, {} as Record<string, string>);

export const allDpcn = equipmentData.map(item => item.dpcn);
