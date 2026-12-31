// Optional art build, using @napi-rs/canvas as in bake-crimson-icons.js.
// The exact same renderer remains available if this file cannot be decoded.
import {createRequire} from 'node:module';
import {writeFile} from 'node:fs/promises';
import {paintAetherStrip} from '../src/render/cores/aether/aetherArt.js';

const {createCanvas}=createRequire(import.meta.url)('@napi-rs/canvas');
const frames=32;
const sheet=createCanvas(128*frames,128);
paintAetherStrip(sheet.getContext('2d'),frames);
await writeFile(new URL('../assets/cores/aether-strip.png',import.meta.url),await sheet.encode('png'));
