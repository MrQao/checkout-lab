import {readFile,readdir,mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const root=new URL('../',import.meta.url),dist=new URL('dist/',root);
const assets={};
for(const name of await readdir(dist)){
 const ext=name.split('.').at(-1),type={html:'text/html; charset=utf-8',css:'text/css; charset=utf-8',mjs:'text/javascript; charset=utf-8'}[ext];
 if(type)assets['/'+name]={type,content:await readFile(new URL(name,dist),'utf8')};
}
const core=await readFile(new URL('dist/chat-core.mjs',root),'utf8');
const validator=core.slice(core.indexOf('export const CHAT_MODELS')).replaceAll('export ','');
const proxy=(await readFile(new URL('worker/chat-proxy.mjs',root),'utf8')).replace(/^import[^\n]+\n/,'').replaceAll('export ','');
const entry=(await readFile(new URL('worker/index.mjs',root),'utf8')).replace(/^import[^\n]+\n/,'');
await mkdir(new URL('server/',dist),{recursive:true});
await writeFile(new URL('server/index.js',dist),`const ASSETS=${JSON.stringify(assets)};\n${validator}\n${proxy}\n${entry}`);
console.log('Worker built with '+Object.keys(assets).length+' embedded assets at '+fileURLToPath(new URL('server/index.js',dist)));
