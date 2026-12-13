// Mock reference data for the proposal pages (frontend-only, no backend).
// Shapes mirror the zest-data-api relational model so wiring to the real
// endpoints later (/feedstocks, /fungal-strains, /media-recipes,
// /equipment-setups) is a drop-in swap. Values draw on ZEST D1.1/D1.2/D1.4.

// Feedstocks — agri-food side streams (D1.2 tested materials).
export const FEEDSTOCKS = [
    {
        feedstock_id: 'FS-01',
        feedstock_name: 'Pressed sugar beet pulp',
        category: 'sugar beet side stream',
        physical_form: 'pressed',
        fraction: 'solid fraction',
        processing_status: 'pressed',
        composition: { sugars_pct: 18.5, protein_pct: 9.2, fat_pct: 0.8, energy_kcal: 240 }
    },
    {
        feedstock_id: 'FS-02',
        feedstock_name: 'Dried sugar beet pulp',
        category: 'sugar beet side stream',
        physical_form: 'dried',
        fraction: 'whole material',
        processing_status: 'dried',
        composition: { sugars_pct: 24.0, protein_pct: 9.6, fat_pct: 0.9, energy_kcal: 290 }
    },
    {
        feedstock_id: 'FS-03',
        feedstock_name: 'Pelleted sugar beet pulp',
        category: 'sugar beet side stream',
        physical_form: 'pelleted',
        fraction: 'whole material',
        processing_status: 'pelleted',
        composition: { sugars_pct: 23.1, protein_pct: 9.4, fat_pct: 0.9, energy_kcal: 285 }
    },
    {
        feedstock_id: 'FS-04',
        feedstock_name: "Brewer's spent grain — liquid fraction",
        category: 'brewing side stream',
        physical_form: 'liquid',
        fraction: 'liquid fraction',
        processing_status: 'raw',
        composition: { sugars_pct: 4.2, protein_pct: 6.1, fat_pct: 1.4, energy_kcal: 70 }
    },
    {
        feedstock_id: 'FS-05',
        feedstock_name: "Brewer's spent grain — solid fraction",
        category: 'brewing side stream',
        physical_form: 'solid fraction',
        fraction: 'solid fraction',
        processing_status: 'pressed',
        composition: { sugars_pct: 3.0, protein_pct: 24.5, fat_pct: 8.2, energy_kcal: 310 }
    },
    {
        feedstock_id: 'FS-06',
        feedstock_name: 'Wheat molasses',
        category: 'molasses',
        physical_form: 'liquid',
        fraction: 'whole material',
        processing_status: 'raw',
        composition: { sugars_pct: 48.0, protein_pct: 4.5, fat_pct: 0.2, energy_kcal: 300 }
    }
];

// Fungal species/strains (D1.1 candidate species; L. squarrosulus best in D1.2).
export const FUNGI = [
    {
        fungi_id: 'FG-01',
        scientific_name: 'Lentinus squarrosulus',
        strain_identifier: 'ZEST-LS-01',
        growth_performance_class: 'high',
        suitability_status: 'promising'
    },
    {
        fungi_id: 'FG-02',
        scientific_name: 'Pleurotus sapidus',
        strain_identifier: 'ZEST-PS-02',
        growth_performance_class: 'high',
        suitability_status: 'promising'
    },
    {
        fungi_id: 'FG-03',
        scientific_name: 'Flammulina velutipes',
        strain_identifier: 'ZEST-FV-03',
        growth_performance_class: 'medium',
        suitability_status: 'under evaluation'
    },
    {
        fungi_id: 'FG-04',
        scientific_name: 'Lentinula edodes',
        strain_identifier: 'ZEST-LE-04',
        growth_performance_class: 'medium',
        suitability_status: 'under evaluation'
    },
    {
        fungi_id: 'FG-05',
        scientific_name: 'Armillaria tabescens',
        strain_identifier: 'ZEST-AT-05',
        growth_performance_class: 'low',
        suitability_status: 'needs optimisation'
    }
];

export const MEDIA_RECIPES = [
    { media_recipe_id: 'MR-01', recipe_name: 'Basal glucose–yeast extract', recipe_type: 'defined' },
    { media_recipe_id: 'MR-02', recipe_name: 'Side-stream hydrolysate base', recipe_type: 'complex' },
    { media_recipe_id: 'MR-03', recipe_name: 'Molasses minimal salts', recipe_type: 'defined' }
];

export const EQUIPMENT = [
    { equipment_setup_id: 'EQ-01', reactor_type: 'Shake flask 500 mL', total_volume: 0.5 },
    { equipment_setup_id: 'EQ-02', reactor_type: 'Stirred-tank 5 L (Applikon)', total_volume: 5 },
    { equipment_setup_id: 'EQ-03', reactor_type: 'Pilot bioreactor 180 L', total_volume: 180 }
];

// OPC-UA channels surfaced through Orion as DeviceMeasurement attributes.
export const CHANNELS = [
    { key: 'do_pct', label: 'Dissolved O₂', unit: '%', category: 'environment', base: 60, amp: 12 },
    { key: 'temp_c', label: 'Temperature', unit: '°C', category: 'environment', base: 25, amp: 0.4 },
    { key: 'ph', label: 'pH', unit: 'pH', category: 'environment', base: 5.6, amp: 0.25 },
    { key: 'rpm', label: 'Agitation', unit: 'rpm', category: 'operation', base: 180, amp: 90 },
    { key: 'airflow', label: 'Airflow', unit: 'L/min', category: 'operation', base: 80, amp: 4 },
    { key: 'pressure', label: 'Head pressure', unit: 'bar', category: 'environment', base: 0.3, amp: 0.03 },
    { key: 'offgas_o2', label: 'Off-gas O₂', unit: '%', category: 'offgas', base: 20.9, amp: 0.3 },
    { key: 'offgas_co2', label: 'Off-gas CO₂', unit: '%', category: 'offgas', base: 0.3, amp: 0.25 }
];

// OPC-UA devices/reactors streaming into Orion (the southbound pipeline).
export const DEVICES = [
    {
        device_id: 'DEV-01',
        name: 'Reactor R1 — BioPC',
        endpoint: 'opc.tcp://biopc.local:4840',
        tag_prefix: 'BioPC.ProcessVariables',
        status: 'streaming',
        channels: ['do_pct', 'temp_c', 'ph', 'rpm', 'airflow', 'pressure', 'offgas_o2', 'offgas_co2']
    },
    {
        device_id: 'DEV-02',
        name: 'Reactor R2 — DTI SCADA',
        endpoint: 'opc.tcp://dti-scada:4840',
        tag_prefix: 'DTI.Fermenter2',
        status: 'streaming',
        channels: ['do_pct', 'temp_c', 'ph', 'rpm', 'airflow']
    },
    {
        device_id: 'DEV-03',
        name: 'Pilot P1 — 180 L',
        endpoint: 'opc.tcp://pilot-line:4840',
        tag_prefix: 'Pilot.P1',
        status: 'idle',
        channels: ['do_pct', 'temp_c', 'rpm', 'airflow', 'pressure', 'offgas_o2', 'offgas_co2']
    }
];

export const PROCESS_MODES = ['shake-flask', 'batch', 'fed-batch', 'continuous'];
export const RUN_SCALES = ['lab', 'bench', 'pilot'];
export const SUITABILITY_STATUSES = [
    'promising',
    'under evaluation',
    'needs optimisation',
    'deprioritised',
    'not suitable'
];
// Record lifecycle (D1.4 Table 31).
export const CURATION_STATUSES = [
    'Draft',
    'Submitted',
    'Reviewed',
    'Approved internal',
    'Approved public',
    'Archived',
    'Invalidated'
];

export const byId = (list, key, id) => list.find((x) => x[key] === id) || null;
export const feedstock = (id) => byId(FEEDSTOCKS, 'feedstock_id', id);
export const fungus = (id) => byId(FUNGI, 'fungi_id', id);
export const media = (id) => byId(MEDIA_RECIPES, 'media_recipe_id', id);
export const equipment = (id) => byId(EQUIPMENT, 'equipment_setup_id', id);
export const channelMeta = (key) => CHANNELS.find((c) => c.key === key) || null;
