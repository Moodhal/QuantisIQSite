import fs from 'fs';
import path from 'path';
import { parse as parseCsv } from 'csv-parse/sync';

export interface ClassifiedFile {
  kind: 'workforceDetailed' | 'workforceHigh' | 'workforceIndividual' | 'oc' | 'gpar' | 'epraccur';
  month?: string; // YYYY-MM format
  regionHint?: 'north' | 'south' | 'regional';
}

const MONTH_NAMES = {
  jan: '01', january: '01',
  feb: '02', february: '02',
  mar: '03', march: '03',
  apr: '04', april: '04',
  may: '05',
  jun: '06', june: '06',
  jul: '07', july: '07',
  aug: '08', august: '08',
  sep: '09', september: '09', sept: '09',
  oct: '10', october: '10',
  nov: '11', november: '11',
  dec: '12', december: '12'
};

/**
 * Parse month from text like "September 2025", "Aug 25", "2025-09", "Aug_25"
 */
export function parseMonth(text: string): string | null {
  // Try full month name + year: "September 2025", "August 2025"
  const monthYearMatch = text.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s+(20\d{2})/i);
  if (monthYearMatch) {
    const monthName = monthYearMatch[1].toLowerCase();
    const year = monthYearMatch[2];
    const monthNum = MONTH_NAMES[monthName as keyof typeof MONTH_NAMES];
    return `${year}-${monthNum}`;
  }

  // Try YYYY-MM or YYYY_MM or YYYY/MM
  const isoMatch = text.match(/20(\d{2})[-_/](\d{2})/);
  if (isoMatch) {
    return `20${isoMatch[1]}-${isoMatch[2]}`;
  }

  // Try "Aug 25" format
  const shortMatch = text.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\s*[-_]?\s*(\d{2})/i);
  if (shortMatch) {
    const monthName = shortMatch[1].toLowerCase();
    const yearShort = shortMatch[2];
    const monthNum = MONTH_NAMES[monthName as keyof typeof MONTH_NAMES];
    return `20${yearShort}-${monthNum}`;
  }

  return null;
}

/**
 * Read CSV headers and first few rows to validate column structure
 */
function readCsvStructure(filePath: string): { headers: string[], sampleRows: any[] } {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    
    // Remove BOM if present
    const cleanContent = content.replace(/^\uFEFF/, '');
    
    const records = parseCsv(cleanContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      relax_quotes: true,
      relax_column_count: true,
      to: 10 // Only read first 10 rows for structure detection
    });

    if (records.length === 0) {
      return { headers: [], sampleRows: [] };
    }

    const headers = Object.keys(records[0] as Record<string, any>);
    return { headers, sampleRows: records };
  } catch (error) {
    console.error(`Error reading CSV structure from ${filePath}:`, error);
    return { headers: [], sampleRows: [] };
  }
}

/**
 * Classify a file by analyzing filename and column structure
 */
export function classify(filePath: string): ClassifiedFile | null {
  const fileName = path.basename(filePath);
  const fileNameLower = fileName.toLowerCase();

  // Special case: epraccur
  if (fileNameLower.includes('epraccur')) {
    return { kind: 'epraccur' };
  }

  const { headers } = readCsvStructure(filePath);
  if (headers.length === 0) {
    console.warn(`Could not read headers from ${filePath}`);
    return null;
  }

  const headersUpper = headers.map(h => h.toUpperCase());

  // Workforce - Practice Level Detailed
  if (
    fileNameLower.includes('practice level') && fileNameLower.includes('detailed') ||
    (headersUpper.includes('PRAC_CODE') && 
     headersUpper.includes('PRAC_NAME') && 
     headersUpper.includes('TOTAL_PATIENTS') &&
     headersUpper.some(h => h.includes('MALE_PATIENTS') || h.includes('FEMALE_PATIENTS')))
  ) {
    const month = parseMonth(fileName);
    return { kind: 'workforceDetailed', month: month || undefined };
  }

  // Workforce - Practice Level High
  if (
    (fileNameLower.includes('practice level') && fileNameLower.includes('high')) ||
    (headersUpper.includes('STAFF_GROUP') && 
     headersUpper.includes('DETAILED_STAFF_ROLE') && 
     headersUpper.includes('MEASURE') && 
     headersUpper.includes('VALUE'))
  ) {
    const month = parseMonth(fileName);
    return { kind: 'workforceHigh', month: month || undefined };
  }

  // Workforce - Individual Level
  if (
    fileNameLower.includes('individual level') ||
    (headersUpper.includes('STAFF_GROUP') && 
     headersUpper.includes('DETAILED_STAFF_ROLE') && 
     headersUpper.includes('AGE_BAND') && 
     headersUpper.includes('FTE') &&
     (headersUpper.includes('UNIQUE_IDENTIFIER') || headersUpper.includes('YEAR')))
  ) {
    const month = parseMonth(fileName);
    return { kind: 'workforceIndividual', month: month || undefined };
  }

  // OC Systems (Online Consultation)
  if (
    fileNameLower.includes('submissions via oc systems') ||
    fileNameLower.includes('online consultation') ||
    (headersUpper.includes('MONTH') && 
     headersUpper.includes('GP_CODE') && 
     headersUpper.includes('SUPPLIER') && 
     headersUpper.includes('METRIC') && 
     headersUpper.includes('VALUE'))
  ) {
    const month = parseMonth(fileName);
    let regionHint: 'north' | 'south' | 'regional' = 'regional';
    
    if (fileNameLower.includes('north')) {
      regionHint = 'north';
    } else if (fileNameLower.includes('south')) {
      regionHint = 'south';
    }
    
    return { kind: 'oc', month: month || undefined, regionHint };
  }

  // GPAR Practice-level
  if (
    headersUpper.includes('GP_CODE') && 
    headersUpper.includes('APPT_STATUS') && 
    (headersUpper.includes('COUNT_OF_APPOINTMENTS') || headersUpper.includes('APPT_MODE'))
  ) {
    const month = parseMonth(fileName);
    return { kind: 'gpar', month: month || undefined };
  }

  console.warn(`Could not classify file: ${filePath}`);
  return null;
}

/**
 * Copy file to canonical path based on classification
 */
export function importFile(sourcePath: string, classification: ClassifiedFile): string | null {
  try {
    const dataRoot = path.join(process.cwd(), 'data');

    let destPath: string;

    switch (classification.kind) {
      case 'workforceDetailed':
        const detailedDir = path.join(dataRoot, 'workforce');
        fs.mkdirSync(detailedDir, { recursive: true });
        destPath = path.join(detailedDir, `${classification.month || 'unknown'}.detailed.csv`);
        break;

      case 'workforceHigh':
        const highDir = path.join(dataRoot, 'workforce');
        fs.mkdirSync(highDir, { recursive: true });
        destPath = path.join(highDir, `${classification.month || 'unknown'}.high.csv`);
        break;

      case 'workforceIndividual':
        const individualDir = path.join(dataRoot, 'workforce');
        fs.mkdirSync(individualDir, { recursive: true });
        destPath = path.join(individualDir, `${classification.month || 'unknown'}.individual.csv`);
        break;

      case 'oc':
        const ocDir = path.join(dataRoot, 'oc');
        fs.mkdirSync(ocDir, { recursive: true });
        const ocSuffix = classification.regionHint === 'north' ? 'north' :
                         classification.regionHint === 'south' ? 'south' : 'regional';
        destPath = path.join(ocDir, `${classification.month || 'unknown'}.${ocSuffix}.csv`);
        break;

      case 'gpar':
        const gparDir = path.join(dataRoot, 'gpar');
        fs.mkdirSync(gparDir, { recursive: true });
        destPath = path.join(gparDir, `${classification.month || 'unknown'}.csv`);
        break;

      case 'epraccur':
        const odsDir = path.join(dataRoot, 'ods');
        fs.mkdirSync(odsDir, { recursive: true });
        destPath = path.join(odsDir, 'epraccur.csv');
        break;

      default:
        console.error(`Unknown classification kind: ${classification.kind}`);
        return null;
    }

    // Copy file
    fs.copyFileSync(sourcePath, destPath);
    console.log(`✓ Imported ${path.basename(sourcePath)} → ${path.relative(process.cwd(), destPath)}`);
    
    return destPath;
  } catch (error) {
    console.error(`Error importing file ${sourcePath}:`, error);
    return null;
  }
}

/**
 * Scan directories for new files and import them
 */
export function scanAndImport(): { imported: number; failed: number; manifest: any[] } {
  const searchDirs = [
    path.join(process.cwd(), 'attached_assets'),
    process.cwd()
  ];

  const manifest: any[] = [];
  let imported = 0;
  let failed = 0;

  for (const dir of searchDirs) {
    if (!fs.existsSync(dir)) {
      continue;
    }

    const files = fs.readdirSync(dir);
    
    for (const file of files) {
      // Skip non-CSV files and directories
      if (!file.endsWith('.csv')) {
        continue;
      }

      const filePath = path.join(dir, file);
      
      if (!fs.statSync(filePath).isFile()) {
        continue;
      }

      try {
        const classification = classify(filePath);
        
        if (!classification) {
          console.log(`⊘ Skipped ${file} (could not classify)`);
          continue;
        }

        const destPath = importFile(filePath, classification);
        
        if (destPath) {
          manifest.push({
            source: path.relative(process.cwd(), filePath),
            detectedKind: classification.kind,
            detectedMonth: classification.month || null,
            detectedRegion: classification.regionHint || null,
            destination: path.relative(process.cwd(), destPath),
            timestamp: new Date().toISOString()
          });
          imported++;
        } else {
          failed++;
        }
      } catch (error) {
        console.error(`Error processing ${file}:`, error);
        failed++;
      }
    }
  }

  // Write manifest
  const manifestPath = path.join(process.cwd(), 'server', 'logs', 'ingest-manifest.json');
  fs.mkdirSync(path.dirname(manifestPath), { recursive: true });
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  console.log(`\n📦 Ingest complete: ${imported} imported, ${failed} failed`);
  console.log(`📄 Manifest written to ${path.relative(process.cwd(), manifestPath)}\n`);

  return { imported, failed, manifest };
}
