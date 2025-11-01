import fs from 'fs';
import path from 'path';
import { parse as parseCsv } from 'csv-parse/sync';

const EPRACCUR_PATH = path.join(process.cwd(), 'data', 'ods', 'epraccur.csv');

interface EpracCurRow {
  'Organisation Code': string;
  Name: string;
  'National Grouping': string;
  'High Level Health Geography': string;
  'Address Line 1'?: string;
  'Address Line 2'?: string;
  'Address Line 3'?: string;
  'Address Line 4'?: string;
  'Address Line 5'?: string;
  Postcode?: string;
  'Open Date': string;
  'Close Date'?: string;
  'Status Code': string;
  'Organisation Sub-Type Code'?: string;
  'Commissioner'?: string;
  'Join Provider/Purchaser Date'?: string;
  'Left Provider/Purchaser Date'?: string;
  'Contact Telephone Number'?: string;
  'Null1'?: string;
  'Null2'?: string;
  'Null3'?: string;
  'Amended Record Indicator'?: string;
  'Null4'?: string;
  'Provider/Purchaser'?: string;
  'Null5'?: string;
  'Prescribing Setting'?: string;
  'Null6'?: string;
}

/**
 * Parse epraccur and find a specific practice by ODS code
 * Note: epraccur.csv has NO headers - columns are positional
 */
export function getOdsPractice(odsCode: string): any | null {
  try {
    if (!fs.existsSync(EPRACCUR_PATH)) {
      console.warn(`epraccur.csv not found at ${EPRACCUR_PATH}`);
      return null;
    }

    const content = fs.readFileSync(EPRACCUR_PATH, 'utf-8');
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    // Parse without headers - epraccur.csv has no header row
    const records = parseCsv(cleanContent, {
      columns: false,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true
    }) as string[][];

    // Column positions (zero-indexed):
    // 0: Organisation Code, 1: Name, 2: National Grouping, 3: High Level Geography
    // 4: Address Line 1, 5: Address Line 2, 6: Address Line 3, 7: Address Line 4
    // 8: Address Line 5, 9: Postcode, 10: Open Date, 11: Close Date
    // 12: Status Code, 13: Org Sub-Type, 14: Commissioner, 15: Join Date
    // 16: Left Date, 17: Phone, 18: Null1, 19: Null2, 20: Null3
    // 21: Amended Record Indicator, 22: Null4, 23: Provider/Purchaser, 24: Null5
    // 25: Prescribing Setting, 26: Null6
    
    const practice = records.find(r => 
      r[0]?.toUpperCase() === odsCode.toUpperCase()
    );

    if (!practice) {
      return null;
    }

    // Build address parts from columns 4-8
    const addressParts = [
      practice[4],
      practice[5],
      practice[6],
      practice[7],
      practice[8],
    ].filter(Boolean);

    return {
      ods: practice[0],
      name: practice[1],
      address: {
        lines: addressParts,
        postcode: practice[9] || null,
        full: [...addressParts, practice[9]].filter(Boolean).join(', ')
      },
      phone: practice[17] || null,
      status: practice[12],
      openDate: practice[10],
      closeDate: practice[11] || null,
      nationalGrouping: practice[2],
      geography: practice[3],
      subTypeCode: practice[13] || null,
      prescribingSetting: practice[25] || null  // Corrected from index 23 to 25
    };
  } catch (error) {
    console.error(`Error reading epraccur for ${odsCode}:`, error);
    return null;
  }
}

/**
 * Search practices by name (case-insensitive partial match)
 */
export function searchOdsPractices(query: string, limit = 50): any[] {
  try {
    if (!fs.existsSync(EPRACCUR_PATH)) {
      console.warn(`epraccur.csv not found at ${EPRACCUR_PATH}`);
      return [];
    }

    const content = fs.readFileSync(EPRACCUR_PATH, 'utf-8');
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    const records = parseCsv(cleanContent, {
      columns: false,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true
    }) as string[][];

    const queryLower = query.toLowerCase();
    const matches = records
      .filter(r => 
        r[1]?.toLowerCase().includes(queryLower) ||  // Name
        r[0]?.toLowerCase().includes(queryLower)      // Organisation Code
      )
      .slice(0, limit)
      .map(practice => ({
        ods: practice[0],
        name: practice[1],
        postcode: practice[9] || null,
        status: practice[12]
      }));

    return matches;
  } catch (error) {
    console.error('Error searching epraccur:', error);
    return [];
  }
}

/**
 * Get all active practices (status = 'A')
 */
export function getActivePractices(limit = 1000): any[] {
  try {
    if (!fs.existsSync(EPRACCUR_PATH)) {
      console.warn(`epraccur.csv not found at ${EPRACCUR_PATH}`);
      return [];
    }

    const content = fs.readFileSync(EPRACCUR_PATH, 'utf-8');
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    const records = parseCsv(cleanContent, {
      columns: false,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true
    }) as string[][];

    const active = records
      .filter(r => r[12] === 'A')  // Status Code column
      .slice(0, limit)
      .map(practice => ({
        ods: practice[0],
        name: practice[1],
        postcode: practice[9] || null,
        geography: practice[3]
      }));

    return active;
  } catch (error) {
    console.error('Error fetching active practices:', error);
    return [];
  }
}
