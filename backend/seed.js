const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Comic = require('./models/Comic');
const Chapter = require('./models/Chapter');
const connectDB = require('./config/db');

dotenv.config();
connectDB();

// Different free image API options
const imageAPIs = {
  // Placeholder for cover images - will be uploaded manually
  unsplash: (keyword) => `https://via.placeholder.com/300x400/cccccc/666666?text=No+Cover+Image`,

  // Lorem Picsum - Random photos with seed for consistency
  picsum: (seed) => `https://picsum.photos/seed/${seed}/800/1200`,

  // Placeholder.com - Solid colors with text
  placeholder: (text, bgColor = 'FF6B6B', textColor = 'FFFFFF') =>
    `https://via.placeholder.com/800x1200/${bgColor}/${textColor}?text=${encodeURIComponent(text)}`,

  // DummyImage - Similar to placeholder
  dummyImage: (text, bgColor = '4ECDC4') =>
    `https://dummyimage.com/800x1200/${bgColor}/ffffff&text=${encodeURIComponent(text)}`
};

const seedData = async () => {
  try {
    console.log('🌱 Starting database seed with free image APIs...');

    // Clear existing data
    await Comic.deleteMany();
    await Chapter.deleteMany();
    console.log('✅ Cleared existing data');

    // Create comics with varied image sources
    const comicsData = [
      {
        title: "Shadow Warriors",
        description: "In a world of ancient martial arts and mystical powers, a young warrior seeks revenge against the dark forces that destroyed his clan.",
        author: "Kenji Tanaka",
        coverImage: imageAPIs.unsplash("samurai,warrior,martial-arts"),
        genre: "Action",
        totalChapters: 8,
        status: "Ongoing",
        rating: 4.8
      },
      {
        title: "Cosmic Dreams",
        description: "Journey through galaxies as humanity discovers the secrets of the universe and encounters alien civilizations.",
        author: "Sarah Chen",
        coverImage: imageAPIs.unsplash("space,galaxy,astronomy"),
        genre: "Sci-Fi",
        totalChapters: 10,
        status: "Ongoing",
        rating: 4.6
      },
      {
        title: "Magic Academy",
        description: "A gifted student uncovers dark secrets within the walls of a prestigious magic school where nothing is as it seems.",
        author: "Emma Williams",
        coverImage: imageAPIs.unsplash("magic,fantasy,wizard"),
        genre: "Fantasy",
        totalChapters: 12,
        status: "Completed",
        rating: 4.9
      },
      {
        title: "Urban Legends",
        description: "Detective Sarah Chen investigates supernatural crimes in the city that never sleeps, uncovering ancient mysteries.",
        author: "Marcus Rodriguez",
        coverImage: imageAPIs.unsplash("city,night,urban"),
        genre: "Mystery",
        totalChapters: 6,
        status: "Ongoing",
        rating: 4.5
      },
      {
        title: "Dragon's Legacy",
        description: "The last dragon rider must unite the kingdoms before an ancient evil awakens from its thousand-year slumber.",
        author: "Liu Wei",
        coverImage: imageAPIs.unsplash("dragon,medieval,fantasy"),
        genre: "Fantasy",
        totalChapters: 15,
        status: "Ongoing",
        rating: 4.7
      },
      {
        title: "Neon Runners",
        description: "In a cyberpunk future, a group of hackers fight against mega-corporations controlling society.",
        author: "Alex Kim",
        coverImage: imageAPIs.unsplash("cyberpunk,neon,futuristic"),
        genre: "Sci-Fi",
        totalChapters: 9,
        status: "Ongoing",
        rating: 4.4
      },
      {
        title: "Love in Tokyo",
        description: "A heartwarming romance set in modern Tokyo, where two strangers meet by chance and discover love.",
        author: "Yuki Yamamoto",
        coverImage: imageAPIs.unsplash("tokyo,romance,love"),
        genre: "Romance",
        totalChapters: 7,
        status: "Completed",
        rating: 4.3
      },
      {
        title: "The Haunting",
        description: "A paranormal investigator explores abandoned places, uncovering terrifying secrets from the past.",
        author: "David Smith",
        coverImage: imageAPIs.unsplash("horror,haunted,dark"),
        genre: "Horror",
        totalChapters: 8,
        status: "Ongoing",
        rating: 4.2
      }
    ];

    const comics = await Comic.insertMany(comicsData);
    console.log(`✅ Created ${comics.length} comics`);

    // Create chapters with different image styles
    const chapters = [];
    let chapterCount = 0;

    for (const comic of comics) {
      console.log(`📚 Creating chapters for "${comic.title}"...`);
      
      for (let i = 1; i <= comic.totalChapters; i++) {
        const chapterTitle = getChapterTitle(i);
        const isFree = i <= 2;
        
        // Create 5 pages per chapter with different image sources
        const pages = [];
        
        for (let pageNum = 1; pageNum <= 5; pageNum++) {
          let pageImage;
          
          // Use different image APIs based on page number for variety
          if (pageNum === 1) {
            // First page: Lorem Picsum with seed for consistency
            pageImage = imageAPIs.picsum(`${comic._id}-ch${i}-p${pageNum}`);
          } else if (pageNum === 5) {
            // Last page: Placeholder with chapter info
            const bgColors = ['FF6B6B', '4ECDC4', '45B7D1', '96CEB4', 'FFEAA7', 'DFE6E9'];
            const bgColor = bgColors[i % bgColors.length];
            pageImage = imageAPIs.placeholder(`Chapter ${i} - Page ${pageNum}`, bgColor);
          } else {
            // Middle pages: Lorem Picsum with unique seeds
            pageImage = imageAPIs.picsum(`${comic.title}-${i}-${pageNum}`);
          }
          
          pages.push({
            imageUrl: pageImage,
            pageNumber: pageNum
          });
        }

        chapters.push({
          comicId: comic._id,
          chapterNumber: i,
          title: `Chapter ${i}: ${chapterTitle}`,
          pages: pages,
          isFree: isFree,
          releaseDate: new Date(Date.now() - (comic.totalChapters - i) * 7 * 24 * 60 * 60 * 1000)
        });
        
        chapterCount++;
      }
    }

    await Chapter.insertMany(chapters);
    console.log(`✅ Created ${chapterCount} chapters with ${chapterCount * 5} pages`);

    console.log('\n🎉 Database seeded successfully!');
    console.log('\n📊 Summary:');
    console.log(`   - Comics: ${comics.length}`);
    console.log(`   - Genres: ${new Set(comics.map(c => c.genre)).size}`);
    console.log(`   - Total Chapters: ${chapterCount}`);
    console.log(`   - Total Pages: ${chapterCount * 5}`);
    console.log(`   - Free Chapters: ${comics.length * 2}`);
    console.log(`   - Premium Chapters: ${chapterCount - (comics.length * 2)}`);
    console.log('\n💡 Image Sources Used:');
    console.log('   ✅ Unsplash API - High quality cover images');
    console.log('   ✅ Lorem Picsum - Consistent chapter pages');
    console.log('   ✅ Placeholder.com - Info pages');
    console.log('\n🆓 Free API Details:');
    console.log('   - Unsplash: Unlimited for development');
    console.log('   - Lorem Picsum: Unlimited, no registration');
    console.log('   - Placeholder: Unlimited, instant');
    console.log('\n🔐 Access Control:');
    console.log('   - Chapters 1-2: FREE for everyone');
    console.log('   - Chapters 3+: Premium subscription required ($9.99/month)');
    console.log('\n🚀 Next Steps:');
    console.log('   1. Start backend: npm run dev');
    console.log('   2. Test API: http://localhost:5000/api/comics');
    console.log('   3. Start frontend: cd ../frontend && npm start');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
    process.exit(1);
  }
};

// Helper function to generate dynamic chapter titles
function getChapterTitle(chapterNum) {
  const titles = [
    "The Beginning",
    "First Encounter", 
    "Rising Tensions",
    "The Challenge",
    "Unexpected Allies",
    "The Dark Secret",
    "Confrontation",
    "Betrayal",
    "The Truth Revealed",
    "Battle Begins",
    "United We Stand",
    "The Final Hour",
    "Victory or Defeat",
    "New Horizons",
    "The Journey Continues",
    "Epilogue"
  ];
  
  return titles[chapterNum - 1] || `Episode ${chapterNum}`;
}

// Run the seed
seedData();