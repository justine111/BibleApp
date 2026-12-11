export type ThemeMode = 'light' | 'sepia' | 'dark';

export type BibleVersionId =
  | 'ESV'
  | 'NKJV'
  | 'NLT'
  | 'NASB'
  | 'KJV'
  | 'WEB'
  | 'AMP'
  | 'MSG'
  | 'RSV';

export interface BibleVersionInfo {
  id: BibleVersionId;
  name: string;
  description: string;
}

export interface BibleVerse {
  number: number;
  text: string;
}

export interface BibleBookMeta {
  number: number;
  id: string;
  name: string;
  testament: 'Old Testament' | 'New Testament';
  chaptersCount: number;
}

export interface StoryScene {
  heading: string;
  caption: string;
  durationSec: number;
  panFrom: { x: number; y: number; scale: number };
  panTo: { x: number; y: number; scale: number };
  moodColor: string;
}

export interface BibleStory {
  id: string;
  title: string;
  reference: string;
  bookId: string;
  chapter: number;
  testament: 'Old Testament' | 'New Testament';
  durationLabel: string;
  summary: string;
  imagePath: string | null;
  cropZoom?: boolean;
  palette: [string, string, string];
  scenes: StoryScene[];
}

export interface ReadingPlan {
  id: string;
  title: string;
  subtitle: string;
  days: number;
  steps: {
    day: number;
    title: string;
    reference: string;
    bookId: string;
    chapter: number;
  }[];
}

export const BIBLE_VERSIONS: BibleVersionInfo[] = [
  { id: 'ESV', name: 'English Standard Version', description: 'Literal, literary modern translation' },
  { id: 'NKJV', name: 'New King James Version', description: 'Classic cadence with updated clarity' },
  { id: 'NLT', name: 'New Living Translation', description: 'Warm, thought-for-thought readability' },
  { id: 'NASB', name: 'New American Standard Bible', description: 'Word-for-word precision' },
  { id: 'KJV', name: 'King James Version', description: 'Historic 1611 English standard (Offline)' },
  { id: 'WEB', name: 'World English Bible', description: 'Modern public-domain translation (Offline)' },
  { id: 'AMP', name: 'Amplified Bible', description: 'Expanded nuances and context' },
  { id: 'MSG', name: 'The Message', description: 'Contemporary narrative paraphrase' },
  { id: 'RSV', name: 'Revised Standard Version', description: 'Scholarly ecumenical revision' },
];

export const HIGHLIGHT_INKS = [
  { id: 'amber', label: 'Amber', lightClass: 'bg-amber-100/90 text-stone-900', darkClass: 'dark:bg-amber-900/40 dark:text-amber-50', swatch: '#FDE68A' },
  { id: 'olive', label: 'Olive', lightClass: 'bg-emerald-100/80 text-stone-900', darkClass: 'dark:bg-emerald-900/35 dark:text-emerald-50', swatch: '#A7F3D0' },
  { id: 'sky', label: 'Sky', lightClass: 'bg-sky-100/85 text-stone-900', darkClass: 'dark:bg-sky-900/40 dark:text-sky-50', swatch: '#BAE6FD' },
  { id: 'rose', label: 'Rose', lightClass: 'bg-rose-100/85 text-stone-900', darkClass: 'dark:bg-rose-900/40 dark:text-rose-50', swatch: '#FECDD3' },
] as const;

export const BIBLE_BOOKS: BibleBookMeta[] = [
  { number: 1, id: 'genesis', name: 'Genesis', testament: 'Old Testament', chaptersCount: 50 },
  { number: 2, id: 'exodus', name: 'Exodus', testament: 'Old Testament', chaptersCount: 40 },
  { number: 3, id: 'leviticus', name: 'Leviticus', testament: 'Old Testament', chaptersCount: 27 },
  { number: 4, id: 'numbers', name: 'Numbers', testament: 'Old Testament', chaptersCount: 36 },
  { number: 5, id: 'deuteronomy', name: 'Deuteronomy', testament: 'Old Testament', chaptersCount: 34 },
  { number: 6, id: 'joshua', name: 'Joshua', testament: 'Old Testament', chaptersCount: 24 },
  { number: 7, id: 'judges', name: 'Judges', testament: 'Old Testament', chaptersCount: 21 },
  { number: 8, id: 'ruth', name: 'Ruth', testament: 'Old Testament', chaptersCount: 4 },
  { number: 9, id: '1samuel', name: '1 Samuel', testament: 'Old Testament', chaptersCount: 31 },
  { number: 10, id: '2samuel', name: '2 Samuel', testament: 'Old Testament', chaptersCount: 24 },
  { number: 11, id: '1kings', name: '1 Kings', testament: 'Old Testament', chaptersCount: 22 },
  { number: 12, id: '2kings', name: '2 Kings', testament: 'Old Testament', chaptersCount: 25 },
  { number: 13, id: '1chronicles', name: '1 Chronicles', testament: 'Old Testament', chaptersCount: 29 },
  { number: 14, id: '2chronicles', name: '2 Chronicles', testament: 'Old Testament', chaptersCount: 36 },
  { number: 15, id: 'ezra', name: 'Ezra', testament: 'Old Testament', chaptersCount: 10 },
  { number: 16, id: 'nehemiah', name: 'Nehemiah', testament: 'Old Testament', chaptersCount: 13 },
  { number: 17, id: 'esther', name: 'Esther', testament: 'Old Testament', chaptersCount: 10 },
  { number: 18, id: 'job', name: 'Job', testament: 'Old Testament', chaptersCount: 42 },
  { number: 19, id: 'psalms', name: 'Psalms', testament: 'Old Testament', chaptersCount: 150 },
  { number: 20, id: 'proverbs', name: 'Proverbs', testament: 'Old Testament', chaptersCount: 31 },
  { number: 21, id: 'ecclesiastes', name: 'Ecclesiastes', testament: 'Old Testament', chaptersCount: 12 },
  { number: 22, id: 'songofsolomon', name: 'Song of Solomon', testament: 'Old Testament', chaptersCount: 8 },
  { number: 23, id: 'isaiah', name: 'Isaiah', testament: 'Old Testament', chaptersCount: 66 },
  { number: 24, id: 'jeremiah', name: 'Jeremiah', testament: 'Old Testament', chaptersCount: 52 },
  { number: 25, id: 'lamentations', name: 'Lamentations', testament: 'Old Testament', chaptersCount: 5 },
  { number: 26, id: 'ezekiel', name: 'Ezekiel', testament: 'Old Testament', chaptersCount: 48 },
  { number: 27, id: 'daniel', name: 'Daniel', testament: 'Old Testament', chaptersCount: 12 },
  { number: 28, id: 'hosea', name: 'Hosea', testament: 'Old Testament', chaptersCount: 14 },
  { number: 29, id: 'joel', name: 'Joel', testament: 'Old Testament', chaptersCount: 3 },
  { number: 30, id: 'amos', name: 'Amos', testament: 'Old Testament', chaptersCount: 9 },
  { number: 31, id: 'obadiah', name: 'Obadiah', testament: 'Old Testament', chaptersCount: 1 },
  { number: 32, id: 'jonah', name: 'Jonah', testament: 'Old Testament', chaptersCount: 4 },
  { number: 33, id: 'micah', name: 'Micah', testament: 'Old Testament', chaptersCount: 7 },
  { number: 34, id: 'nahum', name: 'Nahum', testament: 'Old Testament', chaptersCount: 3 },
  { number: 35, id: 'habakkuk', name: 'Habakkuk', testament: 'Old Testament', chaptersCount: 3 },
  { number: 36, id: 'zephaniah', name: 'Zephaniah', testament: 'Old Testament', chaptersCount: 3 },
  { number: 37, id: 'haggai', name: 'Haggai', testament: 'Old Testament', chaptersCount: 2 },
  { number: 38, id: 'zechariah', name: 'Zechariah', testament: 'Old Testament', chaptersCount: 14 },
  { number: 39, id: 'malachi', name: 'Malachi', testament: 'Old Testament', chaptersCount: 4 },
  { number: 40, id: 'matthew', name: 'Matthew', testament: 'New Testament', chaptersCount: 28 },
  { number: 41, id: 'mark', name: 'Mark', testament: 'New Testament', chaptersCount: 16 },
  { number: 42, id: 'luke', name: 'Luke', testament: 'New Testament', chaptersCount: 24 },
  { number: 43, id: 'john', name: 'John', testament: 'New Testament', chaptersCount: 21 },
  { number: 44, id: 'acts', name: 'Acts', testament: 'New Testament', chaptersCount: 28 },
  { number: 45, id: 'romans', name: 'Romans', testament: 'New Testament', chaptersCount: 16 },
  { number: 46, id: '1corinthians', name: '1 Corinthians', testament: 'New Testament', chaptersCount: 16 },
  { number: 47, id: '2corinthians', name: '2 Corinthians', testament: 'New Testament', chaptersCount: 13 },
  { number: 48, id: 'galatians', name: 'Galatians', testament: 'New Testament', chaptersCount: 6 },
  { number: 49, id: 'ephesians', name: 'Ephesians', testament: 'New Testament', chaptersCount: 6 },
  { number: 50, id: 'philippians', name: 'Philippians', testament: 'New Testament', chaptersCount: 4 },
  { number: 51, id: 'colossians', name: 'Colossians', testament: 'New Testament', chaptersCount: 4 },
  { number: 52, id: '1thessalonians', name: '1 Thessalonians', testament: 'New Testament', chaptersCount: 5 },
  { number: 53, id: '2thessalonians', name: '2 Thessalonians', testament: 'New Testament', chaptersCount: 3 },
  { number: 54, id: '1timothy', name: '1 Timothy', testament: 'New Testament', chaptersCount: 6 },
  { number: 55, id: '2timothy', name: '2 Timothy', testament: 'New Testament', chaptersCount: 4 },
  { number: 56, id: 'titus', name: 'Titus', testament: 'New Testament', chaptersCount: 3 },
  { number: 57, id: 'philemon', name: 'Philemon', testament: 'New Testament', chaptersCount: 1 },
  { number: 58, id: 'hebrews', name: 'Hebrews', testament: 'New Testament', chaptersCount: 13 },
  { number: 59, id: 'james', name: 'James', testament: 'New Testament', chaptersCount: 5 },
  { number: 60, id: '1peter', name: '1 Peter', testament: 'New Testament', chaptersCount: 5 },
  { number: 61, id: '2peter', name: '2 Peter', testament: 'New Testament', chaptersCount: 3 },
  { number: 62, id: '1john', name: '1 John', testament: 'New Testament', chaptersCount: 5 },
  { number: 63, id: '2john', name: '2 John', testament: 'New Testament', chaptersCount: 1 },
  { number: 64, id: '3john', name: '3 John', testament: 'New Testament', chaptersCount: 1 },
  { number: 65, id: 'jude', name: 'Jude', testament: 'New Testament', chaptersCount: 1 },
  { number: 66, id: 'revelation', name: 'Revelation', testament: 'New Testament', chaptersCount: 22 },
];

export const BIBLE_STORIES: BibleStory[] = [
  {
    id: 'creation',
    title: 'Dawn of Creation',
    reference: 'Genesis 1',
    bookId: 'genesis',
    chapter: 1,
    testament: 'Old Testament',
    durationLabel: '0:24',
    summary: 'Golden light pierces primordial darkness as God speaks sky, ocean, and dry land into order.',
    imagePath: '/src/assets/images/story_creation_1796972824672.jpg',
    cropZoom: true,
    palette: ['#0E172A', '#1E3A5F', '#D4A359'],
    scenes: [
      {
        heading: 'Act I · Before the Dawn',
        caption: 'In the beginning, darkness rested over the face of the deep waters, and the Spirit hovered.',
        durationSec: 8,
        panFrom: { x: -18, y: 8, scale: 1.28 },
        panTo: { x: 0, y: 0, scale: 1.36 },
        moodColor: 'rgba(212, 163, 89, 0.16)',
      },
      {
        heading: 'Act II · Let There Be Light',
        caption: 'God spoke: Let there be light. Radiance broke across the waters, separating Day from Night.',
        durationSec: 8,
        panFrom: { x: 0, y: 0, scale: 1.36 },
        panTo: { x: 16, y: -10, scale: 1.44 },
        moodColor: 'rgba(251, 191, 36, 0.24)',
      },
      {
        heading: 'Act III · Sky and Gathering Seas',
        caption: 'The expanse rose above the waves and dry earth emerged—and God saw that it was good.',
        durationSec: 8,
        panFrom: { x: 16, y: -10, scale: 1.44 },
        panTo: { x: -8, y: 4, scale: 1.32 },
        moodColor: 'rgba(56, 189, 248, 0.15)',
      },
    ],
  },
  {
    id: 'david-goliath',
    title: 'The Valley of Elah',
    reference: '1 Samuel 17',
    bookId: '1samuel',
    chapter: 17,
    testament: 'Old Testament',
    durationLabel: '0:24',
    summary: 'Standing above the sunlit valley, a young shepherd steps forward armed only with five smooth stones and faith.',
    imagePath: '/src/assets/images/story_david_goliath_1796972824202.jpg',
    palette: ['#2B1E14', '#7C4A1E', '#E2A856'],
    scenes: [
      {
        heading: 'Act I · Five Smooth Stones',
        caption: 'David chose five smooth stones from the stream bed and carried his shepherd staff into the valley.',
        durationSec: 8,
        panFrom: { x: -20, y: 6, scale: 1.08 },
        panTo: { x: 10, y: -4, scale: 1.18 },
        moodColor: 'rgba(245, 158, 11, 0.16)',
      },
      {
        heading: 'Act II · Not by Sword or Spear',
        caption: 'You come against me with sword and spear, David called out, but I come in the name of the Lord.',
        durationSec: 8,
        panFrom: { x: 10, y: -4, scale: 1.18 },
        panTo: { x: -12, y: -8, scale: 1.24 },
        moodColor: 'rgba(217, 119, 6, 0.22)',
      },
      {
        heading: 'Act III · Victory in the Valley',
        caption: 'One stone flew true from the sling, and all Israel witnessed that the battle belongs to God.',
        durationSec: 8,
        panFrom: { x: -12, y: -8, scale: 1.24 },
        panTo: { x: 4, y: 4, scale: 1.12 },
        moodColor: 'rgba(251, 191, 36, 0.18)',
      },
    ],
  },
  {
    id: 'psalm-23',
    title: 'Beside Still Waters',
    reference: 'Psalm 23',
    bookId: 'psalms',
    chapter: 23,
    testament: 'Old Testament',
    durationLabel: '0:24',
    summary: 'A quiet visual meditation through green Judean pastures, still waters, and unfailing mercy.',
    imagePath: '/src/assets/images/story_psalms_shepherd_1796972824373.jpg',
    palette: ['#1B2D24', '#3F624C', '#D9C7A3'],
    scenes: [
      {
        heading: 'Act I · Green Pastures',
        caption: 'The Lord is my shepherd; I shall not want. He makes me lie down in green pastures.',
        durationSec: 8,
        panFrom: { x: -15, y: 5, scale: 1.06 },
        panTo: { x: 12, y: 0, scale: 1.16 },
        moodColor: 'rgba(52, 211, 153, 0.14)',
      },
      {
        heading: 'Act II · Quiet Waters',
        caption: 'He leads me beside still waters, restoring my soul along paths of righteousness.',
        durationSec: 8,
        panFrom: { x: 12, y: 0, scale: 1.16 },
        panTo: { x: -10, y: -6, scale: 1.22 },
        moodColor: 'rgba(125, 211, 252, 0.15)',
      },
      {
        heading: 'Act III · Goodness and Mercy',
        caption: 'Surely goodness and mercy shall follow me all the days of my life.',
        durationSec: 8,
        panFrom: { x: -10, y: -6, scale: 1.22 },
        panTo: { x: 0, y: 2, scale: 1.1 },
        moodColor: 'rgba(253, 224, 71, 0.14)',
      },
    ],
  },
  {
    id: 'nativity',
    title: 'Night in Bethlehem',
    reference: 'Luke 2',
    bookId: 'luke',
    chapter: 2,
    testament: 'New Testament',
    durationLabel: '0:24',
    summary: 'Under a luminous Bethlehem sky, warm lantern light greets shepherds bearing tidings of peace.',
    imagePath: '/src/assets/images/story_nativity_1796972823571.jpg',
    palette: ['#0F172A', '#1E293B', '#EAB308'],
    scenes: [
      {
        heading: 'Act I · Quiet Courtyard',
        caption: 'Shepherds kept watch over their flocks under the wide Bethlehem night sky.',
        durationSec: 8,
        panFrom: { x: -16, y: 4, scale: 1.08 },
        panTo: { x: 14, y: -6, scale: 1.18 },
        moodColor: 'rgba(59, 130, 246, 0.15)',
      },
      {
        heading: 'Act II · Tidings of Great Joy',
        caption: 'Do not be afraid: unto you is born this day in the city of David a Savior.',
        durationSec: 8,
        panFrom: { x: 14, y: -6, scale: 1.18 },
        panTo: { x: -6, y: 6, scale: 1.24 },
        moodColor: 'rgba(251, 191, 36, 0.22)',
      },
      {
        heading: 'Act III · Peace on Earth',
        caption: 'Glory to God in the highest, and on earth peace, goodwill toward all.',
        durationSec: 8,
        panFrom: { x: -6, y: 6, scale: 1.24 },
        panTo: { x: 0, y: 0, scale: 1.1 },
        moodColor: 'rgba(245, 158, 11, 0.18)',
      },
    ],
  },
  {
    id: 'calm-storm',
    title: 'Peace, Be Still',
    reference: 'Mark 4',
    bookId: 'mark',
    chapter: 4,
    testament: 'New Testament',
    durationLabel: '0:24',
    summary: 'Waves crash over a Galilean fishing boat until Jesus commands the wind and sea into stillness.',
    imagePath: '/src/assets/images/story_calm_storm_1796972823022.jpg',
    palette: ['#0C1926', '#164E63', '#F59E0B'],
    scenes: [
      {
        heading: 'Act I · Squall on Galilee',
        caption: 'A fierce windstorm swept across the Sea of Galilee and waves broke into the boat.',
        durationSec: 8,
        panFrom: { x: -18, y: 6, scale: 1.12 },
        panTo: { x: 16, y: -8, scale: 1.22 },
        moodColor: 'rgba(14, 116, 144, 0.24)',
      },
      {
        heading: 'Act II · Spoken to the Wind',
        caption: 'Jesus stood up in the boat, rebuked the wind, and spoke to the sea: Peace, be still.',
        durationSec: 8,
        panFrom: { x: 16, y: -8, scale: 1.22 },
        panTo: { x: -4, y: -2, scale: 1.28 },
        moodColor: 'rgba(251, 191, 36, 0.22)',
      },
      {
        heading: 'Act III · Great Calm',
        caption: 'At once the wind ceased, golden light pierced the clouds, and the lake became completely calm.',
        durationSec: 8,
        panFrom: { x: -4, y: -2, scale: 1.28 },
        panTo: { x: 0, y: 0, scale: 1.1 },
        moodColor: 'rgba(245, 158, 11, 0.14)',
      },
    ],
  },
  {
    id: 'resurrection',
    title: 'The Garden Morning',
    reference: 'John 20',
    bookId: 'john',
    chapter: 20,
    testament: 'New Testament',
    durationLabel: '0:24',
    summary: 'At sunrise outside Jerusalem, the stone is rolled away and sorrow transforms into recognition.',
    imagePath: '/src/assets/images/story_resurrection_1796972825025.jpg',
    palette: ['#1F241D', '#57534E', '#FBBF24'],
    scenes: [
      {
        heading: 'Act I · Early First Day',
        caption: 'Before sunrise, Mary came to the garden tomb and saw the heavy stone already rolled aside.',
        durationSec: 8,
        panFrom: { x: -14, y: 4, scale: 1.08 },
        panTo: { x: 12, y: -4, scale: 1.18 },
        moodColor: 'rgba(251, 191, 36, 0.16)',
      },
      {
        heading: 'Act II · Called by Name',
        caption: 'Jesus stood near the olive trees and spoke a single word: Mary. Her grief turned to wonder.',
        durationSec: 8,
        panFrom: { x: 12, y: -4, scale: 1.18 },
        panTo: { x: -8, y: -6, scale: 1.24 },
        moodColor: 'rgba(253, 224, 71, 0.24)',
      },
      {
        heading: 'Act III · Peace Be With You',
        caption: 'Morning light filled the garden as he greeted his disciples: Peace be unto you.',
        durationSec: 8,
        panFrom: { x: -8, y: -6, scale: 1.24 },
        panTo: { x: 0, y: 0, scale: 1.1 },
        moodColor: 'rgba(245, 158, 11, 0.18)',
      },
    ],
  },
  {
    id: 'red-sea',
    title: 'Path Through the Sea',
    reference: 'Exodus 14',
    bookId: 'exodus',
    chapter: 14,
    testament: 'Old Testament',
    durationLabel: '0:24',
    summary: 'An east wind divides the deep waters overnight, carving dry ground for a weary people.',
    imagePath: null,
    palette: ['#0B253A', '#134E6F', '#D9A05B'],
    scenes: [
      {
        heading: 'Act I · Stand Still',
        caption: 'Do not be afraid. Stand firm and witness the deliverance the Lord will bring today.',
        durationSec: 8,
        panFrom: { x: -10, y: 0, scale: 1.0 },
        panTo: { x: 10, y: 0, scale: 1.08 },
        moodColor: 'rgba(56, 189, 248, 0.18)',
      },
      {
        heading: 'Act II · Divided Waters',
        caption: 'Moses stretched his hand over the sea, and a strong east wind drove the waters apart.',
        durationSec: 8,
        panFrom: { x: 10, y: 0, scale: 1.08 },
        panTo: { x: 0, y: -8, scale: 1.14 },
        moodColor: 'rgba(217, 160, 91, 0.2)',
      },
      {
        heading: 'Act III · Dry Ground',
        caption: 'They walked safely through the midst of the sea with walls of water on right and left.',
        durationSec: 8,
        panFrom: { x: 0, y: -8, scale: 1.14 },
        panTo: { x: 0, y: 0, scale: 1.02 },
        moodColor: 'rgba(251, 191, 36, 0.16)',
      },
    ],
  },
  {
    id: 'good-samaritan',
    title: 'Mercy on the Jericho Road',
    reference: 'Luke 10',
    bookId: 'luke',
    chapter: 10,
    testament: 'New Testament',
    durationLabel: '0:24',
    summary: 'A traveler pauses on the steep desert road to bind wounds with oil, wine, and unexpected kindness.',
    imagePath: null,
    palette: ['#3A2416', '#7A4B2A', '#E7C18A'],
    scenes: [
      {
        heading: 'Act I · The Road to Jericho',
        caption: 'A wounded traveler lay along the rocky descent between Jerusalem and Jericho.',
        durationSec: 8,
        panFrom: { x: -10, y: 4, scale: 1.0 },
        panTo: { x: 8, y: -4, scale: 1.08 },
        moodColor: 'rgba(217, 119, 6, 0.18)',
      },
      {
        heading: 'Act II · Compassion Moves Near',
        caption: 'A Samaritan saw him, felt deep compassion, and bound his wounds with oil and wine.',
        durationSec: 8,
        panFrom: { x: 8, y: -4, scale: 1.08 },
        panTo: { x: -6, y: 0, scale: 1.14 },
        moodColor: 'rgba(245, 158, 11, 0.22)',
      },
      {
        heading: 'Act III · Go and Do Likewise',
        caption: 'Who proved to be a neighbor? The one who showed mercy. Go and do likewise.',
        durationSec: 8,
        panFrom: { x: -6, y: 0, scale: 1.14 },
        panTo: { x: 0, y: 0, scale: 1.02 },
        moodColor: 'rgba(253, 224, 71, 0.16)',
      },
    ],
  },
];

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'peace-refuge',
    title: 'Psalms & Pathways of Peace',
    subtitle: 'Quiet anxiety with songs of refuge and Jesus calming the storm.',
    days: 4,
    steps: [
      { day: 1, title: 'The Shepherd’s Care', reference: 'Psalm 23', bookId: 'psalms', chapter: 23 },
      { day: 2, title: 'Shelter of the Most High', reference: 'Psalm 91', bookId: 'psalms', chapter: 91 },
      { day: 3, title: 'Renewed Strength', reference: 'Isaiah 40', bookId: 'isaiah', chapter: 40 },
      { day: 4, title: 'Peace, Be Still', reference: 'Mark 4', bookId: 'mark', chapter: 4 },
    ],
  },
  {
    id: 'gospel-story',
    title: 'From Bethlehem to the Garden',
    subtitle: 'Trace the arc of compassion, grace, and resurrection morning.',
    days: 4,
    steps: [
      { day: 1, title: 'The Word Made Flesh', reference: 'John 1', bookId: 'john', chapter: 1 },
      { day: 2, title: 'Night in Bethlehem', reference: 'Luke 2', bookId: 'luke', chapter: 2 },
      { day: 3, title: 'The Sermon on the Mount', reference: 'Matthew 5', bookId: 'matthew', chapter: 5 },
      { day: 4, title: 'The Empty Tomb', reference: 'John 20', bookId: 'john', chapter: 20 },
    ],
  },
  {
    id: 'foundations',
    title: 'Foundations of Faith & Love',
    subtitle: 'Classic chapters on creation, trust, love, and unbreakable hope.',
    days: 4,
    steps: [
      { day: 1, title: 'In the Beginning', reference: 'Genesis 1', bookId: 'genesis', chapter: 1 },
      { day: 2, title: 'Trust With All Your Heart', reference: 'Proverbs 3', bookId: 'proverbs', chapter: 3 },
      { day: 3, title: 'The Way of Love', reference: '1 Corinthians 13', bookId: '1corinthians', chapter: 13 },
      { day: 4, title: 'More Than Conquerors', reference: 'Romans 8', bookId: 'romans', chapter: 8 },
    ],
  },
];
