// Refresh just the bundled analysis and examples in the standalone HTML.
import {readFileSync,writeFileSync} from 'node:fs';
const file=name=>new URL(name,import.meta.url);
const read=name=>readFileSync(file(name),'utf8');
const html=read('index.html');
const meta=JSON.parse(html.match(/<!-- bundle (.+) -->/)[1]);
const core=read('analyze.mjs').replace('export function analyze','function');
const samples=Object.fromEntries(meta.cases.map(k=>[k,JSON.parse(read('examples/'+k+'.json'))]));
const text=JSON.stringify({[meta.name]:samples}).replaceAll('<','\\u003c');
if(/<\/script/i.test(core))throw Error('Unexpected HTML in analysis source.');
const js='const analyze={'+JSON.stringify(meta.name)+':'+core+'}, samples='+text+';';
writeFileSync(file('index.html'),html.replace(/\/\* START BUNDLE \*\/[\s\S]*?\/\* END BUNDLE \*\//,()=> '/* START BUNDLE */'+js+'/* END BUNDLE */'));
