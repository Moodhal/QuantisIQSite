/**
 * Data connector fetchers for NHS public data sources
 * Each connector can operate in ON (automatic), MANUAL (CSV upload), or OFF modes
 */

export interface ConnectorDataPoint {
  weekStart: string; // ISO date string
  value: number;
}

export interface ConnectorData {
  headline: number; // Main metric value
  series: ConnectorDataPoint[]; // 8-week series
  unit?: string; // e.g., '%', 'score', 'count'
  lastUpdated: Date;
}

/**
 * Generate 8-week mock series with realistic variation
 */
function generateMockSeries(
  baseValue: number,
  variation: number = 5,
  unit: string = '%'
): ConnectorDataPoint[] {
  const series: ConnectorDataPoint[] = [];
  const now = new Date();
  
  for (let i = 7; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(weekStart.getDate() - (i * 7));
    weekStart.setHours(0, 0, 0, 0);
    
    const randomVariation = (Math.random() - 0.5) * variation;
    const value = Math.max(0, Math.min(100, baseValue + randomVariation));
    
    series.push({
      weekStart: weekStart.toISOString(),
      value: Math.round(value * 10) / 10,
    });
  }
  
  return series;
}

/**
 * GPAD: GP Access Data (appointments and online activity)
 * Real API: https://digital.nhs.uk/data-and-information/data-tools-and-services/data-services/general-practice-data-hub
 */
export async function fetchGPAD(odsCode: string): Promise<ConnectorData> {
  try {
    // Attempt live fetch (placeholder - actual API requires authentication)
    // const response = await fetch(`https://api.nhs.uk/gpad/v1/${odsCode}`);
    
    // Mock implementation for MVP
    const baseValue = 75 + Math.random() * 10; // 75-85% online access
    const series = generateMockSeries(baseValue, 3);
    
    return {
      headline: Math.round(series[series.length - 1].value * 10) / 10,
      series,
      unit: '%',
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error('GPAD fetch failed:', error);
    throw error;
  }
}

/**
 * NHS App: Uptake percentage (registered patients)
 * Real API: NHS App reporting API
 */
export async function fetchNHSApp(odsCode: string): Promise<ConnectorData> {
  try {
    const baseValue = 40 + Math.random() * 15; // 40-55% uptake
    const series = generateMockSeries(baseValue, 2);
    
    return {
      headline: Math.round(series[series.length - 1].value * 10) / 10,
      series,
      unit: '%',
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error('NHS App fetch failed:', error);
    throw error;
  }
}

/**
 * QOF: Quality and Outcomes Framework score
 * Real API: NHS Digital QOF data
 */
export async function fetchQOF(odsCode: string): Promise<ConnectorData> {
  try {
    const baseValue = 95 + Math.random() * 4; // 95-99 score
    const series = generateMockSeries(baseValue, 1);
    
    return {
      headline: Math.round(series[series.length - 1].value * 10) / 10,
      series,
      unit: 'score',
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error('QOF fetch failed:', error);
    throw error;
  }
}

/**
 * FFT: Friends & Family Test (% recommend)
 * Real API: NHS England FFT data
 */
export async function fetchFFT(odsCode: string): Promise<ConnectorData> {
  try {
    const baseValue = 85 + Math.random() * 10; // 85-95% recommend
    const series = generateMockSeries(baseValue, 3);
    
    return {
      headline: Math.round(series[series.length - 1].value * 10) / 10,
      series,
      unit: '%',
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error('FFT fetch failed:', error);
    throw error;
  }
}

/**
 * GPPS: GP Patient Survey (access score)
 * Real API: NHS England GPPS data
 */
export async function fetchGPPS(odsCode: string): Promise<ConnectorData> {
  try {
    const baseValue = 70 + Math.random() * 15; // 70-85% access satisfaction
    const series = generateMockSeries(baseValue, 4);
    
    return {
      headline: Math.round(series[series.length - 1].value * 10) / 10,
      series,
      unit: '%',
      lastUpdated: new Date(),
    };
  } catch (error) {
    console.error('GPPS fetch failed:', error);
    throw error;
  }
}

/**
 * IMD: Index of Multiple Deprivation (1-10 decile, static value)
 * Real API: ONS Postcode lookup
 */
export async function fetchIMD(postcode: string): Promise<number> {
  try {
    // Mock implementation based on postcode hash
    const hash = postcode.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return (hash % 10) + 1;
  } catch (error) {
    console.error('IMD fetch failed:', error);
    return 5; // Default middle decile
  }
}

/**
 * Parse CSV for manual connector data upload
 */
export interface CSVParseResult {
  success: boolean;
  data?: ConnectorData;
  error?: string;
  preview?: any[];
}

export function parseConnectorCSV(
  csvContent: string,
  connectorType: string
): CSVParseResult {
  try {
    const lines = csvContent.trim().split('\n');
    if (lines.length < 2) {
      return { success: false, error: 'CSV must have header and at least one data row' };
    }

    const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
    const dataRows = lines.slice(1);

    const series: ConnectorDataPoint[] = [];
    let totalValue = 0;

    for (const row of dataRows) {
      const values = row.split(',').map(v => v.trim());
      const dataObj: any = {};
      headers.forEach((header, i) => {
        dataObj[header] = values[i];
      });

      // Parse based on connector type
      if (connectorType === 'GPAD') {
        if (!dataObj.week_start || !dataObj.online_appts || !dataObj.total_appts) {
          return { success: false, error: 'GPAD CSV requires: week_start, online_appts, total_appts' };
        }
        const percentage = (parseFloat(dataObj.online_appts) / parseFloat(dataObj.total_appts)) * 100;
        series.push({
          weekStart: new Date(dataObj.week_start).toISOString(),
          value: Math.round(percentage * 10) / 10,
        });
        totalValue += percentage;
      } else if (connectorType === 'NHS_APP') {
        if (!dataObj.week_start || !dataObj.registered_pct) {
          return { success: false, error: 'NHS_APP CSV requires: week_start, registered_pct' };
        }
        const value = parseFloat(dataObj.registered_pct);
        series.push({
          weekStart: new Date(dataObj.week_start).toISOString(),
          value,
        });
        totalValue += value;
      }
    }

    // Calculate headline from latest value or average
    const headline = series.length > 0 
      ? series[series.length - 1].value 
      : totalValue / series.length;

    const preview = dataRows.slice(0, 5).map(row => {
      const values = row.split(',');
      const obj: any = {};
      headers.forEach((header, i) => {
        obj[header] = values[i];
      });
      return obj;
    });

    return {
      success: true,
      data: {
        headline: Math.round(headline * 10) / 10,
        series: series.slice(-8), // Last 8 weeks
        unit: connectorType === 'NHS_APP' ? '%' : '%',
        lastUpdated: new Date(),
      },
      preview,
    };
  } catch (error) {
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to parse CSV',
    };
  }
}

/**
 * Refresh connector data based on mode
 */
export async function refreshConnector(
  connectorType: string,
  odsCode: string,
  postcode?: string
): Promise<ConnectorData> {
  switch (connectorType) {
    case 'GPAD':
      return await fetchGPAD(odsCode);
    case 'NHS_APP':
      return await fetchNHSApp(odsCode);
    case 'QOF':
      return await fetchQOF(odsCode);
    case 'FFT':
      return await fetchFFT(odsCode);
    case 'GPPS':
      return await fetchGPPS(odsCode);
    case 'IMD':
      if (!postcode) {
        throw new Error('Postcode required for IMD lookup');
      }
      const imdDecile = await fetchIMD(postcode);
      return {
        headline: imdDecile,
        series: [{ weekStart: new Date().toISOString(), value: imdDecile }],
        unit: 'decile',
        lastUpdated: new Date(),
      };
    default:
      throw new Error(`Unknown connector type: ${connectorType}`);
  }
}
