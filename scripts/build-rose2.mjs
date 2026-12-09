// npm packages: esbuild 0.25.12, @elevenlabs/client 1.38.0.
// Optional argv[2] points at an existing node_modules directory.
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
const modules = resolve(process.argv[2] || 'node_modules');
const require = createRequire(resolve(modules, '../package.json'));
const { build } = require('esbuild');
await build({
  entryPoints: ['rose-2/voice-client.source.js'], outfile: 'rose-2/voice-client.js',
  bundle: true, format: 'esm', minify: true, legalComments: 'eof', nodePaths: [modules],
  plugins: [{ name: 'rose-start-muted', setup(builder) {
    builder.onLoad({ filter: /platform\/web\/VoiceSessionSetup\.js$/ }, async ({ path }) => {
      let contents = await readFile(path, 'utf8');
      const needle = '[input, output] = await Promise.all([inputPromise, outputPromise]);';
      if (!contents.includes(needle)) throw new Error('Review the microphone adapter for this SDK version.');
      // Mute before attaching microphone input to the socket, including the first frame.
      contents = contents.replace(needle, needle + '\n        if (options.roseStartMuted) await input.setMuted(true);');
      return { contents, loader: 'js' };
    });
  } }],
});
