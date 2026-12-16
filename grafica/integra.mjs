import {readFileSync,existsSync,realpathSync,copyFileSync,mkdirSync,lstatSync,readdirSync,mkdtempSync,renameSync,constants} from 'node:fs';
import {dirname,join,relative,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const kit=dirname(fileURLToPath(import.meta.url));
const [target,option]=process.argv.slice(2);
if(!target||target.startsWith('-')||(option && option!=='--apply'))throw Error('Uso: node integra.mjs <cartella-web> [--apply]');
const root=realpathSync(target);
const sum=f=>createHash('sha256').update(readFileSync(f)).digest('hex');
const game=join(kit,'game'),orig=join(kit,'orig');
if(!relative(kit,root).startsWith('..'))throw Error('Seleziona la cartella web esterna al kit');
const regular=(f,dir=false)=>{
 const s=lstatSync(f,{throwIfNoEntry:false});
 if(s&&!(dir?s.isDirectory():s.isFile()))throw Error('Tipo inatteso o link simbolico: '+f);
 return !!s;
};
for(const name of ['index.html','game.js']){
 const f=join(root,name);
 if(!regular(f)||![sum(join(orig,name)),sum(join(game,name))].includes(sum(f)))throw Error('Base differente: '+name+'. Integra sul sorgente attuale e verifica le differenze.');
}
const files=['prova.html','crediti.html'];
for(const dir of ['assets','licenze']){
 regular(join(root,dir),true);
 for(const name of readdirSync(join(game,dir))) files.push(join(dir,name));
}
files.push('game.js');
const jobs=[];
for(const name of files){
 const dst=join(root,name),src=join(game,name);
 if(regular(dst)){
  if(sum(dst)===sum(src))continue;
  if(name!=='game.js')throw Error('File locale diverso: '+name);
 }
 jobs.push(name);
}
console.log(root,jobs);
if(!jobs.length){console.log('Versione già installata');process.exit(0)}
if(!option){console.log('Controlli superati. Nessun file scritto.');process.exit(0)}
const backup=mkdtempSync(join(kit,'backup-'));
console.log('Backup esterno alla cartella di destinazione',backup);
copyFileSync(join(root,'game.js'),join(backup,'game.js'),constants.COPYFILE_EXCL);
for(const name of jobs){
 const dst=join(root,name),src=join(game,name);
 mkdirSync(dirname(dst),{recursive:true});
 if(name==='game.js'){
  const tmp=join(root,'.palio-'+process.pid+'.tmp');
  copyFileSync(src,tmp,constants.COPYFILE_EXCL);
  if(sum(dst)!==sum(join(orig,name)))throw Error('Il progetto è cambiato durante la copia');
  renameSync(tmp,dst);
 }else copyFileSync(src,dst,constants.COPYFILE_EXCL);
 if(sum(src)!==sum(dst))throw Error('Verifica fallita: '+name);
}
console.log('Installazione verificata. index.html lasciato intatto.');
