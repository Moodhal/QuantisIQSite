import type { InsertCohortFact } from "@shared/schema";
import { parse } from 'csv-parse/sync';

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
 * Extract denominator (Population Count / List Size) from CSV text
 * Looks for lines like: "Population Count, 104068" or "Population Count","104,068"
 * @param fileText CSV file content as string
 * @returns Numeric population count or null if not found
 */
export function extractDenominator(fileText: string): number | null {
  const lines = fileText.split(/\r?\n/);
  
  // Look for lines containing "Population Count" or "List Size"
  const popLine = lines.find(l => /population\s*count|list\s*size/i.test(l));
  if (!popLine) return null;
  
  // Extract all numeric sequences (including comma-formatted numbers)
  const nums = popLine.match(/[-\d,]+/g);
  if (!nums || nums.length === 0) return null;
  
  // Take the last numeric value and remove commas
  const n = parseInt(nums[nums.length - 1].replace(/,/g, ''), 10);
  return Number.isFinite(n) && n > 0 ? n : null;
}

/**
 * Normalize label text to standard format for comparison
 * Handles quotes, whitespace, em-dashes, and case normalization
 * @param s Raw label from CSV
 * @returns Normalized label (lowercase, single spaces, no quotes)
 */
export function normaliseLabel(s: string): string {
  return String(s || '')
    .replace(/^"+|"+$/g, '')  // Remove surrounding quotes
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ')     // Collapse multiple spaces
    .replace(/–|—/g, '-');    // Normalize em-dashes to hyphens
}

export type Section = { 
  section: string; 
  rows: Array<{ label: string; value: number; male?: number; female?: number }> 
};

/**
 * Parse Ardens CSV into sections with headers and data rows
 * Uses proper CSV parsing to handle quoted fields and multi-column rows
 * A section header is a line where first cell is non-empty and all other cells are empty
 * Data rows follow until blank line or next header
 * @param fileText CSV file content as string
 * @returns Array of parsed sections
 */
export function parseArdensSections(fileText: string): Section[] {
  try {
    // Parse CSV with proper quote handling
    const records = parse(fileText, {
      skip_empty_lines: true,
      relax_column_count: true, // Allow variable column counts
      trim: true,
      quote: '"',
      escape: '"',
    });
    
    const sections: Section[] = [];
    let currentSection: Section | null = null;
    
    for (const row of records) {
      // Trim and clean all cells, removing quotes and whitespace
      const cleanedRow = row.map((cell: string) => 
        (cell || '').toString().trim().replace(/^"|"$/g, '')
      );
      
      const firstCell = cleanedRow[0];
      
      // Skip comment lines, metadata, and population count (denominator only)
      if (firstCell && (
        firstCell.startsWith('#') || 
        firstCell.toLowerCase().includes('last run') || 
        firstCell.toLowerCase().includes('ardens') ||
        firstCell.toLowerCase().includes('patient list') ||
        firstCell.toLowerCase().includes('population count') ||
        firstCell.toLowerCase().includes('list size')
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
        // Special handling for age_bands with Male/Female columns
        // Check if this might be a header row for columns (contains "Male" and "Female" text)
        const hasMaleColumn = cleanedRow.some((cell: string) => 
          cell.toLowerCase().includes('male') && !cell.toLowerCase().includes('female')
        );
        const hasFemaleColumn = cleanedRow.some((cell: string) => 
          cell.toLowerCase().includes('female')
        );
        
        // If this looks like a column header row, skip it
        if (hasMaleColumn && hasFemaleColumn) {
          continue;
        }
        
        // Try to parse numeric values
        // For age bands, we may have multiple columns (Male, Female)
        const numericValues: number[] = [];
        
        for (let i = 1; i < cleanedRow.length; i++) {
          const cell = cleanedRow[i];
          
          // Skip empty dash characters
          if (cell === '—' || cell === '-' || cell === '') {
            continue;
          }
          
          // Try to parse as number (remove commas first)
          const numValue = parseFloat(cell.replace(/,/g, ''));
          if (!isNaN(numValue)) {
            numericValues.push(numValue);
          }
        }
        
        // If we found numeric values and we're in a section, add the row
        if (numericValues.length > 0 && currentSection) {
          if (numericValues.length === 2) {
            // Two columns: likely Male/Female
            currentSection.rows.push({
              label: firstCell,
              value: numericValues[0] + numericValues[1], // Total
              male: numericValues[0],
              female: numericValues[1]
            });
          } else {
            // Single column or other count
            currentSection.rows.push({
              label: firstCell,
              value: numericValues[0]
            });
          }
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
 * Cohort-specific label synonyms for total matching
 * Maps cohort names to common variations in CSV labels
 */
const TOTAL_SYNONYMS: Record<string, string[]> = {
  housebound: [
    'housebound',
    'requires home visit',
    'patients requiring home visit',
    'home visit required',
    'homebound'
  ],
  eol: [
    'end of life',
    'eol',
    'palliative',
    'on eol register',
    'palliative register'
  ],
  care_home: [
    'care home',
    'care-home resident',
    'care home residents',
    'residential home',
    'nursing home'
  ],
  ld: [
    'learning disability',
    'ld register',
    'ld'
  ],
  veterans: [
    'veterans',
    'armed forces veterans',
    'military veterans',
    'veteran'
  ],
  language_not_english: [
    'main language not english',
    'primary language not english',
    'not english'
  ],
  wheelchair: [
    'wheelchair users',
    'wheelchair user',
    'wheelchair dependent',
    'wheelchair'
  ],
  homeless: [
    'homeless',
    'unstably housed',
    'no fixed abode',
    'nfa'
  ],
  asylum_refugee: [
    'asylum',
    'asylum seeker',
    'refugee',
    'resettled',
    'asylum/refugee'
  ],
};

/**
 * Positive category synonyms for computing cohort totals
 * Used to sum only "positive" rows (exclude "not housebound", exclusions, etc.)
 * Maps cohort names to category labels that indicate positive membership
 * Mirrors TOTAL_SYNONYMS to ensure comprehensive coverage
 */
export const POSITIVE_SYNONYMS: Record<string, string[]> = {
  housebound: [
    'housebound',
    'requires home visit',
    'patients requiring home visit',
    'home visit required',
    'homebound'
  ],
  eol: [
    'end of life',
    'eol',
    'palliative',
    'on eol register',
    'palliative register'
  ],
  care_home: [
    'care home',
    'care-home resident',
    'care home residents',
    'residential home',
    'nursing home'
  ],
  ld: [
    'learning disability',
    'ld register',
    'ld'
  ],
  veterans: [
    'veterans',
    'armed forces veterans',
    'military veterans',
    'veteran'
  ],
  language_not_english: [
    'main language not english',
    'primary language not english',
    'not english'
  ],
  wheelchair: [
    'wheelchair users',
    'wheelchair user',
    'wheelchair dependent',
    'wheelchair'
  ],
  homeless: [
    'homeless',
    'unstably housed',
    'no fixed abode',
    'nfa'
  ],
  asylum_refugee: [
    'asylum',
    'asylum seeker',
    'refugee',
    'resettled',
    'asylum/refugee'
  ]
};

/**
 * Compute correct cohort total by excluding negative/exclusion rows
 * Uses explicit total row if available, otherwise sums only "positive" category rows
 * @param cohort Cohort identifier
 * @param facts Array of facts with dimension, category, and count
 * @returns Correctly computed cohort total (excludes negative rows)
 */
export function pickPositiveCount(
  cohort: string,
  facts: { dimension: string; category: string; count: number }[]
): number {
  // 1) If we have an explicit total row, use it
  const total = facts.find(f => f.dimension === 'status' && normaliseLabel(f.category) === 'total');
  if (total) return total.count;

  // 2) Else, sum only rows that match the "positive" category synonyms (status dimension only)
  const syns = (POSITIVE_SYNONYMS[cohort] || []).map(s => s.toLowerCase());
  if (syns.length > 0) {
    const statusFacts = facts.filter(f => f.dimension === 'status');
    const positiveFacts = statusFacts.filter(f => {
      const normalized = normaliseLabel(f.category);
      
      // Match if the normalized label exactly equals a synonym
      return syns.some(s => normalized === s);
    });
    
    // If no positive matches found, return 0 (cohort has no members)
    if (positiveFacts.length === 0) return 0;
    
    return positiveFacts.reduce((sum, f) => sum + f.count, 0);
  }

  // 3) Fallback: if no mapping, sum all facts (legacy behaviour)
  if (facts.length === 0) return 0;
  return facts.reduce((sum, f) => sum + f.count, 0);
}

/**
 * Try to match a total value from a section using cohort-specific synonyms
 * @param section Parsed section with rows
 * @param cohort Cohort identifier
 * @returns Matched total value or null if not found
 */
function matchTotal(section: Section, cohort: string): number | null {
  const syns = TOTAL_SYNONYMS[cohort] || [];
  
  for (const row of section.rows) {
    const lab = normaliseLabel(row.label);
    
    // Check if any synonym matches
    if (syns.some(s => lab.includes(s))) {
      return row.value;
    }
    
    // Also accept generic 'total' or 'patients' if present
    if (lab === 'total' || lab === 'patients') {
      return row.value;
    }
  }
  
  return null;
}

interface MapToFactsInput {
  cohort: string;
  ods: string;
  month: string;
  orgId: string;
  sections: Section[];
  filename: string;
  denominator?: number | null;
}

/**
 * Map parsed CSV sections to cohort facts based on cohort type
 * Each cohort has specific dimension mapping logic
 * Uses denominator for per-1000 calculations (stored with each fact)
 * @param input Parsed sections, metadata, and denominator
 * @returns Array of cohort facts ready for insertion
 */
export function mapToFacts(input: MapToFactsInput): Omit<InsertCohortFact, 'id' | 'importedAt'>[] {
  const { cohort, ods, month, orgId, sections, filename } = input;
  const denom = (input.denominator ?? null) as number | null;
  
  type Fact = Omit<InsertCohortFact, 'id' | 'importedAt'>;
  const facts: Fact[] = [];
  
  // Helper to add a fact
  const add = (dimension: string, category: string, count: number) => {
    facts.push({
      orgId,
      ods,
      month,
      cohort,
      dimension,
      category,
      count: Math.round(count),
      denominator: denom,
      sourceFile: filename
    });
  };
  
  // Normalize section names for easier matching
  const normSections = sections.map(s => ({ ...s, section: normaliseLabel(s.section) }));
  
  // Cohort-specific mapping logic
  if (cohort === 'carers') {
    // Age bands
    const ageSec = normSections.find(s => s.section.includes('age'));
    if (ageSec) {
      for (const r of ageSec.rows) {
        add('age_band', r.label, r.value);
      }
    }
    
    // Type of carer
    const typeSec = normSections.find(s => s.section.includes('type'));
    if (typeSec) {
      for (const r of typeSec.rows) {
        add('carer_type', r.label, r.value);
      }
    }
  } else if (cohort === 'ais' || cohort === 'accessible_information') {
    // Accept multiple sections; treat all row sums as the cohort count
    for (const sec of normSections) {
      const secName = sec.section;
      let dim = '';
      
      if (secName.includes('communication')) {
        dim = 'communication_need';
      } else if (secName.includes('format')) {
        dim = 'format_need';
      } else if (secName.includes('interpreter')) {
        dim = 'interpreter';
      } else if (secName.includes('reasonable') || secName.includes('adjustment')) {
        dim = 'adjustment_type';
      } else {
        continue;
      }
      
      for (const r of sec.rows) {
        add(dim, r.label, r.value);
      }
    }
  } else if (cohort === 'age_bands') {
    // Handle age bands with optional Male/Female breakdown
    // Expected formats:
    // 1) Age Band, Count (single column)
    // 2) Age Band, Male, Female (two columns with sex breakdown)
    const ageSec = normSections.find(s => s.section.includes('age'));
    if (ageSec) {
      for (const r of ageSec.rows) {
        // If we have male/female breakdown, create separate facts with '|' separator
        if (r.male !== undefined && r.female !== undefined) {
          add('age_band', `male|${r.label}`, r.male);
          add('age_band', `female|${r.label}`, r.female);
        } else {
          // Generic age band (no sex breakdown)
          add('age_band', r.label, r.value);
        }
      }
    }
  } else {
    // Single-total style cohorts (housebound, eol, care_home, ld, veterans, etc.)
    // Find the first section where a known synonym matches; if none, take section whose name includes cohort name
    let chosen: Section | null = null;
    const secByName = normSections.find(s => s.section.includes(cohort.replace('_', ' ')));
    if (secByName) chosen = secByName;
    if (!chosen) chosen = normSections.find(s => matchTotal(s, cohort) !== null) || null;
    
    if (chosen) {
      const m = matchTotal(chosen, cohort);
      if (m !== null) {
        // Store a single total row
        add('status', 'total', m);
      } else {
        // Fallback: if section only has one numeric row, treat it as total
        if (chosen.rows.length === 1) {
          add('status', 'total', chosen.rows[0].value);
        }
      }
      
      // Additionally, if this file contains sub-breakdowns (e.g., statuses), ingest them too
      if (chosen.rows.length > 1) {
        for (const r of chosen.rows) {
          const lab = normaliseLabel(r.label);
          // Skip the total itself and population count
          if (lab === 'total' || lab.includes('population count') || lab.includes('list size')) {
            continue;
          }
          add('status', r.label, r.value);
        }
      }
    }
  }
  
  return facts;
}
