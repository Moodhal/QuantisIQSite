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
 */
export function getOdsPractice(odsCode: string): any | null {
  try {
    if (!fs.existsSync(EPRACCUR_PATH)) {
      console.warn(`epraccur.csv not found at ${EPRACCUR_PATH}`);
      return null;
    }

    const content = fs.readFileSync(EPRACCUR_PATH, 'utf-8');
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    const records = parseCsv(cleanContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true
    }) as EpracCurRow[];

    const practice = records.find(r => 
      r['Organisation Code']?.toUpperCase() === odsCode.toUpperCase()
    );

    if (!practice) {
      return null;
    }

    // Build address parts
    const addressParts = [
      practice['Address Line 1'],
      practice['Address Line 2'],
      practice['Address Line 3'],
      practice['Address Line 4'],
      practice['Address Line 5'],
    ].filter(Boolean);

    return {
      ods: practice['Organisation Code'],
      name: practice.Name,
      address: {
        lines: addressParts,
        postcode: practice.Postcode || null,
        full: [...addressParts, practice.Postcode].filter(Boolean).join(', ')
      },
      phone: practice['Contact Telephone Number'] || null,
      status: practice['Status Code'],
      openDate: practice['Open Date'],
      closeDate: practice['Close Date'] || null,
      nationalGrouping: practice['National Grouping'],
      geography: practice['High Level Health Geography'],
      subTypeCode: practice['Organisation Sub-Type Code'] || null,
      prescribingSetting: practice['Prescribing Setting'] || null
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
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true
    }) as EpracCurRow[];

    const queryLower = query.toLowerCase();
    const matches = records
      .filter(r => 
        r.Name?.toLowerCase().includes(queryLower) ||
        r['Organisation Code']?.toLowerCase().includes(queryLower)
      )
      .slice(0, limit)
      .map(practice => ({
        ods: practice['Organisation Code'],
        name: practice.Name,
        postcode: practice.Postcode || null,
        status: practice['Status Code']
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
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true
    }) as EpracCurRow[];

    const active = records
      .filter(r => r['Status Code'] === 'A')
      .slice(0, limit)
      .map(practice => ({
        ods: practice['Organisation Code'],
        name: practice.Name,
        postcode: practice.Postcode || null,
        geography: practice['High Level Health Geography']
      }));

    return active;
  } catch (error) {
    console.error('Error fetching active practices:', error);
    return [];
  }
}
