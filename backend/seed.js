const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Song = require('./models/Song');
const Playlist = require('./models/Playlist');
const SavedItem = require('./models/SavedItem');
const ListeningHistory = require('./models/ListeningHistory');
const Preference = require('./models/Preference');

const SAMPLE_SONGS = [
  {
    title: 'Neon Horizon',
    artist: 'Luna Echo',
    album: 'Midnight Drive',
    genre: 'Pop',
    mood: 'Happy',
    activity: 'Travelling',
    durationSeconds: 215,
    coverUrl: 'https://images.unsplash.com/photo-1614613535768-55830b5e19d9?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    playCount: 42,
    featured: true,
  },
  {
    title: 'Velvet Rain',
    artist: 'Kaito Beats',
    album: 'Study Sessions Vol. 2',
    genre: 'Lo-fi',
    mood: 'Relaxed',
    activity: 'Studying',
    durationSeconds: 192,
    coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
    playCount: 68,
    featured: true,
  },
  {
    title: 'Iron Pulse',
    artist: 'The Voltages',
    album: 'Overdrive',
    genre: 'Rock',
    mood: 'Energetic',
    activity: 'Gym',
    durationSeconds: 230,
    coverUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
    playCount: 54,
    featured: true,
  },
  {
    title: 'Moonlight Sonata Reimagined',
    artist: 'Clara Vance',
    album: 'Nocturnes',
    genre: 'Classical',
    mood: 'Sad',
    activity: 'Studying',
    durationSeconds: 264,
    coverUrl: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
    playCount: 31,
    featured: false,
  },
  {
    title: 'Concrete Crown',
    artist: 'J-Flow',
    album: 'City Lights',
    genre: 'Hip-Hop',
    mood: 'Energetic',
    activity: 'Gym',
    durationSeconds: 204,
    coverUrl: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
    playCount: 49,
    featured: true,
  },
  {
    title: 'Coffeehouse Drift',
    artist: 'Mellow Monk',
    album: 'Warmth',
    genre: 'Lo-fi',
    mood: 'Relaxed',
    activity: 'Working',
    durationSeconds: 185,
    coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
    playCount: 61,
    featured: false,
  },
  {
    title: 'Sunburst',
    artist: 'Aria & The Waves',
    album: 'Golden Hour',
    genre: 'Pop',
    mood: 'Happy',
    activity: 'Travelling',
    durationSeconds: 198,
    coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
    playCount: 37,
    featured: true,
  },
  {
    title: 'Thunder Road',
    artist: 'Crimson Tide',
    album: 'Static',
    genre: 'Rock',
    mood: 'Energetic',
    activity: 'Travelling',
    durationSeconds: 242,
    coverUrl: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
    playCount: 29,
    featured: false,
  },
  {
    title: 'Silent Reverie',
    artist: 'Julian Sterling',
    album: 'Solo Strings',
    genre: 'Classical',
    mood: 'Relaxed',
    activity: 'Working',
    durationSeconds: 250,
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3',
    playCount: 22,
    featured: false,
  },
  {
    title: 'Late Night Cipher',
    artist: 'Niko & Beats',
    album: 'Underground',
    genre: 'Hip-Hop',
    mood: 'Sad',
    activity: 'Working',
    durationSeconds: 210,
    coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3',
    playCount: 35,
    featured: false,
  },
  {
    title: 'Electric Sky',
    artist: 'Luna Echo',
    album: 'Midnight Drive',
    genre: 'Pop',
    mood: 'Energetic',
    activity: 'Gym',
    durationSeconds: 205,
    coverUrl: 'https://images.unsplash.com/photo-1511379938547-c1f69419868d?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3',
    playCount: 44,
    featured: true,
  },
  {
    title: 'Paper Lanterns',
    artist: 'Kaito Beats',
    album: 'Study Sessions Vol. 2',
    genre: 'Lo-fi',
    mood: 'Sad',
    activity: 'Studying',
    durationSeconds: 176,
    coverUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?auto=format&fit=crop&w=400&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3',
    playCount: 51,
    featured: false,
  },
];

async function seedDatabase() {
  try {
    let user = await User.findOne({ email: 'alex@sonicpulse.app' });
    if (!user) {
      const hashedPassword = await bcrypt.hash('password123', 10);
      user = await User.create({
        name: 'Alex Rivera',
        email: 'alex@sonicpulse.app',
        password: hashedPassword,
      });
    }

    const existingPref = await Preference.findOne({ userId: user._id });
    if (!existingPref) {
      await Preference.create({
        userId: user._id,
        favoriteMoods: ['Relaxed', 'Energetic'],
        favoriteActivities: ['Studying', 'Gym'],
        favoriteGenres: ['Lo-fi', 'Pop'],
      });
    }

    const songCount = await Song.countDocuments();
    if (songCount > 0) {
      return; // Already seeded
    }

    const createdSongs = await Song.insertMany(SAMPLE_SONGS);

    const playlists = await Playlist.insertMany([
      {
        name: 'Deep Focus Flow',
        description: 'Calm lo-fi and classical instrumentals for uninterrupted study and work.',
        category: 'Focus',
        coverUrl: 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=400&q=80',
        songs: [createdSongs[1]._id, createdSongs[3]._id, createdSongs[5]._id, createdSongs[8]._id, createdSongs[11]._id],
      },
      {
        name: 'High-Energy Gym',
        description: 'Adrenaline-pumping rock, hip-hop, and pop anthems to power your workout.',
        category: 'Workout',
        coverUrl: 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&w=400&q=80',
        songs: [createdSongs[2]._id, createdSongs[4]._id, createdSongs[10]._id],
      },
      {
        name: 'Weekend Roadtrip',
        description: 'Feel-good tracks for open highways and golden hour drives.',
        category: 'Party',
        coverUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=400&q=80',
        songs: [createdSongs[0]._id, createdSongs[6]._id, createdSongs[7]._id],
      },
      {
        name: 'Late Night Chill',
        description: 'Atmospheric beats for winding down after a long day.',
        category: 'Chill',
        coverUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&w=400&q=80',
        songs: [createdSongs[5]._id, createdSongs[9]._id, createdSongs[11]._id],
      },
    ]);

    // Seed SavedItems
    await SavedItem.insertMany([
      { userId: user._id, itemType: 'song', songId: createdSongs[0]._id },
      { userId: user._id, itemType: 'song', songId: createdSongs[1]._id },
      { userId: user._id, itemType: 'song', songId: createdSongs[4]._id },
      { userId: user._id, itemType: 'playlist', playlistId: playlists[0]._id },
    ]);

    // Seed 7 days of ListeningHistory
    const historyEntries = [];
    const now = Date.now();
    for (let dayOffset = 0; dayOffset < 7; dayOffset++) {
      const playsForDay = 2 + (dayOffset % 3);
      for (let i = 0; i < playsForDay; i++) {
        const song = createdSongs[(dayOffset * 2 + i) % createdSongs.length];
        historyEntries.push({
          userId: user._id,
          songId: song._id,
          playedAt: new Date(now - dayOffset * 24 * 60 * 60 * 1000 - i * 3600 * 1000),
          durationListened: song.durationSeconds,
        });
      }
    }
    await ListeningHistory.insertMany(historyEntries);

    console.log('Database seeded with sample songs, playlists, history, and preferences.');
  } catch (error) {
    console.error('Error seeding database:', error.message);
  }
}

module.exports = seedDatabase;
