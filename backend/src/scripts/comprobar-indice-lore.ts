import 'dotenv/config';
import { prisma } from '../lib/prisma.js';
import { configRag, indiceDeLoreNoCasa, type ConfigIndice } from '../lib/ragConfig.js';

/// QA-523: sale con 0 si el índice del lore casa con la configuración del juego y con 3 si hay que reindexar
/// (`iniciar-tarkor.sh` lo usa para reindexar solo cuando hace falta). Un mundo sin crear cuenta como «no casa».
async function main() {
  const world = await prisma.world.findUnique({ where: { slug: 'helek-sirik' } });
  const dif = indiceDeLoreNoCasa((world?.loreIndice as Partial<ConfigIndice> | null) ?? null, configRag());
  if (dif.length) {
    console.log(`El índice del lore no casa con la configuración del juego: ${dif.join('; ')}`);
    process.exitCode = 3;
  }
}

main()
  .catch((err) => {
    console.error('No se pudo comprobar el índice del lore:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
