// Test script to debug comic upload
// Run this with: node test-upload.js

const mongoose = require('mongoose');
const Comic = require('./models/Comic');

async function testDatabaseConnection() {
  try {
    console.log('🔌 Connecting to MongoDB...');
    await mongoose.connect('mongodb://localhost:27017/comic-crate');
    console.log('✅ Connected to MongoDB successfully');
    
    // Check if comics exist
    const comics = await Comic.find();
    console.log(`📚 Found ${comics.length} comics in database:`);
    
    comics.forEach((comic, index) => {
      console.log(`${index + 1}. ${comic.title} by ${comic.author}`);
      console.log(`   - Cover: ${comic.coverImage}`);
      console.log(`   - Genre: ${comic.genre}`);
      console.log(`   - Status: ${comic.status}`);
      console.log(`   - Created: ${comic.createdAt}`);
      console.log('');
    });
    
    if (comics.length === 0) {
      console.log('❌ No comics found. This means uploads are not saving to database.');
      console.log('');
      console.log('🔍 Debugging steps:');
      console.log('1. Start the backend server: npm run dev');
      console.log('2. Try uploading a comic through the admin interface');
      console.log('3. Check the server console for debug logs');
      console.log('4. Look for error messages in the browser console');
    }
    
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
}

testDatabaseConnection();
