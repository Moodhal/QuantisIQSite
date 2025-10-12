/**
 * ODS (Organisation Data Service) lookup helper
 * Fetches GP Practice information from NHS Digital ODS API
 * Falls back to mock data if API is unavailable
 */

export interface ODSLookupResult {
  odsCode: string;
  name: string;
  address: string;
  postcode: string;
  pcnCode?: string;
  pcnName?: string;
  icbCode?: string;
  icbName?: string;
  listSize?: number;
  imdDecile?: number;
}

/**
 * Mock data for ODS codes (fallback when API is unavailable)
 */
const MOCK_ODS_DATA: Record<string, ODSLookupResult> = {
  'Y00001': {
    odsCode: 'Y00001',
    name: 'Demo Practice North',
    address: '123 Healthcare Street, London',
    postcode: 'NW1 1AA',
    pcnCode: 'PCN001',
    pcnName: 'NW London PCN',
    icbCode: 'ICB001',
    icbName: 'NHS North West London ICB',
    listSize: 12500,
    imdDecile: 3,
  },
  'Y00002': {
    odsCode: 'Y00002',
    name: 'Demo Practice South',
    address: '456 Medical Avenue, London',
    postcode: 'SW1 2BB',
    pcnCode: 'PCN001',
    pcnName: 'NW London PCN',
    icbCode: 'ICB001',
    icbName: 'NHS North West London ICB',
    listSize: 8900,
    imdDecile: 5,
  },
  'Y00003': {
    odsCode: 'Y00003',
    name: 'Demo Practice East',
    address: '789 Wellness Road, London',
    postcode: 'E1 3CC',
    pcnCode: 'PCN002',
    pcnName: 'East London PCN',
    icbCode: 'ICB002',
    icbName: 'NHS North East London ICB',
    listSize: 15200,
    imdDecile: 2,
  },
};

/**
 * Fetch ODS data from NHS Digital API
 * API endpoint: https://directory.spineservices.nhs.uk/ORD/2-0-0/organisations/{odsCode}
 */
async function fetchLiveODS(odsCode: string): Promise<ODSLookupResult | null> {
  try {
    const response = await fetch(
      `https://directory.spineservices.nhs.uk/ORD/2-0-0/organisations/${odsCode}`,
      {
        headers: {
          'Accept': 'application/json',
        },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    
    // Parse the ODS API response format
    const org = data.Organisation;
    if (!org) {
      return null;
    }

    // Extract address from GeoLoc.Location
    const location = org.GeoLoc?.Location;
    const addressLines = [
      location?.AddrLn1,
      location?.AddrLn2,
      location?.AddrLn3,
      location?.Town,
    ].filter(Boolean);

    // Find PCN relationship (primary care network)
    const pcnRel = org.Rels?.Rel?.find((r: any) => 
      r.Target?.PrimaryRoleId?.id === 'RO272' // PCN role
    );

    // Find ICB relationship (integrated care board)
    const icbRel = org.Rels?.Rel?.find((r: any) => 
      r.Target?.PrimaryRoleId?.id === 'RO98' || // ICB role
      r.Target?.PrimaryRoleId?.id === 'RO213' // CCG legacy role
    );

    return {
      odsCode: org.OrgId.extension,
      name: org.Name,
      address: addressLines.join(', '),
      postcode: location?.PostCode || '',
      pcnCode: pcnRel?.Target?.OrgId?.extension,
      pcnName: pcnRel?.Target?.orgName,
      icbCode: icbRel?.Target?.OrgId?.extension,
      icbName: icbRel?.Target?.orgName,
    };
  } catch (error) {
    console.error(`ODS API fetch failed for ${odsCode}:`, error);
    return null;
  }
}

/**
 * Calculate IMD decile from postcode (simplified mock implementation)
 * In production, this would use a proper IMD lookup service
 */
function calculateIMDDecile(postcode: string): number {
  // Mock implementation: derive from postcode area
  const postcodeArea = postcode.split(' ')[0];
  const hash = postcodeArea.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return (hash % 10) + 1; // Returns 1-10
}

/**
 * Main ODS lookup function
 * Attempts live fetch, falls back to mock data
 */
export async function lookupODS(odsCode: string): Promise<ODSLookupResult> {
  const normalizedCode = odsCode.toUpperCase().trim();

  // Try live API first
  const liveData = await fetchLiveODS(normalizedCode);
  if (liveData) {
    // Add IMD decile calculation
    liveData.imdDecile = calculateIMDDecile(liveData.postcode);
    return liveData;
  }

  // Fallback to mock data
  const mockData = MOCK_ODS_DATA[normalizedCode];
  if (mockData) {
    return mockData;
  }

  // Generate sensible mock data for unknown codes
  const imdDecile = calculateIMDDecile('NW1 1AA'); // Default postcode for decile
  return {
    odsCode: normalizedCode,
    name: `Practice ${normalizedCode}`,
    address: `${normalizedCode} Medical Centre, London`,
    postcode: 'NW1 1AA',
    pcnCode: 'PCN001',
    pcnName: 'Primary Care Network',
    icbCode: 'ICB001',
    icbName: 'NHS Integrated Care Board',
    listSize: Math.floor(Math.random() * 10000) + 5000,
    imdDecile,
  };
}

/**
 * Bulk ODS lookup (for importing multiple practices)
 */
export async function lookupODSBulk(odsCodes: string[]): Promise<ODSLookupResult[]> {
  const results = await Promise.all(
    odsCodes.map(code => lookupODS(code))
  );
  return results;
}
