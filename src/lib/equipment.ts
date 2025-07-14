export const equipmentData = {
    'Amphibious Excavator': [
        'K4-12', 'K4-34', 'K4-45', 'K4-58',
        'K4-59', 'K4-97', 'K4-98', 'K4-109'
    ],
    'Multipurpose Amphibious Dredger': [
        'K3-27', 'K3-40'
    ],
    'Crawler Excavator': [
        'F16-71', 'F16-106', 'F16-162'
    ],
    'Bulldozer': [
        'L1-1709', 'L1-1708'
    ]
};

export const dpcnToTypeMap = Object.entries(equipmentData).reduce((acc, [type, dpcns]) => {
    dpcns.forEach(dpcn => {
        acc[dpcn] = type;
    });
    return acc;
}, {} as Record<string, string>);

export const allDpcn = Object.values(equipmentData).flat();
