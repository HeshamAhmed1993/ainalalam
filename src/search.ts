// Arabic-friendly search: normalizes diacritics, hamza/alef forms,
// teh marbuta, alef maksura and Arabic-Indic digits so a query typed
// loosely still matches the story text.
export function normalizeArabic(text: string): string {
  return text
    .replace(/[ً-ٰٟ]/g, '') // tashkeel / diacritics
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
    // Drop the definite article so «الشهب» matches «شهب» and vice versa.
    .split(' ')
    .map((w) => (w.length > 3 && w.startsWith('ال') ? w.slice(2) : w))
    .join(' ');
}

export type SearchableStory = {
  title: string;
  category: string;
  body: string[];
};

// Every word in the query must appear somewhere in title/category/body.
export function searchStories<T extends SearchableStory>(stories: T[], query: string): T[] {
  const words = normalizeArabic(query).split(' ').filter(Boolean);
  if (!words.length) return stories;
  return stories.filter((story) => {
    const haystack = normalizeArabic([story.title, story.category, ...story.body].join(' '));
    return words.every((word) => haystack.includes(word));
  });
}
