import {readFileSync} from 'node:fs';
const p=JSON.parse(readFileSync(new URL('./mirror/paths.json',import.meta.url)));
export default {strokes:p.map((d,i)=>`<path data-row="${i<4?0:1}" pathLength="1" d="${d}"/>`).join('')};
