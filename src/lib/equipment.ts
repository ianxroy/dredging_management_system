
export const equipmentData = [
    { dpcn: 'K4-12', type: 'Amphibious Excavator', model: 'DOOSAN DX140AM' },
    { dpcn: 'K4-34', type: 'Amphibious Excavator', model: 'DOOSAN DX225AM' },
    { dpcn: 'K4-45', type: 'Amphibious Excavator', model: 'DOOSAN DX225AM' },
    { dpcn: 'K4-58', type: 'Amphibious Excavator', model: 'VOLVO EC300DL' },
    { dpcn: 'K4-59', type: 'Amphibious Excavator', model: 'DOOSAN DX225AM' },
    { dpcn: 'K4-97', type: 'Amphibious Excavator', model: 'VOLVO EC300DL' },
    { dpcn: 'K4-98', type: 'Amphibious Excavator', model: 'REMO/KOBELCO SR210' },
    { dpcn: 'K4-109', type: 'Amphibious Excavator', model: 'XCMG 210DSLG' },
    { dpcn: 'K3-27', type: 'Multipurpose Amphibious Dredger', model: 'WATERMASTER V' },
    { dpcn: 'K3-40', type: 'Multipurpose Amphibious Dredger', model: 'WATERMASTER V' },
    { dpcn: 'F16-71', type: 'Crawler Excavator', model: 'DOOSAN DX420LC' },
    { dpcn: 'F16-106', type: 'Crawler Excavator', model: 'DOOSAN 530DX-7M' },
    { dpcn: 'L1-1709', type: 'Bulldozer', model: 'DRESSTA' },
    { dpcn: 'L1-1708', type: 'Bulldozer', model: 'SHANTUI' },
    { dpcn: 'F16-162', type: 'Crawler Excavator', model: 'DOOSAN DX220LC' },
];


export const dpcnToTypeMap = equipmentData.reduce((acc, item) => {
    acc[item.dpcn] = item.type;
    return acc;
}, {} as Record<string, string>);

export const allDpcn = equipmentData.map(item => item.dpcn);
