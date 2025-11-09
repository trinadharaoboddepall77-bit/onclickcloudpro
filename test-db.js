// Quick MongoDB Connection Test
const { MongoClient } = require('mongodb');
require('dotenv').config();

async function testConnection() {
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('❌ MONGODB_URI not found in .env file');
    process.exit(1);
  }

  console.log('🔄 Testing MongoDB connection...\n');
  console.log('URI:', uri.replace(/:[^:@]+@/, ':****@')); // Hide password
  
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log('\n✅ Successfully connected to MongoDB!');
    
    // List databases
    const databasesList = await client.db().admin().listDatabases();
    console.log('\n📊 Available databases:');
    databasesList.databases.forEach(db => console.log(`  - ${db.name}`));
    
    // Test cloudClipboard database
    const db = client.db('cloudClipboard');
    const collections = await db.listCollections().toArray();
    
    console.log('\n📁 Collections in cloudClipboard:');
    if (collections.length === 0) {
      console.log('  (No collections yet - will be created automatically)');
    } else {
      collections.forEach(col => console.log(`  - ${col.name}`));
    }
    
    console.log('\n✅ Database connection test PASSED!\n');
  } catch (error) {
    console.error('\n❌ Connection FAILED!');
    console.error('Error:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('  1. Check your MONGODB_URI in .env file');
    console.log('  2. Verify username and password are correct');
    console.log('  3. Ensure IP 0.0.0.0/0 is whitelisted in MongoDB Atlas');
    console.log('  4. Check if cluster is active in MongoDB Atlas\n');
    process.exit(1);
  } finally {
    await client.close();
  }
}

testConnection();
