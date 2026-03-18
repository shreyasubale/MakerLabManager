import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import { categories } from './schema';

const dbPath = process.env.DATABASE_URL ?? './data/makerlabmanager.db';
const sqlite = new Database(dbPath);
const db = drizzle(sqlite);

const seedCategories = [
  // Component categories
  { name: 'Resistors', type: 'component' as const },
  { name: 'Capacitors', type: 'component' as const },
  { name: 'Inductors', type: 'component' as const },
  { name: 'Diodes', type: 'component' as const },
  { name: 'Transistors', type: 'component' as const },
  { name: 'ICs', type: 'component' as const },
  { name: 'Connectors', type: 'component' as const },
  { name: 'LEDs', type: 'component' as const },
  { name: 'Switches', type: 'component' as const },
  { name: 'Sensors', type: 'component' as const },
  // Consumable categories
  { name: '3D Printing', type: 'consumable' as const },
  { name: 'Soldering', type: 'consumable' as const },
  { name: 'Adhesives', type: 'consumable' as const },
  { name: 'Wires & Cables', type: 'consumable' as const },
  { name: 'PCB', type: 'consumable' as const },
  // Equipment categories
  { name: '3D Printers', type: 'equipment' as const },
  { name: 'Soldering Stations', type: 'equipment' as const },
  { name: 'Power Supplies', type: 'equipment' as const },
  { name: 'Measurement', type: 'equipment' as const },
  { name: 'CNC', type: 'equipment' as const },
  // Tool categories
  { name: 'Hand Tools', type: 'tool' as const },
  { name: 'Power Tools', type: 'tool' as const },
];

async function seed() {
  console.log('Seeding categories...');
  for (const cat of seedCategories) {
    await db.insert(categories).values(cat).onConflictDoNothing();
  }
  console.log(`Seeded ${seedCategories.length} categories.`);
  sqlite.close();
}

seed().catch(console.error);
