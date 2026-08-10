import { 
    defaultEnergy,
    defaultPerformance,
    defaultProtein,
    defaultLipids,
    defaultMicros,
    defaultBioactives,
    defaultSystemHealth
} from './nutritionHelpers';

export const flattenOptions = (obj, prefix = '', groupName = '') => {
    let options = [];
    for (const key in obj) {
        if (typeof obj[key] === 'object' && obj[key] !== null) {
            options = options.concat(flattenOptions(obj[key], `${prefix}${key}.`, groupName));
        } else if (typeof obj[key] === 'number') {
            const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
            options.push({ value: `${prefix}${key}`, label, group: groupName });
        }
    }
    return options;
};

export const SORT_OPTIONS = [
    { value: 'financials.price', label: 'Price (per 100g)', group: 'General' },
    ...flattenOptions(defaultEnergy, 'energy_and_metabolism.', 'Energy & Metabolism'),
    ...flattenOptions(defaultProtein, 'protein_and_collagen_profile.', 'Protein & Collagen'),
    ...flattenOptions(defaultLipids, 'lipid_optimization.', 'Lipids'),
    ...flattenOptions(defaultMicros, 'micronutrient_optimization.', 'Micronutrients'),
    ...flattenOptions(defaultPerformance, 'athletic_performance_matrix.', 'Performance'),
    ...flattenOptions(defaultBioactives, 'bioactive_payload.', 'Bioactives'),
    ...flattenOptions(defaultSystemHealth, 'system_specific_health.', 'System Health')
];

export const groupedOptions = SORT_OPTIONS.reduce((acc, curr) => {
    if (!acc[curr.group]) acc[curr.group] = [];
    acc[curr.group].push(curr);
    return acc;
}, {});

export const applySorting = (items, sortBy, sortDirection) => {
    return items.sort((a, b) => {
        if (!sortBy) return 0;
        
        const getStandardized = (item, path) => {
            const data = item.totalNutrition || item;
            const raw = path.split('.').reduce((acc, part) => acc && acc[part], data) || 0;
            if (path === 'financials.price') {
                const weight = data.financials?.weight || 100;
                return weight > 0 ? (raw / weight) * 100 : 0;
            }
            const servingSize = data.servingSize?.amount || 100;
            return servingSize > 0 ? (raw / servingSize) * 100 : raw;
        };

        const valA = getStandardized(a, sortBy);
        const valB = getStandardized(b, sortBy);
        
        return sortDirection === 'desc' ? valB - valA : valA - valB;
    });
};
