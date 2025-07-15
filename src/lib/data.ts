import type { RemarkCategory } from './types';

export const remarkCategoriesMap: Record<RemarkCategory, string[]> = {
  'Planning / Prep': [
    'Pending DEDP',
    'pending approval of POW - DUPA',
    'For Application of ECC/CNC',
    'For Funding',
    'Ongoing procurement',
    'Not feasible',
  ],
  'Operational': [
    'Pending Mobilization',
    'Pending Operation',
    'Ongoing Operation',
    'Cancelled',
    'Idle',
    'Completed',
  ],
};

export const lguData = {
  provinces: {
    "Albay": [ "Bacacay", "Camalig", "Daraga", "Guinobatan", "Jovellar", "Legazpi", "Libon", "Ligao", "Malilipot", "Malinao (AY)", "Manito", "Oas", "Pio Duran", "Polangui", "Rapu-Rapu", "Santo Domingo (AY)", "Tabaco", "Tiwi" ],
    "Camarines Norte": [ "Basud (CN)", "Capalonga", "Daet", "Jose Panganiban", "Labo", "Mercedes", "Paracale", "San Lorenzo Ruiz", "San Vicente (CN)", "Santa Elena", "Talisay (CN)", "Vinzons" ],
    "Camarines Sur": [ "Baao", "Balatan", "Bato (CS)", "Bombon", "Buhi", "Bula", "Cabusao", "Calabanga", "Camaligan", "Canaman", "Caramoan", "Del Gallego", "Gainza", "Garchitorena", "Goa", "Iriga", "Lagonoy", "Libmanan", "Lupi", "Magarao", "Milaor", "Minalabac", "Nabua", "Naga (CS)", "Ocampo", "Pamplona (CS)", "Pasacao", "Pili", "Presentacion", "Ragay", "Sagnay", "San Fernando (CS)", "San Jose (CS)", "Sipocot", "Siruma", "Tigaon", "Tinambac" ],
    "Catanduanes": [ "Bagamanoc", "Baras (CT)", "Bato (CT)", "Caramoran", "Gigmoto", "Pandan (CT)", "Panganiban", "San Andres (CT)", "San Miguel (CT)", "Viga", "Virac" ],
    "Masbate": [ "Aroroy", "Baleno", "Balud", "Batuan (MS)", "Cataingan", "Cawayan", "Claveria (MS)", "Dimasalang", "Esperanza (MS)", "Mandaon", "Masbate", "Milagros", "Mobo", "Monreal", "Palanas", "Pio V Corpuz", "Placer (MS)", "San Fernando (MS)", "San Jacinto (MS)", "San Pascual (MS)", "Uson" ],
    "Sorsogon": [ "Barcelona", "Bulan", "Bulusan", "Casiguran (SO)", "Castilla", "Donsol", "Gubat", "Irosin", "Juban", "Magallanes (SO)", "Matnog", "Pilar (SO)", "Prieto Diaz", "Santa Magdalena", "Sorsogon" ]
  }
};
