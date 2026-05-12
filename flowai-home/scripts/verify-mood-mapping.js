/**
 * Script para verificar el mapeo de moods a contenido del catálogo
 */

const catalogData = require('../../catalogo_flowIA.json');

const MOOD_TO_EMOTION_MAP = {
  // Emociones directas
  'alta_intensidad': ['alta_intensidad'],
  'relajado': ['relajado'],
  'nostalgico': ['nostalgico'],
  'divertido': ['divertido'],
  'tenso': ['tenso'],
  'romantico': ['romantico'],
  'inspirador': ['inspirador'],
  'oscuro': ['oscuro'],
  'informativo': ['informativo'],
  'familiar': ['familiar'],
  
  // Géneros
  'action': ['alta_intensidad', 'tenso'],
  'comedy': ['divertido', 'relajado'],
  'drama': ['tenso', 'inspirador'],
  'horror': ['oscuro', 'tenso'],
  'scifi': ['alta_intensidad', 'tenso'],
  'crime': ['tenso', 'oscuro'],
  'sports': ['alta_intensidad', 'tenso'],
  
  // Actividades
  'true-story': ['informativo', 'inspirador', 'tenso'],
  'music': ['inspirador', 'divertido'],
  'binge': ['tenso', 'divertido', 'inspirador'],
  'quick': ['divertido', 'relajado'],
};

function verifyMoodMapping(moodId) {
  console.log(`\n🔍 Verificando mood: ${moodId}`);
  console.log('━'.repeat(60));
  
  const emotions = MOOD_TO_EMOTION_MAP[moodId];
  if (!emotions) {
    console.log(`❌ Mood "${moodId}" no encontrado en el mapeo`);
    return;
  }
  
  console.log(`📋 Emociones mapeadas: ${emotions.join(', ')}`);
  
  // Filtrar contenido por emociones
  const matchingContent = catalogData.catalogo.filter(item => 
    emotions.includes(item.emocion)
  );
  
  console.log(`\n📊 Total de items encontrados: ${matchingContent.length}`);
  
  // Agrupar por tipo
  const byType = {
    pelicula: matchingContent.filter(i => i.tipo === 'pelicula'),
    episodio: matchingContent.filter(i => i.tipo === 'episodio'),
    vivo: matchingContent.filter(i => i.tipo === 'vivo'),
  };
  
  console.log(`   - Películas: ${byType.pelicula.length}`);
  console.log(`   - Episodios: ${byType.episodio.length}`);
  console.log(`   - En vivo: ${byType.vivo.length}`);
  
  // Mostrar canales en vivo
  if (byType.vivo.length > 0) {
    console.log(`\n📺 Canales en vivo para este mood:`);
    byType.vivo.slice(0, 10).forEach(item => {
      console.log(`   - ${item.canal || item.estudio}: ${item.titulo}`);
      console.log(`     Emoción: ${item.emocion} | Popularidad: ${item.popularidad}`);
    });
  } else {
    console.log(`\n⚠️  No hay canales en vivo para este mood`);
  }
  
  // Mostrar top películas
  if (byType.pelicula.length > 0) {
    console.log(`\n🎬 Top 5 películas:`);
    byType.pelicula
      .sort((a, b) => b.popularidad - a.popularidad)
      .slice(0, 5)
      .forEach(item => {
        console.log(`   - ${item.titulo} (${item.popularidad}%)`);
      });
  }
  
  // Mostrar top series
  if (byType.episodio.length > 0) {
    console.log(`\n📺 Top 5 series:`);
    const seriesMap = new Map();
    byType.episodio.forEach(ep => {
      const seriesName = ep.serie || ep.titulo;
      if (!seriesMap.has(seriesName)) {
        seriesMap.set(seriesName, ep);
      }
    });
    Array.from(seriesMap.values())
      .sort((a, b) => b.popularidad - a.popularidad)
      .slice(0, 5)
      .forEach(item => {
        console.log(`   - ${item.serie || item.titulo} (${item.popularidad}%)`);
      });
  }
}

// Verificar moods específicos
console.log('🎭 VERIFICACIÓN DE MAPEO DE MOODS');
console.log('═'.repeat(60));

// Moods de terror
verifyMoodMapping('horror');
verifyMoodMapping('oscuro');

// Moods de acción
verifyMoodMapping('action');
verifyMoodMapping('alta_intensidad');

// Moods de comedia
verifyMoodMapping('comedy');
verifyMoodMapping('divertido');

console.log('\n✅ Verificación completada');
