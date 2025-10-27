import fs from 'fs';
import path from 'path';
import { parse as parseCsv } from 'csv-parse/sync';

const DATA_ROOT = path.join(process.cwd(), 'data', 'workforce');

interface WorkforceDetailedRow {
  PRAC_CODE: string;
  PRAC_NAME: string;
  PCN_CODE?: string;
  PCN_NAME?: string;
  SUB_ICB_CODE?: string;
  SUB_ICB_NAME?: string;
  ICB_CODE?: string;
  ICB_NAME?: string;
  REGION_CODE?: string;
  REGION_NAME?: string;
  TOTAL_PATIENTS: string;
  TOTAL_MALE: string;
  TOTAL_FEMALE: string;
  TOTAL_UNKNOWN_GENDER: string;
  MALE_PATIENTS_0TO4: string;
  MALE_PATIENTS_5TO14: string;
  MALE_PATIENTS_15TO44: string;
  MALE_PATIENTS_45TO64: string;
  MALE_PATIENTS_65TO74: string;
  MALE_PATIENTS_75TO84: string;
  MALE_PATIENTS_85PLUS: string;
  FEMALE_PATIENTS_0TO4: string;
  FEMALE_PATIENTS_5TO14: string;
  FEMALE_PATIENTS_15TO44: string;
  FEMALE_PATIENTS_45TO64: string;
  FEMALE_PATIENTS_65TO74: string;
  FEMALE_PATIENTS_75TO84: string;
  FEMALE_PATIENTS_85PLUS: string;
  [key: string]: string | undefined;
}

interface WorkforceHighRow {
  PRAC_CODE: string;
  PRAC_NAME: string;
  STAFF_GROUP: string;
  DETAILED_STAFF_ROLE: string;
  MEASURE: string;
  VALUE: string;
}

interface WorkforceIndividualRow {
  YEAR: string;
  Month: string;
  STAFF_GROUP: string;
  DETAILED_STAFF_ROLE: string;
  AGE_BAND: string;
  AGE_YEARS: string;
  GENDER: string;
  FTE: string;
  [key: string]: string;
}

/**
 * Read and parse workforce detailed CSV for a specific practice and month
 */
export function getWorkforceDetailed(odsCode: string, month?: string): any | null {
  try {
    const monthToUse = month || getLatestMonth('detailed');
    if (!monthToUse) {
      return null;
    }

    const filePath = path.join(DATA_ROOT, `${monthToUse}.detailed.csv`);
    if (!fs.existsSync(filePath)) {
      console.warn(`Workforce detailed file not found: ${filePath}`);
      return null;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    const records = parseCsv(cleanContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true
    }) as WorkforceDetailedRow[];

    const practice = records.find(r => r.PRAC_CODE?.toUpperCase() === odsCode.toUpperCase());
    
    if (!practice) {
      return null;
    }

    return {
      ods: practice.PRAC_CODE,
      month: monthToUse,
      practice: {
        name: practice.PRAC_NAME,
        pcnCode: practice.PCN_CODE,
        pcnName: practice.PCN_NAME,
        icbCode: practice.ICB_CODE,
        icbName: practice.ICB_NAME,
        subIcbCode: practice.SUB_ICB_CODE,
        subIcbName: practice.SUB_ICB_NAME,
        regionCode: practice.REGION_CODE,
        regionName: practice.REGION_NAME
      },
      listSize: parseInt(practice.TOTAL_PATIENTS) || 0,
      ageBands: {
        male: {
          age0to4: parseInt(practice.MALE_PATIENTS_0TO4) || 0,
          age5to14: parseInt(practice.MALE_PATIENTS_5TO14) || 0,
          age15to44: parseInt(practice.MALE_PATIENTS_15TO44) || 0,
          age45to64: parseInt(practice.MALE_PATIENTS_45TO64) || 0,
          age65to74: parseInt(practice.MALE_PATIENTS_65TO74) || 0,
          age75to84: parseInt(practice.MALE_PATIENTS_75TO84) || 0,
          age85plus: parseInt(practice.MALE_PATIENTS_85PLUS) || 0,
          total: parseInt(practice.TOTAL_MALE) || 0
        },
        female: {
          age0to4: parseInt(practice.FEMALE_PATIENTS_0TO4) || 0,
          age5to14: parseInt(practice.FEMALE_PATIENTS_5TO14) || 0,
          age15to44: parseInt(practice.FEMALE_PATIENTS_15TO44) || 0,
          age45to64: parseInt(practice.FEMALE_PATIENTS_45TO64) || 0,
          age65to74: parseInt(practice.FEMALE_PATIENTS_65TO74) || 0,
          age75to84: parseInt(practice.FEMALE_PATIENTS_75TO84) || 0,
          age85plus: parseInt(practice.FEMALE_PATIENTS_85PLUS) || 0,
          total: parseInt(practice.TOTAL_FEMALE) || 0
        },
        unknownGender: parseInt(practice.TOTAL_UNKNOWN_GENDER) || 0
      }
    };
  } catch (error) {
    console.error(`Error reading workforce detailed for ${odsCode}:`, error);
    return null;
  }
}

/**
 * Read and parse workforce high-level CSV for a specific practice and month
 */
export function getWorkforceHigh(odsCode: string, month?: string): any | null {
  try {
    const monthToUse = month || getLatestMonth('high');
    if (!monthToUse) {
      return null;
    }

    const filePath = path.join(DATA_ROOT, `${monthToUse}.high.csv`);
    if (!fs.existsSync(filePath)) {
      console.warn(`Workforce high file not found: ${filePath}`);
      return null;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    const records = parseCsv(cleanContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true
    }) as WorkforceHighRow[];

    const practiceRecords = records.filter(r => 
      r.PRAC_CODE?.toUpperCase() === odsCode.toUpperCase() && 
      r.MEASURE === 'FTE'
    );

    if (practiceRecords.length === 0) {
      return null;
    }

    // Aggregate by staff group
    const byGroup: { [key: string]: number } = {};
    const byRole: { staffGroup: string; role: string; fte: number }[] = [];

    for (const record of practiceRecords) {
      const fte = parseFloat(record.VALUE) || 0;
      
      // Sum by group
      if (!byGroup[record.STAFF_GROUP]) {
        byGroup[record.STAFF_GROUP] = 0;
      }
      byGroup[record.STAFF_GROUP] += fte;

      // Detailed by role
      byRole.push({
        staffGroup: record.STAFF_GROUP,
        role: record.DETAILED_STAFF_ROLE,
        fte
      });
    }

    return {
      ods: practiceRecords[0].PRAC_CODE,
      month: monthToUse,
      byGroup: Object.entries(byGroup).map(([group, fte]) => ({ group, fte })),
      byRole: byRole.filter(r => r.fte > 0) // Only include non-zero roles
    };
  } catch (error) {
    console.error(`Error reading workforce high for ${odsCode}:`, error);
    return null;
  }
}

/**
 * Read and parse workforce individual CSV and aggregate demographics (national-level data)
 */
export function getWorkforceIndividual(odsCode: string, month?: string): any | null {
  try {
    const monthToUse = month || getLatestMonth('individual');
    if (!monthToUse) {
      return null;
    }

    const filePath = path.join(DATA_ROOT, `${monthToUse}.individual.csv`);
    if (!fs.existsSync(filePath)) {
      console.warn(`Workforce individual file not found: ${filePath}`);
      return null;
    }

    // Note: Individual-level data is national-level (not practice-specific)
    // We aggregate all records to calculate workforce demographics
    
    const content = fs.readFileSync(filePath, 'utf-8');
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    // Process FULL dataset - no row limit
    const records = parseCsv(cleanContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true
    }) as WorkforceIndividualRow[];

    console.log(`Processing ${records.length} individual workforce records for ${monthToUse}`);

    // Aggregate demographics by staff group
    const demographics: { [group: string]: { fte60plusPct: number; femalePct: number } } = {};
    const groupStats: { [group: string]: { total: number; age60plus: number; female: number } } = {};

    for (const record of records) {
      const group = record.STAFF_GROUP;
      const fte = parseFloat(record.FTE) || 0;
      const age = parseInt(record.AGE_YEARS) || 0;
      const isFemale = record.GENDER?.toLowerCase() === 'female';

      if (!groupStats[group]) {
        groupStats[group] = { total: 0, age60plus: 0, female: 0 };
      }

      groupStats[group].total += fte;
      if (age >= 60) {
        groupStats[group].age60plus += fte;
      }
      if (isFemale) {
        groupStats[group].female += fte;
      }
    }

    // Calculate percentages
    for (const [group, stats] of Object.entries(groupStats)) {
      demographics[group] = {
        fte60plusPct: stats.total > 0 ? Math.round((stats.age60plus / stats.total) * 1000) / 10 : 0, // Round to 1 decimal
        femalePct: stats.total > 0 ? Math.round((stats.female / stats.total) * 1000) / 10 : 0 // Round to 1 decimal
      };
    }

    return {
      ods: odsCode,
      month: monthToUse,
      totalRecords: records.length,
      demographics,
      note: 'Individual-level data aggregated across all practices (national-level workforce demographics)'
    };
  } catch (error) {
    console.error(`Error reading workforce individual for ${odsCode}:`, error);
    return null;
  }
}

/**
 * Get latest available month for a workforce dataset type
 */
function getLatestMonth(type: 'detailed' | 'high' | 'individual'): string | null {
  try {
    if (!fs.existsSync(DATA_ROOT)) {
      return null;
    }

    const files = fs.readdirSync(DATA_ROOT);
    const pattern = new RegExp(`^(\\d{4}-\\d{2})\\.${type}\\.csv$`);
    
    const months = files
      .map(f => f.match(pattern)?.[1])
      .filter(Boolean) as string[];

    if (months.length === 0) {
      return null;
    }

    // Sort descending and return latest
    return months.sort().reverse()[0];
  } catch (error) {
    console.error(`Error finding latest month for ${type}:`, error);
    return null;
  }
}

/**
 * Get all available months for a dataset type
 */
export function getAvailableMonths(type: 'detailed' | 'high' | 'individual'): string[] {
  try {
    if (!fs.existsSync(DATA_ROOT)) {
      return [];
    }

    const files = fs.readdirSync(DATA_ROOT);
    const pattern = new RegExp(`^(\\d{4}-\\d{2})\\.${type}\\.csv$`);
    
    const months = files
      .map(f => f.match(pattern)?.[1])
      .filter(Boolean) as string[];

    return months.sort().reverse(); // Latest first
  } catch (error) {
    console.error(`Error finding available months for ${type}:`, error);
    return [];
  }
}
