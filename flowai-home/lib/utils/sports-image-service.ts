/**
 * Sports and Live TV image service
 * Provides images for live sports events and TV channels
 */

// Cache for sports images
const sportsImageCache = new Map<string, string>();

// Pool of 20 diverse sports images for variety
const SPORTS_IMAGE_POOL = [
  'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop', // Soccer stadium
  'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop', // Soccer action
  'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop', // Soccer ball
  'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop', // Tennis
  'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop', // Basketball
  'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop', // Formula 1
  'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop', // Boxing
  'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=500&h=750&fit=crop', // Golf
  'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=500&h=750&fit=crop', // Volleyball
  'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=500&h=750&fit=crop', // Baseball
  'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&h=750&fit=crop', // American Football
  'https://images.unsplash.com/photo-1515703407324-5f753afd8be8?w=500&h=750&fit=crop', // Hockey
  'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&h=750&fit=crop', // Cycling
  'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=500&h=750&fit=crop', // Athletics
  'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&h=750&fit=crop', // Sports generic
  'https://images.unsplash.com/photo-1517649763962-0c623066013b?w=500&h=750&fit=crop', // Basketball court
  'https://images.unsplash.com/photo-1551958219-acbc608c6377?w=500&h=750&fit=crop', // Soccer player
  'https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?w=500&h=750&fit=crop', // Tennis court
  'https://images.unsplash.com/photo-1519861531473-9200262188bf?w=500&h=750&fit=crop', // Stadium crowd
  'https://images.unsplash.com/photo-1560272564-c83b66b1ad12?w=500&h=750&fit=crop', // Sports field
];

/**
 * Get a consistent image from the pool based on content ID
 */
function getImageFromPool(contentId: string): string {
  // Create a simple hash from the content ID to get consistent image selection
  let hash = 0;
  for (let i = 0; i < contentId.length; i++) {
    hash = ((hash << 5) - hash) + contentId.charCodeAt(i);
    hash = hash & hash; // Convert to 32-bit integer
  }
  const index = Math.abs(hash) % SPORTS_IMAGE_POOL.length;
  return SPORTS_IMAGE_POOL[index];
}

/**
 * Get team logo from a free sports API or use placeholder
 */
export function getSportsEventImage(title: string, channel: string, contentId?: string): string {
  // Check cache first
  const cacheKey = `${title}:${channel}`;
  if (sportsImageCache.has(cacheKey)) {
    return sportsImageCache.get(cacheKey)!;
  }

  // Extract team names or event type from title
  const lowerTitle = title.toLowerCase();
  
  // Map of sports keywords to themed placeholder images
  const sportsThemes: Record<string, string> = {
    // Fútbol y equipos específicos
    'futbol': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'soccer': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'boca': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'river': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'racing': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'independiente': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'san lorenzo': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'huracan': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'champions': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'premier': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'liga': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'barcelona': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'real madrid': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'manchester': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'liverpool': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'chelsea': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'arsenal': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'juventus': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'milan': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'inter': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'bayern': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    'psg': 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=500&h=750&fit=crop',
    
    // Selecciones nacionales
    'argentina': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'brasil': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'uruguay': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'chile': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'colombia': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'mexico': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'españa': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'francia': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'alemania': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'italia': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'inglaterra': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'portugal': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'eliminatorias': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'mundial': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'copa america': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    'eurocopa': 'https://images.unsplash.com/photo-1579952363873-27f3bade9f55?w=500&h=750&fit=crop',
    
    // Tenis
    'tenis': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    'tennis': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    'wimbledon': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    'roland garros': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    'us open': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    'australian open': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    'atp': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    'wta': 'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=500&h=750&fit=crop',
    
    // Básquet
    'basquet': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'basketball': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'nba': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'lakers': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'warriors': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'celtics': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'bulls': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'heat': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'playoffs': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    'finals': 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500&h=750&fit=crop',
    
    // Fórmula 1 y automovilismo
    'formula': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'f1': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'gran premio': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'gp': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'monaco': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'monza': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'silverstone': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'spa': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'ferrari': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'mercedes': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    'red bull': 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=500&h=750&fit=crop',
    
    // Rugby
    'rugby': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'pumas': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'all blacks': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'springboks': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    'six nations': 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=500&h=750&fit=crop',
    
    // Boxeo y MMA
    'boxeo': 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop',
    'boxing': 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop',
    'ufc': 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop',
    'mma': 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop',
    'pelea': 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop',
    'fight': 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop',
    'combate': 'https://images.unsplash.com/photo-1549719386-74dfcbf7dbed?w=500&h=750&fit=crop',
    
    // Golf
    'golf': 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=500&h=750&fit=crop',
    'masters': 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=500&h=750&fit=crop',
    'pga': 'https://images.unsplash.com/photo-1535131749006-b7f58c99034b?w=500&h=750&fit=crop',
    
    // Vóley
    'voley': 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=500&h=750&fit=crop',
    'volleyball': 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=500&h=750&fit=crop',
    'voleibol': 'https://images.unsplash.com/photo-1612872087720-bb876e2e67d1?w=500&h=750&fit=crop',
    
    // Béisbol
    'beisbol': 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=500&h=750&fit=crop',
    'baseball': 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=500&h=750&fit=crop',
    'mlb': 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=500&h=750&fit=crop',
    'yankees': 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=500&h=750&fit=crop',
    'red sox': 'https://images.unsplash.com/photo-1566577739112-5180d4bf9390?w=500&h=750&fit=crop',
    
    // NFL y fútbol americano
    'nfl': 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&h=750&fit=crop',
    'super bowl': 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&h=750&fit=crop',
    'patriots': 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&h=750&fit=crop',
    'cowboys': 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&h=750&fit=crop',
    'packers': 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?w=500&h=750&fit=crop',
    
    // Hockey
    'hockey': 'https://images.unsplash.com/photo-1515703407324-5f753afd8be8?w=500&h=750&fit=crop',
    'nhl': 'https://images.unsplash.com/photo-1515703407324-5f753afd8be8?w=500&h=750&fit=crop',
    'stanley cup': 'https://images.unsplash.com/photo-1515703407324-5f753afd8be8?w=500&h=750&fit=crop',
    
    // Ciclismo
    'ciclismo': 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&h=750&fit=crop',
    'tour de france': 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&h=750&fit=crop',
    'giro': 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&h=750&fit=crop',
    'vuelta': 'https://images.unsplash.com/photo-1541625602330-2277a4c46182?w=500&h=750&fit=crop',
    
    // Atletismo
    'atletismo': 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=500&h=750&fit=crop',
    'olimpiadas': 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=500&h=750&fit=crop',
    'olympics': 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=500&h=750&fit=crop',
    'juegos olimpicos': 'https://images.unsplash.com/photo-1552674605-db6ffd4facb5?w=500&h=750&fit=crop',
  };

  // Find matching theme
  for (const [keyword, imageUrl] of Object.entries(sportsThemes)) {
    if (lowerTitle.includes(keyword)) {
      sportsImageCache.set(cacheKey, imageUrl);
      return imageUrl;
    }
  }

  // If no specific match and we have a contentId, use pool rotation
  if (contentId) {
    const poolImage = getImageFromPool(contentId);
    sportsImageCache.set(cacheKey, poolImage);
    return poolImage;
  }

  // Fallback: use pool with title as seed
  const fallbackImage = getImageFromPool(title + channel);
  sportsImageCache.set(cacheKey, fallbackImage);
  return fallbackImage;
}

/**
 * Get channel logo URL
 */
export function getChannelLogo(channelName: string): string {
  const channelLogos: Record<string, string> = {
    'espn': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/ESPN_wordmark.svg/200px-ESPN_wordmark.svg.png',
    'espn 2': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/ESPN_wordmark.svg/200px-ESPN_wordmark.svg.png',
    'espn premium': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2f/ESPN_wordmark.svg/200px-ESPN_wordmark.svg.png',
    'fox sports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e3/Fox_Sports_logo.svg/200px-Fox_Sports_logo.svg.png',
    'tyc sports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/TyC_Sports_logo.svg/200px-TyC_Sports_logo.svg.png',
    'directv sports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/24/DirecTV_Sports_Latin_America_-_2018_logo_v2.svg/200px-DirecTV_Sports_Latin_America_-_2018_logo_v2.svg.png',
    'tnt sports': 'https://upload.wikimedia.org/wikipedia/commons/thumb/0/08/TNT_Sports_2021_logo.svg/200px-TNT_Sports_2021_logo.svg.png',
  };

  const lowerChannel = channelName.toLowerCase();
  return channelLogos[lowerChannel] || '';
}

/**
 * Clear the sports image cache
 */
export function clearSportsImageCache(): void {
  sportsImageCache.clear();
}
