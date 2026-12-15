import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import type { Plugin } from 'vite';

const TEMPLATE_PATH = resolve(__dirname, 'sw.template.js');

function listFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? listFiles(full) : [full];
  });
}

/**
 * Emits /sw.js at build time with a precache list of every file in the build:
 * all Vite output (JS/CSS chunks, bundled fonts) plus everything in public/.
 * The cache name carries a hash of that list, so each deploy gets a fresh
 * cache and the old one is deleted on activate.
 */
export function serviceWorkerPlugin(): Plugin {
  let publicDir = '';

  return {
    name: 'detective-files-service-worker',
    apply: 'build',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    generateBundle(_options, bundle) {
      const bundled = Object.keys(bundle).filter((f) => !f.endsWith('.map'));
      const fromPublic = publicDir
        ? listFiles(publicDir).map((f) => relative(publicDir, f).split('\\').join('/'))
        : [];

      const urls = ['/', ...[...bundled, ...fromPublic].map((f) => `/${f}`)]
        .filter((u) => u !== '/sw.js' && !/^\/dossiers\/.*\.pdf$/i.test(u))
        .filter((u, i, all) => all.indexOf(u) === i)
        .sort();

      const version = createHash('sha256').update(urls.join('\n')).digest('hex').slice(0, 10);
      const source = readFileSync(TEMPLATE_PATH, 'utf-8')
        .replace('__CACHE_NAME__', `detective-files-${version}`)
        .replace('__PRECACHE_URLS__', JSON.stringify(urls, null, 2));

      this.emitFile({ type: 'asset', fileName: 'sw.js', source });
    },
  };
}
