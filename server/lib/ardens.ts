import type { InsertCohortFact } from "@shared/schema";

/**
 * Detect month from CSV text by finding various header variants and parsing the date
 * Supports: "Last Run", "Report run", "Run date", "Produced", "Generated", "Extracted", 
 *           "Created", "Downloaded at", "Exported"
 * @param text CSV file content as string (checks first ~80 lines)
 * @returns Month in YYYY-MM format or null if not found
 */
export function detectMonthFromText(text: string): string | null {
  const lines = text.split('\n').slice(0, 80); // Check first 80 lines
  
  // Header variants to look for
  const headerVariants = [
    'last run',
    'report run',
    'run date',
    'produced',
    'generated',
    'extracted',
    'created',
    'downloaded at',
    'exported'
  ];
  
  for (const line of lines) {
    const lowerLine = line.toLowerCase();
    
    // Check if this line contains any of our header variants
    const hasHeader = headerVariants.some(variant => lowerLine.includes(variant));
    if (!hasHeader) continue;
    
    // Try ISO format first: YYYY-MM-DD or YYYY/MM/DD
    const isoMatch = line.match(/(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})/);
    if (isoMatch) {
      const year = isoMatch[1];
      const month = isoMatch[2].padStart(2, '0');
      return `${year}-${month}`;
    }
    
    // Try DMY with named months: DD Mon YYYY or DD-Mon-YYYY
    const namedMonthMatch = line.match(/(\d{1,2})[ \-\/](Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[ \-\/](\d{2,4})/i);
    if (namedMonthMatch) {
      const day = namedMonthMatch[1];
      const monthName = namedMonthMatch[2].toLowerCase();
      let year = namedMonthMatch[3];
      
      // Handle 2-digit years
      if (year.length === 2) {
        year = '20' + year;
      }
      
      // Convert month name to number
      const monthMap: Record<string, string> = {
        'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04',
        'may': '05', 'jun': '06', 'jul': '07', 'aug': '08',
        'sep': '09', 'oct': '10', 'nov': '11', 'dec': '12'
      };
      
      const month = monthMap[monthName.slice(0, 3)];
      if (month) {
        return `${year}-${month}`;
      }
    }
    
    // Try DMY numeric: DD/MM/YYYY or DD-MM-YYYY
    const dmyMatch = line.match(/(\d{1,2})[ \-\/](\d{1,2})[ \-\/](\d{2,4})/);
    if (dmyMatch) {
      const day = dmyMatch[1];
      const month = dmyMatch[2].padStart(2, '0');
      let year = dmyMatch[3];
      
      // Handle 2-digit years
      if (year.length === 2) {
        year = '20' + year;
      }
      
      return `${year}-${month}`;
    }
  }
  
  return null;
}

/**
 * Detect month from filename using common patterns
 * Supports: month name + year, year + month, DMY in filename
 * @param filename Original filename
 * @returns Month in YYYY-MM format or null if not found
 */
export function detectMonthFromFilename(filename: string): string | null {
  // Remove file extension
  const nameWithoutExt = filename.replace(/\.[^.]+$/, '');
  
  // Try month name + year: "Jan 2024" or "January_2024"
  const monthYearMatch = nameWithoutExt.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*[ _\-]?(20\d{2})/i);
  if (monthYearMatch) {
    const monthName = monthYearMatch[1].toLowerCase();
    const year = monthYearMatch[2];
    
    const monthMap: Record<string, string> = {
      'jan': '01', 'feb': '02', 'mar': '03', 'apr': '04',
      'may': '05', 'jun': '06', 'jul': '07', 'aug': '08',
      'sep': '09', 'oct': '10', 'nov': '11', 'dec': '12'
    };
    
    const month = monthMap[monthName.slice(0, 3)];
    if (month) {
      return `${year}-${month}`;
    }
  }
  
  // Try year + month: "2024-09" or "202409" or "2024_09"
  const yearMonthMatch = nameWithoutExt.match(/(20\d{2})[ _\-\.]?(0?[1-9]|1[0-2])/);
  if (yearMonthMatch) {
    const year = yearMonthMatch[1];
    const month = yearMonthMatch[2].padStart(2, '0');
    return `${year}-${month}`;
  }
  
  // Try DMY in filename: "01-09-2024" or "01_09_2024"
  const dmyMatch = nameWithoutExt.match(/(\d{1,2})[ \-_.](\d{1,2})[ \-_.](\d{2,4})/);
  if (dmyMatch) {
    const day = dmyMatch[1];
    const month = dmyMatch[2].padStart(2, '0');
    let year = dmyMatch[3];
    
    // Handle 2-digit years
    if (year.length === 2) {
      year = '20' + year;
    }
    
    // Validate month is in range 1-12
    const monthNum = parseInt(month, 10);
    if (monthNum >= 1 && monthNum <= 12) {
      return `${year}-${month}`;
    }
  }
  
  return null;
}

/**
 * Detect parent population from CSV text
 * @param text CSV file content as string
 * @returns Object with label and optional count
 */
export function detectParentPopulation(text: string): { label: string; count?: number } | null {
  const lines = text.split('\n');
  
  for (const line of lines) {
    // Look for "Total" or "List Size" patterns
    if (line.toLowerCase().includes('total') || line.toLowerCase().includes('list size')) {
      const parts = line.split(',');
      if (parts.length >= 2) {
        const label = parts[0].trim().replace(/"/g, '');
        const countStr = parts[1].trim().replace(/"/g, '');
        const count = parseInt(countStr, 10);
        
        if (!isNaN(count)) {
          return { label, count };
        }
      }
    }
  }
  
  return null;
}

interface ParsedSection {
  section: string;
  rows: Array<{ label: string; value: number }>;
}

/**
 * Parse Ardens CSV into sections with headers and data rows
 * Uses proper CSV parsing to handle quoted fields and multi-column rows
 * A section header is a line where first cell is non-empty and second cell is empty
 * Data rows follow until blank line or next header
 * @param text CSV file content as string
 * @returns Array of parsed sections
 */
export function parseArdensSections(text: string): ParsedSection[] {
  // Use dynamic import for csv-parse (already available in the project)
  const { parse } = require('csv-parse/sync');
  
  try {
    // Parse CSV with proper quote handling
    const records = parse(text, {
      skip_empty_lines: true,
      relax_column_count: true, // Allow variable column counts
      trim: true,
      quote: '"',
      escape: '"',
    });
    
    const sections: ParsedSection[] = [];
    let currentSection: ParsedSection | null = null;
    
    for (const row of records) {
      // Trim and clean all cells, removing quotes and whitespace
      const cleanedRow = row.map((cell: string) => 
        (cell || '').toString().trim().replace(/^"|"$/g, '')
      );
      
      const firstCell = cleanedRow[0];
      
      // Skip comment lines and metadata
      if (firstCell && (
        firstCell.startsWith('#') || 
        firstCell.toLowerCase().includes('last run') || 
        firstCell.toLowerCase().includes('ardens') ||
        firstCell.toLowerCase().includes('patient list')
      )) {
        continue;
      }
      
      if (cleanedRow.length < 1) continue;
      
      // Check if all remaining cells are empty/whitespace (section header detection)
      const remainingCells = cleanedRow.slice(1);
      const allRemainingEmpty = remainingCells.every((cell: string) => !cell || cell.trim() === '');
      
      // Detect section header: first cell non-empty AND all remaining cells empty/whitespace
      if (firstCell && allRemainingEmpty) {
        // Save previous section if exists
        if (currentSection && currentSection.rows.length > 0) {
          sections.push(currentSection);
        }
        
        // Start new section
        currentSection = {
          section: firstCell,
          rows: []
        };
      } 
      // Data row: first cell non-empty and at least one other cell has content
      else if (firstCell && !allRemainingEmpty) {
        // Try to find a numeric value in the row
        let value: number | null = null;
        
        // Check each cell starting from second column
        for (let i = 1; i < cleanedRow.length; i++) {
          const cell = cleanedRow[i];
          
          // Skip empty dash characters
          if (cell === '—' || cell === '-' || cell === '') {
            continue;
          }
          
          // Try to parse as number (remove commas first)
          const numValue = parseFloat(cell.replace(/,/g, ''));
          if (!isNaN(numValue)) {
            value = numValue;
            break;
          }
        }
        
        // If we found a valid numeric value and we're in a section, add the row
        if (value !== null && currentSection) {
          currentSection.rows.push({
            label: firstCell,
            value: value
          });
        } else if (currentSection) {
          // Log warning for non-numeric values
          console.warn(`Row '${firstCell}' has non-numeric value. Row skipped.`);
        }
      }
    }
    
    // Don't forget the last section
    if (currentSection && currentSection.rows.length > 0) {
      sections.push(currentSection);
    }
    
    return sections;
  } catch (error) {
    console.error('CSV parsing error:', error);
    // Fallback to empty sections if parsing fails
    return [];
  }
}

/**
 * Normalize label text to standard format
 * Handles common quirks in Ardens data like "ten-nineteen" → "10-19"
 * @param label Raw label from CSV
 * @returns Normalized label
 */
export function normaliseLabel(label: string): string {
  let normalized = label.trim();
  
  // Age band text to numeric mappings
  const ageBandMap: Record<string, string> = {
    'zero-nine': '0-9',
    'ten-nineteen': '10-19',
    'twenty-twenty nine': '20-29',
    'thirty-thirty nine': '30-39',
    'forty-forty nine': '40-49',
    'fifty-fifty nine': '50-59',
    'sixty-sixty four': '60-64',
    'sixty five-seventy four': '65-74',
    'seventy five-eighty four': '75-84',
    'eighty five plus': '85+',
    'ninety plus': '90+',
  };
  
  // Check age band mappings (case-insensitive)
  const lowerLabel = normalized.toLowerCase();
  for (const [key, value] of Object.entries(ageBandMap)) {
    if (lowerLabel.includes(key)) {
      normalized = normalized.replace(new RegExp(key, 'gi'), value);
    }
  }
  
  // Collapse multiple spaces
  normalized = normalized.replace(/\s+/g, ' ');
  
  // Title case for certain words
  normalized = normalized.replace(/\b(carer|veteran|housebound|homeless)\b/gi, (match) => {
    return match.charAt(0).toUpperCase() + match.slice(1).toLowerCase();
  });
  
  return normalized;
}

interface MapToFactsInput {
  cohort: string;
  ods: string;
  month: string;
  orgId: string;
  sections: ParsedSection[];
  filename: string;
}

/**
 * Map parsed CSV sections to cohort facts based on cohort type
 * Each cohort has specific dimension mapping logic
 * @param input Parsed sections and metadata
 * @returns Array of cohort facts ready for insertion
 */
export function mapToFacts(input: MapToFactsInput): Omit<InsertCohortFact, 'id' | 'importedAt'>[] {
  const { cohort, ods, month, orgId, sections, filename } = input;
  const facts: Omit<InsertCohortFact, 'id' | 'importedAt'>[] = [];
  
  // Cohort-specific mapping logic
  switch (cohort.toLowerCase()) {
    case 'carers':
      for (const section of sections) {
        const sectionLower = section.section.toLowerCase();
        
        // Age dimension
        if (sectionLower.includes('age')) {
          for (const row of section.rows) {
            facts.push({
              orgId,
              ods,
              month,
              cohort: 'carers',
              dimension: 'age_band',
              category: normaliseLabel(row.label),
              count: Math.round(row.value),
              denominator: null,
              sourceFile: filename,
            });
          }
        }
        // Carer type dimension
        else if (sectionLower.includes('type')) {
          for (const row of section.rows) {
            facts.push({
              orgId,
              ods,
              month,
              cohort: 'carers',
              dimension: 'carer_type',
              category: normaliseLabel(row.label),
              count: Math.round(row.value),
              denominator: null,
              sourceFile: filename,
            });
          }
        }
        // Default: status
        else {
          for (const row of section.rows) {
            facts.push({
              orgId,
              ods,
              month,
              cohort: 'carers',
              dimension: 'status',
              category: normaliseLabel(row.label),
              count: Math.round(row.value),
              denominator: null,
              sourceFile: filename,
            });
          }
        }
      }
      break;
      
    case 'housebound':
      // Single dimension: status
      let totalHousebound = 0;
      for (const section of sections) {
        for (const row of section.rows) {
          totalHousebound += row.value;
        }
      }
      if (totalHousebound > 0) {
        facts.push({
          orgId,
          ods,
          month,
          cohort: 'housebound',
          dimension: 'status',
          category: 'Housebound',
          count: Math.round(totalHousebound),
          denominator: null,
          sourceFile: filename,
        });
      }
      break;
      
    case 'eol':
    case 'end_of_life':
      // Single dimension: status
      let totalEol = 0;
      for (const section of sections) {
        for (const row of section.rows) {
          totalEol += row.value;
        }
      }
      if (totalEol > 0) {
        facts.push({
          orgId,
          ods,
          month,
          cohort: 'eol',
          dimension: 'status',
          category: 'End of Life',
          count: Math.round(totalEol),
          denominator: null,
          sourceFile: filename,
        });
      }
      break;
      
    case 'care_home':
    case 'care home':
      // Dimension: residency or care_home
      for (const section of sections) {
        for (const row of section.rows) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'care_home',
            dimension: 'residency',
            category: normaliseLabel(row.label),
            count: Math.round(row.value),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      // If no specific rows, add total
      if (facts.length === 0) {
        let total = 0;
        for (const section of sections) {
          for (const row of section.rows) {
            total += row.value;
          }
        }
        if (total > 0) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'care_home',
            dimension: 'residency',
            category: 'Care home resident',
            count: Math.round(total),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      break;
      
    case 'ld':
    case 'learning_disability':
      // Single dimension: status
      let totalLd = 0;
      for (const section of sections) {
        for (const row of section.rows) {
          totalLd += row.value;
        }
      }
      if (totalLd > 0) {
        facts.push({
          orgId,
          ods,
          month,
          cohort: 'ld',
          dimension: 'status',
          category: 'LD register',
          count: Math.round(totalLd),
          denominator: null,
          sourceFile: filename,
        });
      }
      break;
      
    case 'veterans':
      // Single dimension: status
      for (const section of sections) {
        for (const row of section.rows) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'veterans',
            dimension: 'status',
            category: normaliseLabel(row.label),
            count: Math.round(row.value),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      // If no rows, try total
      if (facts.length === 0) {
        let total = 0;
        for (const section of sections) {
          for (const row of section.rows) {
            total += row.value;
          }
        }
        if (total > 0) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'veterans',
            dimension: 'status',
            category: 'Veteran',
            count: Math.round(total),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      break;
      
    case 'ais':
    case 'accessible_information':
      // Multiple possible dimensions
      for (const section of sections) {
        const sectionLower = section.section.toLowerCase();
        let dimension = 'communication_need'; // default
        
        if (sectionLower.includes('communication')) {
          dimension = 'communication_need';
        } else if (sectionLower.includes('format')) {
          dimension = 'format_need';
        } else if (sectionLower.includes('interpreter')) {
          dimension = 'interpreter';
        } else if (sectionLower.includes('adjustment')) {
          dimension = 'adjustment_type';
        }
        
        for (const row of section.rows) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'ais',
            dimension,
            category: normaliseLabel(row.label),
            count: Math.round(row.value),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      break;
      
    case 'language_not_english':
    case 'language':
      // Dimension: language_status or language
      for (const section of sections) {
        const sectionLower = section.section.toLowerCase();
        
        // If section lists specific languages
        if (sectionLower.includes('language') && section.rows.length > 1) {
          for (const row of section.rows) {
            facts.push({
              orgId,
              ods,
              month,
              cohort: 'language_not_english',
              dimension: 'language',
              category: normaliseLabel(row.label),
              count: Math.round(row.value),
              denominator: null,
              sourceFile: filename,
            });
          }
        } else {
          // General "main language not English"
          let total = 0;
          for (const row of section.rows) {
            total += row.value;
          }
          if (total > 0) {
            facts.push({
              orgId,
              ods,
              month,
              cohort: 'language_not_english',
              dimension: 'language_status',
              category: 'Main language not English',
              count: Math.round(total),
              denominator: null,
              sourceFile: filename,
            });
          }
        }
      }
      break;
      
    case 'wheelchair':
      // Single dimension: status
      let totalWheelchair = 0;
      for (const section of sections) {
        for (const row of section.rows) {
          totalWheelchair += row.value;
        }
      }
      if (totalWheelchair > 0) {
        facts.push({
          orgId,
          ods,
          month,
          cohort: 'wheelchair',
          dimension: 'status',
          category: 'Wheelchair user',
          count: Math.round(totalWheelchair),
          denominator: null,
          sourceFile: filename,
        });
      }
      break;
      
    case 'homeless':
    case 'homelessness':
      // Dimension: status
      for (const section of sections) {
        for (const row of section.rows) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'homeless',
            dimension: 'status',
            category: normaliseLabel(row.label),
            count: Math.round(row.value),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      // If no rows, try total
      if (facts.length === 0) {
        let total = 0;
        for (const section of sections) {
          for (const row of section.rows) {
            total += row.value;
          }
        }
        if (total > 0) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'homeless',
            dimension: 'status',
            category: 'Homeless',
            count: Math.round(total),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      break;
      
    case 'asylum_refugee':
    case 'asylum':
    case 'refugee':
      // Dimension: status
      for (const section of sections) {
        for (const row of section.rows) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'asylum_refugee',
            dimension: 'status',
            category: normaliseLabel(row.label),
            count: Math.round(row.value),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      // If no rows, try total
      if (facts.length === 0) {
        let total = 0;
        for (const section of sections) {
          for (const row of section.rows) {
            total += row.value;
          }
        }
        if (total > 0) {
          facts.push({
            orgId,
            ods,
            month,
            cohort: 'asylum_refugee',
            dimension: 'status',
            category: 'Asylum seeker / Refugee',
            count: Math.round(total),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
      break;
      
    case 'age_bands':
      // Dimension: age_band (and possibly sex if available)
      for (const section of sections) {
        const sectionLower = section.section.toLowerCase();
        
        // Check if this section has sex breakdown
        if (sectionLower.includes('male') || sectionLower.includes('female')) {
          const sex = sectionLower.includes('female') ? 'F' : 'M';
          
          for (const row of section.rows) {
            facts.push({
              orgId,
              ods,
              month,
              cohort: 'age_bands',
              dimension: 'age_band',
              category: `${sex}:${normaliseLabel(row.label)}`,
              count: Math.round(row.value),
              denominator: null,
              sourceFile: filename,
            });
          }
        } else {
          // No sex breakdown
          for (const row of section.rows) {
            facts.push({
              orgId,
              ods,
              month,
              cohort: 'age_bands',
              dimension: 'age_band',
              category: normaliseLabel(row.label),
              count: Math.round(row.value),
              denominator: null,
              sourceFile: filename,
            });
          }
        }
      }
      break;
      
    default:
      // Generic fallback: use status dimension
      for (const section of sections) {
        for (const row of section.rows) {
          facts.push({
            orgId,
            ods,
            month,
            cohort,
            dimension: 'status',
            category: normaliseLabel(row.label),
            count: Math.round(row.value),
            denominator: null,
            sourceFile: filename,
          });
        }
      }
  }
  
  return facts;
}
