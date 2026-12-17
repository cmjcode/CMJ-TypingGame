import type { HatDef, Language, MascotDef, TrackId } from './types';

export const MASCOTS: MascotDef[] = [
  {
    id: 'keycap',
    name: { en: 'Kibo Keycap', id: 'Kibo Tombol' },
    tagline: { en: 'Musical keycap who loves trophies!', id: 'Tombol musik yang suka piala!' },
    accent: '#6EB8F0',
  },
  {
    id: 'monkey',
    name: { en: 'Momo Monkey', id: 'Momo Monyet' },
    tagline: { en: 'Loves bananas & speedy fingers!', id: 'Suka pisang & jari lincah!' },
    accent: '#FF9F1C',
  },
  {
    id: 'panda',
    name: { en: 'Pipo Panda', id: 'Pipo Panda' },
    tagline: { en: 'Calm, cozy, and super accurate!', id: 'Tenang, lucu, dan super teliti!' },
    accent: '#2EC4B6',
  },
  {
    id: 'frog',
    name: { en: 'Kiko Frog', id: 'Kiko Katak' },
    tagline: { en: 'Hops higher with every word!', id: 'Melompat tinggi tiap kata!' },
    accent: '#70E000',
  },
  {
    id: 'elephant',
    name: { en: 'Bubu Elephant', id: 'Bubu Gajah' },
    tagline: { en: 'Big heart, gentle taps!', id: 'Hati besar, ketikan lembut!' },
    accent: '#72A8FF',
  },
];

export const HATS: HatDef[] = [
  { id: 'crown', emoji: '👑', requiredStars: 3, name: { en: 'Golden Crown', id: 'Mahkota Emas' } },
  { id: 'explorer', emoji: '🧭', requiredStars: 6, name: { en: 'Explorer Hat', id: 'Topi Penjelajah' } },
  { id: 'party', emoji: '🎉', requiredStars: 12, name: { en: 'Party Hat', id: 'Topi Pesta' } },
  { id: 'bowtie', emoji: '🎀', requiredStars: 18, name: { en: 'Sunny Bowtie', id: 'Dasi Kupu-kupu' } },
  { id: 'glasses', emoji: '🕶️', requiredStars: 27, name: { en: 'Cool Shades', id: 'Kacamata Keren' } },
  { id: 'cape', emoji: '🦸', requiredStars: 36, name: { en: 'Hero Cape', id: 'Jubah Pahlawan' } },
];

export const TRACKS: Record<
  TrackId,
  {
    emoji: string;
    ages: Record<Language, string>;
    title: Record<Language, string>;
    desc: Record<Language, string>;
    color: string;
  }
> = {
  cubs: {
    emoji: '🐣',
    ages: { en: 'Ages 4–6', id: 'Usia 4–6' },
    title: { en: 'Little Cubs', id: 'Anak Rimba' },
    desc: { en: 'Big letters, pictures & gentle play', id: 'Huruf besar, gambar & main santai' },
    color: '#FF7B54',
  },
  explorers: {
    emoji: '🌴',
    ages: { en: 'Ages 6–8', id: 'Usia 6–8' },
    title: { en: 'Jungle Explorers', id: 'Penjelajah Hutan' },
    desc: { en: 'Keyboard rows & cute animal words', id: 'Baris keyboard & kata hewan lucu' },
    color: '#2EC4B6',
  },
  cheetahs: {
    emoji: '⚡',
    ages: { en: 'Ages 8–10', id: 'Usia 8–10' },
    title: { en: 'Speedy Cheetahs', id: 'Cheetah Kilat' },
    desc: { en: 'Fun sentences & Fruit Pop arcade!', id: 'Kalimat seru & game Fruit Pop!' },
    color: '#8338EC',
  },
};

export const UI_TEXT: Record<
  Language,
  {
    appTitle: string;
    appSubtitle: string;
    stars: string;
    closet: string;
    soundOn: string;
    soundOff: string;
    voiceOn: string;
    voiceOff: string;
    backToMap: string;
    play: string;
    playAgain: string;
    nextLesson: string;
    recommended: string;
    streak: string;
    accuracy: string;
    speed: string;
    pressKey: string;
    pressSpace: string;
    greatJob: string;
    oopsTryAgain: string;
    awesomeStreak: string;
    lessonComplete: string;
    newHatUnlocked: string;
    closetTitle: string;
    chooseFriend: string;
    chooseAccessory: string;
    noHat: string;
    needStars: string;
    done: string;
    fruitPopHint: string;
    fruitPopScore: string;
    fruitPopRoundDone: string;
    spacebar: string;
    updateAvailable: string;
    updateNow: string;
    updateLater: string;
    updateDownloading: string;
    updateReady: string;
    updateRestart: string;
    updateFailed: string;
    updateRetry: string;
    storyTab: string;
    storyTabAges: string;
    storyTabDesc: string;
    storyChapter: string;
    storyEnd: string;
    storyGo: string;
    storyFinish: string;
    storyComplete: string;
    nextStory: string;
    chooseLevel: string;
    levelLetters: string;
    levelWords: string;
    levelSentences: string;
  }
> = {
  en: {
    appTitle: 'CMJ-TypingGame',
    appSubtitle: 'Playful Offline Typing Adventure',
    stars: 'Stars',
    closet: 'Friends & Hats',
    soundOn: 'Sound On',
    soundOff: 'Sound Off',
    voiceOn: 'Voice On',
    voiceOff: 'Voice Off',
    backToMap: 'Map',
    play: 'Play!',
    playAgain: 'Play Again',
    nextLesson: 'Next Lesson',
    recommended: 'Next Up!',
    streak: 'Streak',
    accuracy: 'Accuracy',
    speed: 'WPM',
    pressKey: 'Press this key:',
    pressSpace: 'Press SPACEBAR!',
    greatJob: 'Yay! Great tap!',
    oopsTryAgain: 'Almost! Look at the glowing key!',
    awesomeStreak: 'Super combo!',
    lessonComplete: 'Hooray! Lesson Complete!',
    newHatUnlocked: 'New Accessory Unlocked!',
    closetTitle: 'Jungle Friends & Hats',
    chooseFriend: 'Pick Your Typing Buddy',
    chooseAccessory: 'Wear a Reward Accessory',
    noHat: 'No Accessory',
    needStars: 'stars',
    done: 'Let’s Go!',
    fruitPopHint: 'Type the letter or word on a floating fruit to pop it!',
    fruitPopScore: 'Popped',
    fruitPopRoundDone: 'Juicy Victory!',
    spacebar: 'SPACE',
    updateAvailable: 'Version {version} is available',
    updateNow: 'Update',
    updateLater: 'Later',
    updateDownloading: 'Downloading update...',
    updateReady: 'Update installed',
    updateRestart: 'Restart',
    updateFailed: 'Update failed. Check the internet connection.',
    updateRetry: 'Try Again',
    storyTab: 'Story World',
    storyTabAges: 'All ages',
    storyTabDesc: '8 games that move when you type!',
    storyChapter: 'Part',
    storyEnd: 'The End',
    storyGo: 'Let’s go!',
    storyFinish: 'See my stars',
    storyComplete: 'Hooray! Story Complete!',
    nextStory: 'Next Story',
    chooseLevel: 'I want to type:',
    levelLetters: 'Letters',
    levelWords: 'Words',
    levelSentences: 'Sentences',
  },
  id: {
    appTitle: 'CMJ-TypingGame',
    appSubtitle: 'Petualangan Mengetik Offline Seru',
    stars: 'Bintang',
    closet: 'Teman & Topi',
    soundOn: 'Suara Aktif',
    soundOff: 'Suara Mati',
    voiceOn: 'Baca Aktif',
    voiceOff: 'Baca Mati',
    backToMap: 'Peta',
    play: 'Main!',
    playAgain: 'Main Lagi',
    nextLesson: 'Pelajaran Berikutnya',
    recommended: 'Ayo Mulai!',
    streak: 'Beruntun',
    accuracy: 'Akurasi',
    speed: 'KPM',
    pressKey: 'Tekan tombol ini:',
    pressSpace: 'Tekan SPASI!',
    greatJob: 'Hore! Hebat sekali!',
    oopsTryAgain: 'Hampir tepat! Lihat tombol yang menyala!',
    awesomeStreak: 'Kombo keren!',
    lessonComplete: 'Hore! Pelajaran Selesai!',
    newHatUnlocked: 'Aksesori Baru Terbuka!',
    closetTitle: 'Teman Rimba & Koleksi Topi',
    chooseFriend: 'Pilih Teman Mengetikmu',
    chooseAccessory: 'Pakai Aksesori Hadiah',
    noHat: 'Tanpa Topi',
    needStars: 'bintang',
    done: 'Ayo Main!',
    fruitPopHint: 'Ketik huruf atau kata di buah terbang untuk memecahkannya!',
    fruitPopScore: 'Terpecahkan',
    fruitPopRoundDone: 'Kemenangan Segar!',
    spacebar: 'SPASI',
    updateAvailable: 'Versi {version} tersedia',
    updateNow: 'Perbarui',
    updateLater: 'Nanti',
    updateDownloading: 'Mengunduh pembaruan...',
    updateReady: 'Pembaruan terpasang',
    updateRestart: 'Mulai Ulang',
    updateFailed: 'Pembaruan gagal. Periksa koneksi internet.',
    updateRetry: 'Coba Lagi',
    storyTab: 'Dunia Cerita',
    storyTabAges: 'Semua usia',
    storyTabDesc: '8 game yang bergerak saat kamu mengetik!',
    storyChapter: 'Babak',
    storyEnd: 'Tamat',
    storyGo: 'Ayo!',
    storyFinish: 'Lihat bintangku',
    storyComplete: 'Hore! Cerita Selesai!',
    nextStory: 'Cerita Berikutnya',
    chooseLevel: 'Aku mau mengetik:',
    levelLetters: 'Huruf',
    levelWords: 'Kata',
    levelSentences: 'Kalimat',
  },
};
