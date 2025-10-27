import { promises as fs } from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import { db } from '../db';
import { staffSkillsCatalog, staffResponsibilitiesCatalog } from '@shared/schema';
import { eq } from 'drizzle-orm';

export async function loadStaffCatalogs() {
  try {
    // Check if catalogs are already loaded
    const existingSkills = await db.select().from(staffSkillsCatalog).limit(1);
    const existingResponsibilities = await db.select().from(staffResponsibilitiesCatalog).limit(1);

    if (existingSkills.length > 0 && existingResponsibilities.length > 0) {
      console.log('📚 Staff catalogs already loaded');
      return;
    }

    console.log('📚 Loading staff catalogs...');

    // Load skills catalog
    const skillsPath = path.join(process.cwd(), 'data', 'staff', 'skills_catalog_seed.csv');
    const skillsCsv = await fs.readFile(skillsPath, 'utf-8');
    const skillsRecords = parse(skillsCsv, {
      columns: true,
      skip_empty_lines: true,
    });

    for (const record of skillsRecords) {
      const r = record as any;
      await db.insert(staffSkillsCatalog).values({
        key: r.key,
        name: r.name,
        category: r.category || null,
        recommendedRoles: r.recommendedRoles || null,
        description: r.description || null,
      }).onConflictDoNothing();
    }

    console.log(`  ✓ Loaded ${skillsRecords.length} skills`);

    // Load responsibilities catalog
    const responsibilitiesPath = path.join(process.cwd(), 'data', 'staff', 'responsibilities_catalog_seed.csv');
    const responsibilitiesCsv = await fs.readFile(responsibilitiesPath, 'utf-8');
    const responsibilitiesRecords = parse(responsibilitiesCsv, {
      columns: true,
      skip_empty_lines: true,
    });

    for (const record of responsibilitiesRecords) {
      const r = record as any;
      await db.insert(staffResponsibilitiesCatalog).values({
        key: r.key,
        name: r.name,
        description: r.description || null,
      }).onConflictDoNothing();
    }

    console.log(`  ✓ Loaded ${responsibilitiesRecords.length} responsibilities`);
    console.log('✅ Staff catalogs loaded successfully');

  } catch (error) {
    console.error('❌ Failed to load staff catalogs:', error);
    // Don't fail server startup if catalogs can't be loaded
  }
}
