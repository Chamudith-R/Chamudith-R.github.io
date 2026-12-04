import { cpSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const source=fileURLToPath(new URL('../node_modules/three/examples/jsm/libs/draco/gltf/',import.meta.url));
const dest=fileURLToPath(new URL('../public/draco/',import.meta.url));
mkdirSync(dest,{recursive:true});
cpSync(source,dest,{recursive:true});
console.log('Local Draco decoder prepared.');
