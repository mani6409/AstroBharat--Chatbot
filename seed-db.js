import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { connectDB } from './db.js';
import mongoose from 'mongoose';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dataDir = path.resolve(__dirname, 'ChatBot Query Json Data');

const seedDatabase = async () => {
  let conn;
  try {
    // 1. Connect to MongoDB Atlas
    conn = await connectDB();

    // 2. Locate data directory
    if (!fs.existsSync(dataDir)) {
      throw new Error(`Data directory not found at: ${dataDir}`);
    }

    const files = fs.readdirSync(dataDir).filter(file => file.endsWith('.json'));
    console.log(`Found ${files.length} JSON files to import:`, files);

    // Retrieve existing collections to drop them safely
    const collections = await conn.db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);

    for (const file of files) {
      const modelName = file.replace('.json', '');
      const filePath = path.join(dataDir, file);
      
      console.log(`\nProcessing file: ${file} -> Collection: ${modelName}`);

      // Read and parse JSON file
      const rawData = fs.readFileSync(filePath, 'utf8');
      const data = JSON.parse(rawData);

      // Define a dynamic model with a flexible schema
      const schema = new mongoose.Schema({}, { strict: false, collection: modelName, versionKey: false });
      
      // Prevent model overwrite conflicts in Mongoose compilation cache
      if (mongoose.models[modelName]) {
        delete mongoose.models[modelName];
      }
      const Model = mongoose.model(modelName, schema);

      // Drop the collection if it already exists to guarantee fresh seed
      if (collectionNames.includes(modelName)) {
        await conn.db.dropCollection(modelName);
        console.log(`  Dropped existing collection: ${modelName}`);
      }

      // Insert data based on format (array or single object)
      if (Array.isArray(data)) {
        if (data.length > 0) {
          await Model.insertMany(data);
          console.log(`  Successfully inserted ${data.length} documents into '${modelName}'`);
        } else {
          console.log(`  Empty array in '${file}', skipping insertion.`);
        }
      } else if (data && typeof data === 'object') {
        await Model.create(data);
        console.log(`  Successfully inserted 1 document into '${modelName}'`);
      } else {
        console.warn(`  Unsupported JSON structure in '${file}', skipping.`);
      }
    }

    console.log('\nSeeding completed successfully!');
  } catch (error) {
    console.error('Seeding failed with error:', error);
  } finally {
    if (conn) {
      await mongoose.disconnect();
      console.log('Database connection closed.');
    }
  }
};

seedDatabase();
