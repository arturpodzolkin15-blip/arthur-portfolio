// Portfolio content. To add a work: copy one block, set a unique slug,
// put a 16:9 still in img/<slug>.webp (or .jpg) and fill the video source.
// video: { type: 'vimeo', id } | { type: 'wistia', id } | { type: 'mp4', src }
// loop (optional): short muted mp4 (5–10 s, 1080p, no sound) for the full-screen background and the frame.
window.SITE = {
  name: 'Arthur Podzolkin',
  role: 'Director of Photography',
  city: 'Berlin',
  email: 'artur.podzolkin15@gmail.com',
  phone: '+49 152 24743901',
  reel: { type: 'vimeo', id: '1153429516' },
  categories: { commercial: 'Commercial', music: 'Music video', film: 'Film & Fashion' }
};

window.WORKS = [
  { slug: 'natural-aesthetic', ar: 16/9, title: 'Natural Aesthetic', cat: 'commercial', kind: 'Commercial',
    client: '99views', year: '2026',
    credits: [['Director', 'Ivan Boljat'], ['Director of Photography', 'Arthur Podzolkin'], ['Agency', '99views']],
    video: { type: 'vimeo', id: '1219976692' } },
  { slug: 'borderlin', ar: 16/9, title: 'Borderlin', cat: 'film', kind: 'Short film',
    client: 'Esse Production House', year: '2026',
    credits: [['Director', 'Volodymyr Postypnyi'], ['Director of Photography', 'Arthur Podzolkin'], ['Production', 'Esse Production House'], ['Place', 'Berlin']],
    video: { type: 'vimeo', id: '1172578430' } },
  { slug: 'pay2easy', ar: 1.433, title: 'Pay2Easy', cat: 'commercial', kind: 'Commercial',
    client: '99views', year: '',
    credits: [['Director', 'Ivan Boljat'], ['Director of Photography', 'Arthur Podzolkin'], ['Agency', '99views']],
    video: { type: 'vimeo', id: '1237421178' } },
  { slug: 'arent-people-flowers', ar: 4/3, title: 'Aren’t people flowers?', cat: 'film', kind: 'Fashion film',
    client: 'Independent', year: '',
    credits: [['Director of Photography', 'Arthur Podzolkin']],
    video: { type: 'wistia', id: '1el1us1mk4' } },
  { slug: 'le-cri', ar: 3/2, title: 'Le Cri', cat: 'film', kind: 'Experimental / Fashion campaign',
    client: 'Independent', year: '',
    credits: [['Director of Photography', 'Arthur Podzolkin']],
    video: { type: 'wistia', id: 'zqon8zdxoo' } },
  { slug: 'jewelry-commercial', ar: 1.505, title: 'Butoh', cat: 'commercial', kind: 'Commercial',
    client: 'Godspeed Labs', year: '',
    credits: [['Director', 'Kyrylo Alferiev'], ['Director of Photography', 'Arthur Podzolkin'], ['Production', 'Godspeed Labs']],
    video: { type: 'wistia', id: 've07i6fsfc' } },
  { slug: 'sophi-lozina-along-the-tracks', ar: 3/2, title: 'Along the Tracks', artist: 'Sophi Lozina', cat: 'music', kind: 'Music video',
    client: 'Sophi Lozina', year: '',
    credits: [['Artist', 'Sophi Lozina'], ['Director of Photography', 'Arthur Podzolkin']],
    video: { type: 'wistia', id: 'xr1h0xzshe' } },
  { slug: 'little-miracle', ar: 16/9, title: 'Little Miracle', cat: 'commercial', kind: 'Commercial',
    client: '99views', year: '',
    credits: [['Director', 'Ivan Boljat'], ['Director of Photography', 'Arthur Podzolkin'], ['Agency', '99views']],
    video: { type: 'vimeo', id: '1169871339' } },
  { slug: 'sophi-lozina-2pm-on-a-monday', ar: 4/3, title: '2pm on a Monday', artist: 'Sophi Lozina', cat: 'music', kind: 'Music video',
    client: 'Le Fou Production House', year: '',
    credits: [['Artist', 'Sophi Lozina'], ['Director', 'Arthur Podzolkin'], ['Director of Photography', 'Arthur Podzolkin'], ['Production', 'Le Fou Production House']],
    video: { type: 'vimeo', id: '1051902022' } },
  { slug: 'future-zoo-her-running', ar: 1.337, title: 'Her Running', artist: 'Future Zoo', cat: 'music', kind: 'Music video',
    client: 'Future Zoo', year: '',
    credits: [['Artist', 'Future Zoo'], ['Director of Photography', 'Arthur Podzolkin']],
    video: { type: 'wistia', id: '9exlcst5lw' } },
  { slug: 'arsc', ar: 5/3, title: 'ARSC', cat: 'commercial', kind: 'Commercial',
    client: 'ARSC', year: '',
    credits: [['Director of Photography', 'Arthur Podzolkin']],
    video: { type: 'vimeo', id: '1008424217' } },
  { slug: 'nima-berlin', ar: 16/9, title: 'Nima Berlin', cat: 'commercial', kind: 'E-commerce',
    client: '99views', year: '',
    credits: [['Director of Photography', 'Arthur Podzolkin'], ['Agency', '99views']],
    video: { type: 'wistia', id: 'zg7dzas94o' } }
];

// Short muted loops for the home frame and background. Until real clips arrive these are
// placeholder loops generated from each still (slow push-in); replace video/<slug>-loop.mp4.
window.WORKS.forEach(w => { if (!w.loop) w.loop = `video/${w.slug}-loop.mp4`; });
