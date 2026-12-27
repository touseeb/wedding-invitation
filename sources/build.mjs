// node build.mjs name : src/name.html + art/name.mjs -> cards/name.html
import {readFileSync,writeFileSync} from 'node:fs';
const n=process.argv[2];const art=(await import(`./art-${n}.mjs`)).default;
let h=readFileSync(new URL(`./src/${n}.html`,import.meta.url),'utf8');
h=h.replace(/<!--@(\w+)-->|\/\*@(\w+)\*\//g,(m,a,b)=>{const v=art[a||b];if(v===undefined)throw Error('no art '+m);return v});
writeFileSync(`/home/touseeb/Desktop/wedding invitation/${n=='index'?'':'cards/'}${n}.html`,h);console.log(n,h.length);
