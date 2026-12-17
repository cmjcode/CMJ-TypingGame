import type { Language, StoryChapter, StoryDef } from './types';

const both = (en: string, id: string): Record<Language, string> => ({ en, id });
const list = (en: string, id: string): Record<Language, string[]> => ({
  en: en.split(','),
  id: id.split(','),
});

/** One chapter: narration, short spelling words (4-6), words (6-8), one sentence (8-10). */
function chapter(
  text: Record<Language, string>,
  cubs: Record<Language, string[]>,
  explorers: Record<Language, string[]>,
  cheetahs: Record<Language, string[]>
): StoryChapter {
  return { text, prompts: { cubs, explorers, cheetahs } };
}

export const STORIES: StoryDef[] = [
  {
    id: 'story-race',
    scene: 'race',
    color: '#EF476F',
    title: both('Car Race', 'Balap Mobil'),
    subtitle: both('Type and the car zooms!', 'Ketik, mobil pun melaju!'),
    intro: both(
      'Today is the Jungle Grand Prix! Your car runs on typing power.',
      'Hari ini ada lomba Balap Rimba! Mobilmu jalan dengan tenaga ketikan.'
    ),
    chapters: [
      chapter(
        both('Engines on! Catch the yellow car.', 'Mesin menyala! Kejar mobil kuning.'),
        list('car,go', 'ban,gas'),
        list('car,road,fast', 'mobil,jalan,cepat'),
        list('my red car goes very fast', 'mobil merahku melaju cepat')
      ),
      chapter(
        both('Great! Now pass the green car.', 'Hebat! Sekarang salip mobil hijau.'),
        list('run,win', 'lari,ayo'),
        list('wheel,turn,speed', 'roda,belok,salip'),
        list('turn the wheel and pass them', 'putar setir dan salip lawan')
      ),
      chapter(
        both('The finish line is near. One more car!', 'Garis akhir sudah dekat. Satu mobil lagi!'),
        list('top,cup', 'juara'),
        list('flag,finish,winner', 'bendera,juara,piala'),
        list('we cross the line and win', 'kita sampai dan jadi juara')
      ),
    ],
    ending: both(
      'You crossed the finish line first! Everyone cheers for you.',
      'Kamu sampai di garis akhir paling dulu! Semua bersorak untukmu.'
    ),
  },
  {
    id: 'story-river',
    scene: 'river',
    color: '#118AB2',
    title: both('Fruit River', 'Sungai Buah'),
    subtitle: both('Catch fruit floating by', 'Tangkap buah yang hanyut'),
    intro: both(
      'The wind shook the trees and fruit fell into the river! Let us catch it for a picnic.',
      'Angin menggoyang pohon dan buah jatuh ke sungai! Ayo tangkap untuk piknik.'
    ),
    chapters: [
      chapter(
        both('Here comes the first fruit. Get the net!', 'Buah pertama datang. Siapkan jaring!'),
        list('pear,kiwi', 'apel,pir'),
        list('apple,pear,grape', 'apel,pir,anggur'),
        list('sweet fruit floats on the river', 'buah manis hanyut di sungai')
      ),
      chapter(
        both('The basket is filling up. Keep going!', 'Keranjang mulai terisi. Terus semangat!'),
        list('plum,apple', 'kiwi,jeruk'),
        list('mango,kiwi,melon', 'mangga,kiwi,semangka'),
        list('i catch them with my big net', 'aku tangkap pakai jaring besar')
      ),
      chapter(
        both('Our friends are hungry. Catch the last ones!', 'Teman-teman sudah lapar. Tangkap yang terakhir!'),
        list('melon,grape', 'apel,kiwi'),
        list('plum,orange,banana', 'manggis,jeruk,pisang'),
        list('we share fruit with our friends', 'kita berbagi buah dengan teman')
      ),
    ],
    ending: both(
      'The basket is full! Everyone shares a yummy fruit picnic.',
      'Keranjangnya penuh! Semua makan buah bersama dengan gembira.'
    ),
  },
  {
    id: 'story-rocket',
    scene: 'rocket',
    color: '#7C5CE0',
    title: both('Rocket to the Moon', 'Roket ke Bulan'),
    subtitle: both('Typing lights the engine', 'Ketikan menyalakan mesin'),
    intro: both(
      'The moon is lonely tonight. Let us fly up and say hello!',
      'Bulan kesepian malam ini. Ayo terbang ke sana dan menyapanya!'
    ),
    chapters: [
      chapter(
        both('Three, two, one, lift off through the clouds!', 'Tiga, dua, satu, terbang menembus awan!'),
        list('up,sky', 'awan,naik'),
        list('rocket,cloud,sky', 'roket,awan,langit'),
        list('the rocket flies over clouds', 'roket terbang di atas awan')
      ),
      chapter(
        both('Look, the stars are waving at us!', 'Lihat, bintang-bintang melambai pada kita!'),
        list('star,far', 'sinar,jauh'),
        list('star,planet,space', 'bintang,planet,angkasa'),
        list('bright stars wave hello to us', 'bintang terang menyapa kita')
      ),
      chapter(
        both('The moon is close. Slowly now!', 'Bulan sudah dekat. Pelan-pelan, ya!'),
        list('moon,hi', 'bulan,hai'),
        list('moon,land,friend', 'bulan,tiba,sahabat'),
        list('hello moon we are your friends', 'halo bulan kami sahabatmu')
      ),
    ],
    ending: both(
      'The moon smiles! Now it has a new friend: you.',
      'Bulan tersenyum! Sekarang ia punya sahabat baru, yaitu kamu.'
    ),
  },
  {
    id: 'story-train',
    scene: 'train',
    color: '#E76F51',
    title: both('Animal Train', 'Kereta Hewan'),
    subtitle: both('Pick up friends at each station', 'Jemput teman di tiap stasiun'),
    intro: both(
      'There is a birthday party in the city! Three friends are waiting for your train.',
      'Ada pesta ulang tahun di kota! Tiga teman menunggu keretamu.'
    ),
    chapters: [
      chapter(
        both('Choo choo! Bunny is at the first station.', 'Tut tut! Kelinci menunggu di stasiun pertama.'),
        list('toot,hop', 'rel,tut'),
        list('train,rail,bunny', 'kereta,rel,kelinci'),
        list('the train picks up little bunny', 'kereta menjemput si kelinci')
      ),
      chapter(
        both('Next stop: Bear. He brings honey.', 'Berikutnya Beruang. Ia membawa madu.'),
        list('bear,bag', 'madu,naik'),
        list('bear,honey,ticket', 'beruang,madu,tiket'),
        list('big bear brings sweet honey', 'beruang membawa madu manis')
      ),
      chapter(
        both('Last stop: Chick. Then off to the party!', 'Terakhir Anak Ayam. Lalu kita ke pesta!'),
        list('chick', 'ayam,kue'),
        list('chick,cake,party', 'ayam,kue,pesta'),
        list('we all ride to the party', 'kita semua pergi ke pesta')
      ),
    ],
    ending: both(
      'Everyone arrived on time. Happy birthday!',
      'Semua tiba tepat waktu. Selamat ulang tahun!'
    ),
  },
  {
    id: 'story-diver',
    scene: 'diver',
    color: '#0096C7',
    title: both('Treasure Dive', 'Selam Harta Karun'),
    subtitle: both('Dive deeper with every key', 'Makin ketik, makin dalam'),
    intro: both(
      'An old map shows a treasure chest at the bottom of the sea. Let us dive!',
      'Peta tua menunjukkan peti harta di dasar laut. Ayo menyelam!'
    ),
    chapters: [
      chapter(
        both('Splash! Little fish come to play.', 'Byur! Ikan kecil datang bermain.'),
        list('sea,fish', 'laut,ikan'),
        list('sea,fish,dive', 'laut,ikan,selam'),
        list('little fish swim around me', 'ikan kecil berenang di dekatku')
      ),
      chapter(
        both('Turtle knows the way. Follow along!', 'Penyu tahu jalannya. Ayo ikuti!'),
        list('wave,blue', 'penyu,biru'),
        list('turtle,coral,blue', 'penyu,karang,biru'),
        list('the kind turtle shows the way', 'penyu baik menunjukkan jalan')
      ),
      chapter(
        both('It is dark, but the jellyfish glow. The chest is near!', 'Mulai gelap, tapi ubur-ubur bersinar. Peti sudah dekat!'),
        list('gold,box', 'peti,emas'),
        list('light,chest,gold', 'cahaya,peti,emas'),
        list('a gold chest is on the sand', 'peti emas ada di atas pasir')
      ),
    ],
    ending: both(
      'The chest opens and it is full of shining stars. What a great diver!',
      'Peti terbuka dan isinya bintang berkilau. Kamu penyelam hebat!'
    ),
  },
  {
    id: 'story-garden',
    scene: 'garden',
    color: '#4CAF50',
    title: both('Magic Garden', 'Kebun Ajaib'),
    subtitle: both('Water the seeds by typing', 'Sirami benih dengan ketikan'),
    intro: both(
      'These magic seeds only drink typing water. Let us make the garden bloom!',
      'Benih ajaib ini hanya mau disiram dengan ketikan. Ayo buat kebun berbunga!'
    ),
    chapters: [
      chapter(
        both('The first seed wants to be a sunflower.', 'Benih pertama ingin menjadi bunga matahari.'),
        list('sun,seed', 'benih,air'),
        list('seed,sun,water', 'benih,tanah,siram'),
        list('i water the tiny seed', 'aku menyiram benih kecil')
      ),
      chapter(
        both('The second seed wants to be a tulip.', 'Benih kedua ingin menjadi tulip.'),
        list('leaf,grow', 'daun,akar'),
        list('leaf,tulip,grow', 'daun,tulip,tumbuh'),
        list('green leaves grow up and up', 'daun hijau tumbuh ke atas')
      ),
      chapter(
        both('The last seed is a surprise!', 'Benih terakhir adalah kejutan!'),
        list('tree,red', 'bunga,apel'),
        list('tree,apple,garden', 'pohon,apel,kebun'),
        list('look at my big apple tree', 'lihat pohon apelku yang besar')
      ),
    ],
    ending: both(
      'The whole garden is blooming and butterflies come to visit!',
      'Seluruh kebun berbunga dan kupu-kupu datang berkunjung!'
    ),
  },
  {
    id: 'story-fire',
    scene: 'fire',
    color: '#D62828',
    title: both('Fire Rescue', 'Pemadam Kebakaran'),
    subtitle: both('Type to spray the water', 'Ketik untuk menyemprot air'),
    intro: both(
      'Ring ring! Firefighter, the town needs your help. Typing sprays the water!',
      'Kring kring! Pemadam, kota butuh bantuanmu. Ketikan menyemprotkan air!'
    ),
    chapters: [
      chapter(
        both('Smoke at the bunny house. Quick!', 'Ada asap di rumah Kelinci. Cepat!'),
        list('hot,wet', 'api,air'),
        list('fire,water,help', 'api,air,tolong'),
        list('spray the water on the fire', 'semprotkan air ke arah api')
      ),
      chapter(
        both('Bunny is safe! Now the cat house.', 'Kelinci selamat! Sekarang rumah Kucing.'),
        list('hose,cat', 'pus,siram'),
        list('truck,hose,brave', 'selang,truk,berani'),
        list('brave helpers save the cat', 'pemadam berani menolong kucing')
      ),
      chapter(
        both('One more! Bear is waiting for you.', 'Satu lagi! Beruang menunggumu.'),
        list('safe,hug', 'aman,hore'),
        list('ladder,safe,hero', 'tangga,aman,pahlawan'),
        list('now all our friends are safe', 'sekarang semua teman aman')
      ),
    ],
    ending: both(
      'All the fires are out and everyone is safe. You are a hero!',
      'Semua api padam dan semua teman selamat. Kamu pahlawan!'
    ),
  },
  {
    id: 'story-dino',
    scene: 'dino',
    color: '#2A9D8F',
    title: both('Dino Goes Home', 'Dino Pulang'),
    subtitle: both('Hop over rocks to find Mama', 'Lompati batu, temui Ibu'),
    intro: both(
      'Little Dino played too far from home. Help him walk back to Mama!',
      'Dino kecil bermain terlalu jauh. Bantu dia pulang ke Ibu!'
    ),
    chapters: [
      chapter(
        both('Hop over the rocks, Dino!', 'Lompati batu-batunya, Dino!'),
        list('dino,hop', 'dino,batu'),
        list('dino,rock,jump', 'dino,batu,lompat'),
        list('little dino jumps over rocks', 'dino kecil melompati batu')
      ),
      chapter(
        both('Walk past the sleepy volcano.', 'Lewati gunung api yang sedang tidur.'),
        list('walk,hill', 'jalan,kaki'),
        list('walk,hill,fern', 'jalan,gunung,pakis'),
        list('he walks past the big volcano', 'ia berjalan melewati gunung')
      ),
      chapter(
        both('Do you hear that? Mama is calling!', 'Kamu dengar itu? Ibu memanggil!'),
        list('mama,home', 'ibu,rumah'),
        list('mama,hug,home', 'ibu,peluk,rumah'),
        list('mama gives dino a warm hug', 'ibu memeluk dino dengan hangat')
      ),
    ],
    ending: both(
      'Dino is home! Mama gives him a big warm hug. Thank you for helping.',
      'Dino sudah pulang! Ibu memeluknya erat. Terima kasih sudah membantu.'
    ),
  },
];

export function getNextStory(currentId: string): StoryDef | null {
  const idx = STORIES.findIndex((s) => s.id === currentId);
  return idx === -1 ? null : (STORIES[idx + 1] ?? null);
}
