import {readdirSync,readFileSync,statSync} from 'node:fs';
import {extname,join} from 'node:path';
const roots=['src','api'],extensions=new Set(['.js','.jsx','.ts','.tsx']),errors=[];
function scan(dir){for(const name of readdirSync(dir)){const path=join(dir,name);if(statSync(path).isDirectory()){scan(path);continue;}if(!extensions.has(extname(path)))continue;readFileSync(path,'utf8').split(/\r?\n/).forEach((s,i)=>{if(/\bdebugger\s*;?/.test(s))errors.push(`${path}:${i+1}: remove debugger statement`);if(/\bconsole\.log\s*\(/.test(s))errors.push(`${path}:${i+1}: remove console.log statement`);});}}
for(const root of roots){try{scan(root);}catch(e){if(e.code!=='ENOENT')throw e;}}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log('Source hygiene checks passed.');
