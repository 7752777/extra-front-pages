import {readFileSync,readdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {join} from 'node:path';

function sourceFiles(dir){return readdirSync(dir,{withFileTypes:true}).flatMap(entry=>entry.isDirectory()?sourceFiles(join(dir,entry.name)):/\.(js|jsx|css)$/.test(entry.name)?[join(dir,entry.name)]:[]);}
const copy=[...sourceFiles('src'),'index.html'].map(file=>readFileSync(file,'utf8')).join('');
const characters=[...new Set([...copy].filter(char=>/\p{Script=Han}/u.test(char)))];
const manifest=JSON.parse(readFileSync('public/font-manifest.json','utf8'));
for(const[file,info]of Object.entries(manifest)){
  const hash=createHash('sha256').update(readFileSync(join('public',file))).digest('hex');
  if(hash!==info.sha256)throw new Error(`${file}: font and glyph manifest do not match`);
  const codepoints=new Set(info.codepoints),missing=characters.filter(char=>!codepoints.has(char.codePointAt(0)));
  if(missing.length)throw new Error(`${file}: missing ${missing.join('')}; run npm run fonts:subset`);
}
console.log(`Font coverage verified: ${characters.length} unique Chinese characters, both font weights.`);
