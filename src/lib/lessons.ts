import type { LessonDef, LetterCardCue, TrackId } from './types';

export const LETTER_CUES: Record<string, LetterCardCue> = {
  a: { letter: 'A', emoji: '🍎', word: { en: 'Apple', id: 'Apel' } },
  b: { letter: 'B', emoji: '🍌', word: { en: 'Banana', id: 'Bola' } },
  c: { letter: 'C', emoji: '🐱', word: { en: 'Cat', id: 'Ceri' } },
  d: { letter: 'D', emoji: '🐶', word: { en: 'Dog', id: 'Domba' } },
  e: { letter: 'E', emoji: '🐘', word: { en: 'Elephant', id: 'Elang' } },
  f: { letter: 'F', emoji: '🐸', word: { en: 'Frog', id: 'Flamingo' } },
  g: { letter: 'G', emoji: '🦒', word: { en: 'Giraffe', id: 'Gajah' } },
  h: { letter: 'H', emoji: '🐝', word: { en: 'Honeybee', id: 'Harimau' } },
  i: { letter: 'I', emoji: '🍦', word: { en: 'Ice Cream', id: 'Ikan' } },
  j: { letter: 'J', emoji: '🪼', word: { en: 'Jellyfish', id: 'Jerapah' } },
  k: { letter: 'K', emoji: '🐨', word: { en: 'Koala', id: 'Kucing' } },
  l: { letter: 'L', emoji: '🦁', word: { en: 'Lion', id: 'Lebah' } },
  m: { letter: 'M', emoji: '🐵', word: { en: 'Monkey', id: 'Monyet' } },
  n: { letter: 'N', emoji: '🪺', word: { en: 'Nest', id: 'Nanas' } },
  o: { letter: 'O', emoji: '🦉', word: { en: 'Owl', id: 'Orangutan' } },
  p: { letter: 'P', emoji: '🐼', word: { en: 'Panda', id: 'Panda' } },
  q: { letter: 'Q', emoji: '👑', word: { en: 'Queen', id: 'Quokka' } },
  r: { letter: 'R', emoji: '🐰', word: { en: 'Rabbit', id: 'Rusa' } },
  s: { letter: 'S', emoji: '☀️', word: { en: 'Sun', id: 'Singa' } },
  t: { letter: 'T', emoji: '🐢', word: { en: 'Turtle', id: 'Tupai' } },
  u: { letter: 'U', emoji: '☂️', word: { en: 'Umbrella', id: 'Ular' } },
  v: { letter: 'V', emoji: '🎻', word: { en: 'Violin', id: 'Vas' } },
  w: { letter: 'W', emoji: '🐳', word: { en: 'Whale', id: 'Wortel' } },
  x: { letter: 'X', emoji: '🎼', word: { en: 'Xylophone', id: 'Xilofon' } },
  y: { letter: 'Y', emoji: '🪀', word: { en: 'Yo-yo', id: 'Yoyo' } },
  z: { letter: 'Z', emoji: '🦓', word: { en: 'Zebra', id: 'Zebra' } },
};

export const LESSONS: LessonDef[] = [
  // Track 1: Little Cubs (Ages 4-6)
  {
    id: 'cub-1',
    track: 'cubs',
    mode: 'letters',
    badgeEmoji: '🐸',
    title: { en: 'Meet F & J', id: 'Kenalan F & J' },
    subtitle: { en: 'Find the two bumpy home keys!', id: 'Temukan dua tombol awal!' },
    prompts: {
      en: ['f', 'j', 'f', 'j', 'f', 'f', 'j', 'j', 'f', 'j'],
      id: ['f', 'j', 'f', 'j', 'f', 'f', 'j', 'j', 'f', 'j'],
    },
  },
  {
    id: 'cub-2',
    track: 'cubs',
    mode: 'letters',
    badgeEmoji: '🍎',
    title: { en: 'A to F Friends', id: 'Teman A sampai F' },
    subtitle: { en: 'Apple, Banana, Cat, Dog, Elephant, Frog', id: 'Apel, Bola, Ceri, Domba, Elang, Flamingo' },
    prompts: {
      en: ['a', 'b', 'c', 'd', 'e', 'f', 'a', 'c', 'e', 'f'],
      id: ['a', 'b', 'c', 'd', 'e', 'f', 'a', 'c', 'e', 'f'],
    },
  },
  {
    id: 'cub-3',
    track: 'cubs',
    mode: 'letters',
    badgeEmoji: '🦒',
    title: { en: 'G to L Safari', id: 'Safari G sampai L' },
    subtitle: { en: 'Giraffe, Honeybee, Koala & Lion', id: 'Gajah, Harimau, Ikan, Jerapah, Kucing, Lebah' },
    prompts: {
      en: ['g', 'h', 'i', 'j', 'k', 'l', 'g', 'i', 'k', 'l'],
      id: ['g', 'h', 'i', 'j', 'k', 'l', 'g', 'i', 'k', 'l'],
    },
  },
  {
    id: 'cub-4',
    track: 'cubs',
    mode: 'letters',
    badgeEmoji: '🐼',
    title: { en: 'M to S Meadow', id: 'Padang M sampai S' },
    subtitle: { en: 'Monkey, Owl, Panda, Rabbit & Sun', id: 'Monyet, Nanas, Panda, Rusa & Singa' },
    prompts: {
      en: ['m', 'n', 'o', 'p', 'q', 'r', 's', 'm', 'p', 's'],
      id: ['m', 'n', 'o', 'p', 'q', 'r', 's', 'm', 'p', 's'],
    },
  },
  {
    id: 'cub-5',
    track: 'cubs',
    mode: 'letters',
    badgeEmoji: '🐢',
    title: { en: 'T to Z Treasure', id: 'Harta T sampai Z' },
    subtitle: { en: 'Turtle, Whale, Yo-yo & Zebra', id: 'Tupai, Ular, Wortel, Yoyo & Zebra' },
    prompts: {
      en: ['t', 'u', 'v', 'w', 'x', 'y', 'z', 't', 'w', 'z'],
      id: ['t', 'u', 'v', 'w', 'x', 'y', 'z', 't', 'w', 'z'],
    },
  },
  {
    id: 'cub-6',
    track: 'cubs',
    mode: 'letters',
    badgeEmoji: '🌈',
    title: { en: 'Alphabet Party!', id: 'Pesta Alfabet!' },
    subtitle: { en: 'A joyful A to Z celebration', id: 'Perayaan huruf A sampai Z' },
    prompts: {
      en: ['a', 'm', 'f', 'p', 's', 'k', 'b', 't', 'r', 'o', 'l', 'z'],
      id: ['a', 'm', 'f', 'p', 's', 'k', 'b', 't', 'r', 'o', 'l', 'z'],
    },
  },

  // Track 2: Jungle Explorers (Ages 6-8)
  {
    id: 'exp-1',
    track: 'explorers',
    mode: 'words',
    badgeEmoji: '🏠',
    title: { en: 'Home Row Magic', id: 'Keajaiban Baris Utama' },
    subtitle: { en: 'Warm up with A S D F J K L', id: 'Pemanasan dengan A S D F J K L' },
    prompts: {
      en: ['dad', 'sad', 'lad', 'ask', 'fall', 'all'],
      id: ['ada', 'asa', 'aja', 'kaka', 'jala', 'sala'],
    },
  },
  {
    id: 'exp-2',
    track: 'explorers',
    mode: 'words',
    badgeEmoji: '☁️',
    title: { en: 'Top Row Sky', id: 'Langit Baris Atas' },
    subtitle: { en: 'Reach up to Q W E R T Y U I O P', id: 'Jangkau huruf Q W E R T Y U I O P' },
    prompts: {
      en: ['tree', 'rope', 'pure', 'toy', 'pet', 'top'],
      id: ['roti', 'topi', 'pita', 'tiru', 'peri', 'kopi'],
    },
  },
  {
    id: 'exp-3',
    track: 'explorers',
    mode: 'words',
    badgeEmoji: '🌿',
    title: { en: 'Bottom Row Bounce', id: 'Lompatan Baris Bawah' },
    subtitle: { en: 'Explore Z X C V B N M', id: 'Jelajahi Z X C V B N M' },
    prompts: {
      en: ['box', 'van', 'man', 'cub', 'bun', 'zoo'],
      id: ['ban', 'bumi', 'nama', 'cabai', 'mana', 'bina'],
    },
  },
  {
    id: 'exp-4',
    track: 'explorers',
    mode: 'words',
    badgeEmoji: '🦁',
    title: { en: 'Cute Animals', id: 'Hewan Lucu' },
    subtitle: { en: 'Type your favorite jungle pals', id: 'Ketik nama hewan kesukaanmu' },
    prompts: {
      en: ['cat', 'dog', 'frog', 'duck', 'bear', 'lion'],
      id: ['kucing', 'katak', 'bebek', 'rusa', 'ikan', 'singa'],
    },
  },
  {
    id: 'exp-5',
    track: 'explorers',
    mode: 'words',
    badgeEmoji: '🍉',
    title: { en: 'Yummy Fruits', id: 'Buah Lezat' },
    subtitle: { en: 'Sweet fruit words to spell', id: 'Eja nama buah-buahan manis' },
    prompts: {
      en: ['apple', 'mango', 'grape', 'melon', 'peach', 'plum'],
      id: ['apel', 'mangga', 'jeruk', 'melon', 'pisang', 'nanas'],
    },
  },
  {
    id: 'exp-6',
    track: 'explorers',
    mode: 'words',
    badgeEmoji: '🌻',
    title: { en: 'Sunny Nature', id: 'Alam Cerah' },
    subtitle: { en: 'Sun, clouds, stars & flowers', id: 'Awan, hujan, pohon & bintang' },
    prompts: {
      en: ['sun', 'tree', 'rain', 'star', 'cloud', 'leaf'],
      id: ['awan', 'hujan', 'pohon', 'bintang', 'bunga', 'daun'],
    },
  },

  // Track 3: Speedy Cheetahs (Ages 8-10)
  {
    id: 'spd-1',
    track: 'cheetahs',
    mode: 'sentences',
    badgeEmoji: '🐵',
    title: { en: 'Jungle Friends', id: 'Sahabat Rimba' },
    subtitle: { en: 'Fun short sentences with spaces', id: 'Kalimat pendek seru dengan spasi' },
    prompts: {
      en: ['momo loves sweet bananas', 'pipo panda takes a nap', 'kiko frog jumps so high'],
      id: ['momo suka pisang manis', 'pipo panda sedang tidur', 'kiko katak lompat tinggi'],
    },
  },
  {
    id: 'spd-2',
    track: 'cheetahs',
    mode: 'sentences',
    badgeEmoji: '🎈',
    title: { en: 'Silly Stories', id: 'Cerita Lucu' },
    subtitle: { en: 'Playful animal adventures', id: 'Petualangan hewan yang jenaka' },
    prompts: {
      en: ['a tiny duck wears a hat', 'the happy bear plays drums', 'bubu elephant blows bubbles'],
      id: ['bebek kecil pakai topi', 'beruang ceria main drum', 'bubu gajah tiup gelembung'],
    },
  },
  {
    id: 'spd-3',
    track: 'cheetahs',
    mode: 'sentences',
    badgeEmoji: '🌦️',
    title: { en: 'Rainbow Weather', id: 'Cuaca Pelangi' },
    subtitle: { en: 'Smooth rhythm & steady typing', id: 'Irama lancar & ketikan stabil' },
    prompts: {
      en: ['bright rainbows follow soft rain', 'fluffy clouds drift in the sky', 'warm sunshine wakes the jungle'],
      id: ['pelangi cerah muncul habis hujan', 'awan putih melayang di langit', 'mentari pagi hangatkan hutan'],
    },
  },
  {
    id: 'spd-4',
    track: 'cheetahs',
    mode: 'sentences',
    badgeEmoji: '🚀',
    title: { en: 'Space & Stars', id: 'Angkasa & Bintang' },
    subtitle: { en: 'Blast off with longer phrases', id: 'Meluncur dengan kalimat lebih panjang' },
    prompts: {
      en: ['silver rockets zoom past the moon', 'twinkling stars light up the night', 'brave kids explore new planets'],
      id: ['roket perak melesat ke bulan', 'bintang terang hiasi langit malam', 'anak hebat jelajahi planet baru'],
    },
  },
  {
    id: 'spd-5',
    track: 'cheetahs',
    mode: 'sentences',
    badgeEmoji: '🏆',
    title: { en: 'Super Typist Cup', id: 'Piala Jago Ketik' },
    subtitle: { en: 'Show off your speed & accuracy!', id: 'Tunjukkan kecepatan & ketelitianmu!' },
    prompts: {
      en: ['quick fingers dance on every key', 'practice daily to type like magic', 'you are a true jungle champion'],
      id: ['jari lincah menari di atas tombol', 'rajin berlatih bikin makin jago', 'kamu adalah juara rimba sejati'],
    },
  },
  {
    id: 'spd-6',
    track: 'cheetahs',
    mode: 'arcade',
    badgeEmoji: '🍓',
    title: { en: 'Fruit Pop Arcade!', id: 'Arcade Fruit Pop!' },
    subtitle: { en: 'Pop floating cartoon fruits by typing!', id: 'Pecahkan buah terbang dengan mengetik!' },
    prompts: {
      en: ['apple', 'pear', 'kiwi', 'plum', 'lime', 'fig', 'mango', 'berry', 'melon', 'grape', 'peach', 'lemon'],
      id: ['apel', 'pir', 'kiwi', 'jeruk', 'duku', 'salak', 'mangga', 'melon', 'jambu', 'nanas', 'pisang', 'lemon'],
    },
  },
];

export function getLessonsByTrack(track: TrackId): LessonDef[] {
  return LESSONS.filter((l) => l.track === track);
}

export function getNextLesson(currentId: string): LessonDef | null {
  const idx = LESSONS.findIndex((l) => l.id === currentId);
  if (idx === -1 || idx + 1 >= LESSONS.length) return null;
  return LESSONS[idx + 1];
}
