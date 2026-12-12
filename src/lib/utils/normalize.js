/**
 * Normalizes extracted text before database matching
 * @param {string} text - Raw text from AI
 * @returns {string} - Normalized text
 */
export function normalizeText(text) {
  if (!text) return '';
  
  // 1. Lowercase and trim
  let normalized = text.toLowerCase().trim();
  
  // 2. Remove extra spaces and common punctuation (keeps letters and numbers)
  normalized = normalized.replace(/[^\w\s]/gi, '').replace(/\s+/g, ' ');
  
  // 3. Regional / Shorthand Dictionary Mapping
  const dictionary = {
    'haldi': 'turmeric',
    'jeera': 'cumin',
    'dhaniya': 'coriander',
    'pesarapappu': 'moong dal',
    'minapappu': 'urad dal',
    'senagapappu': 'chana dal',
    'atta': 'flour',
    'doodh': 'milk',
    'paalu': 'milk',
    'paal': 'milk',
    'namak': 'salt',
    'uppu': 'salt',
    'pindi': 'flour',
    'maavu': 'flour',
    'chawal': 'rice',
    'biyyam': 'rice',
    'arisi': 'rice',
  };

  // 4. Replace dictionary matches word by word
  const words = normalized.split(' ');
  const mappedWords = words.map(word => dictionary[word] || word);
  
  return mappedWords.join(' ');
}