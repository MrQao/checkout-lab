import {teachingContext} from './dist/teaching.mjs';
const args=process.argv.slice(2),options={};
for(let i=0;i<args.length;i+=2){if(!['--query','--stage','--field','--mode'].includes(args[i])||args[i+1]===undefined)throw new Error('用法：node teach.mjs --query "问题" [--stage observe] [--field unknown] [--mode teach]');options[args[i].slice(2)]=args[i+1];}
if(!options.query)throw new Error('请提供 --query');
console.log(teachingContext(options).text);
