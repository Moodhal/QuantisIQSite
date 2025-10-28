import { readFileSync } from 'fs';
import { join } from 'path';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { eq, and } from 'drizzle-orm';
import { capabilities, dispositions, dispositionCapabilities } from '../shared/schema';

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is required');
}

const sql = neon(DATABASE_URL);
const db = drizzle(sql);

interface CapabilityData {
  code: string;
  label: string;
  category: string;
  role_tags: string[];
}

interface DispositionData {
  code: string;
  label: string;
  requires: string[];
}

interface CapabilitiesFile {
  generated_on: string;
  capabilities: CapabilityData[];
}

interface DispositionsFile {
  generated_on: string;
  dispositions: DispositionData[];
}

async function seedCatalog() {
  console.log('🌱 Starting catalog seed...');

  try {
    // Read JSON files
    const capabilitiesPath = join(process.cwd(), 'seed', 'capabilities.json');
    const dispositionsPath = join(process.cwd(), 'seed', 'dispositions.json');

    const capabilitiesData: CapabilitiesFile = JSON.parse(readFileSync(capabilitiesPath, 'utf-8'));
    const dispositionsData: DispositionsFile = JSON.parse(readFileSync(dispositionsPath, 'utf-8'));

    console.log(`📊 Found ${capabilitiesData.capabilities.length} capabilities and ${dispositionsData.dispositions.length} dispositions`);

    // Upsert capabilities
    console.log('📝 Upserting capabilities...');
    const capabilityMap = new Map<string, number>();
    
    for (const cap of capabilitiesData.capabilities) {
      const existing = await db.select()
        .from(capabilities)
        .where(eq(capabilities.code, cap.code))
        .limit(1);

      if (existing.length > 0) {
        // Update existing
        await db.update(capabilities)
          .set({
            label: cap.label,
            category: cap.category,
            roleTags: cap.role_tags,
          })
          .where(eq(capabilities.code, cap.code));
        capabilityMap.set(cap.code, existing[0].id);
        console.log(`  ✓ Updated capability: ${cap.code}`);
      } else {
        // Insert new
        const [inserted] = await db.insert(capabilities)
          .values({
            code: cap.code,
            label: cap.label,
            category: cap.category,
            roleTags: cap.role_tags,
          })
          .returning({ id: capabilities.id });
        capabilityMap.set(cap.code, inserted.id);
        console.log(`  + Created capability: ${cap.code}`);
      }
    }

    // Upsert dispositions
    console.log('📝 Upserting dispositions...');
    const dispositionMap = new Map<string, number>();

    for (const disp of dispositionsData.dispositions) {
      const existing = await db.select()
        .from(dispositions)
        .where(eq(dispositions.code, disp.code))
        .limit(1);

      if (existing.length > 0) {
        // Update existing
        await db.update(dispositions)
          .set({
            label: disp.label,
          })
          .where(eq(dispositions.code, disp.code));
        dispositionMap.set(disp.code, existing[0].id);
        console.log(`  ✓ Updated disposition: ${disp.code}`);
      } else {
        // Insert new
        const [inserted] = await db.insert(dispositions)
          .values({
            code: disp.code,
            label: disp.label,
          })
          .returning({ id: dispositions.id });
        dispositionMap.set(disp.code, inserted.id);
        console.log(`  + Created disposition: ${disp.code}`);
      }
    }

    // Create disposition-capability relationships
    console.log('🔗 Creating disposition-capability relationships...');
    
    for (const disp of dispositionsData.dispositions) {
      const dispositionId = dispositionMap.get(disp.code);
      if (!dispositionId) {
        console.warn(`  ⚠️ Disposition not found: ${disp.code}`);
        continue;
      }

      // First, remove existing relationships for this disposition
      await db.delete(dispositionCapabilities)
        .where(eq(dispositionCapabilities.dispositionId, dispositionId));

      // Then create new relationships
      for (const capCode of disp.requires) {
        const capabilityId = capabilityMap.get(capCode);
        if (!capabilityId) {
          console.warn(`  ⚠️ Capability not found: ${capCode} (required by ${disp.code})`);
          continue;
        }

        await db.insert(dispositionCapabilities)
          .values({
            dispositionId,
            capabilityId,
          })
          .onConflictDoNothing();
      }
      console.log(`  ✓ Linked ${disp.requires.length} capabilities to ${disp.code}`);
    }

    console.log('✅ Catalog seed completed successfully!');
    console.log(`   - ${capabilityMap.size} capabilities`);
    console.log(`   - ${dispositionMap.size} dispositions`);
    
  } catch (error) {
    console.error('❌ Seed failed:', error);
    throw error;
  }
}

seedCatalog()
  .then(() => {
    console.log('🎉 Done!');
    process.exit(0);
  })
  .catch((error) => {
    console.error('💥 Fatal error:', error);
    process.exit(1);
  });
