import {readdirSync,readFileSync,mkdirSync,writeFileSync} from 'node:fs'
import {build} from 'esbuild'
import {createHash} from 'node:crypto'
const str=p=>readFileSync(p,'utf8'),data=p=>readFileSync(p).toString('base64')
const assets={}
for(const file of readdirSync('art').sort()){
  const [name,ext]=file.split('.')
  if(ext==='webp') assets[name]='data:image/webp;base64,'+data('art/'+file)
}
const {outputFiles:[js]}=await build({entryPoints:['source/main.js'],bundle:true,write:false,minify:true,format:'iife',legalComments:'inline'})
let css=str('source/page.css').replace(/FONT\((\w+)\)/g,(_,font)=>'url(data:font/ttf;base64,'+data('art/'+font+'.ttf')+')')
let licenses=['node_modules/three/LICENSE','art/Manrope-OFL.txt'].map(str).join('\n').replaceAll('--','—')
let doc=str('source/page.html').replace('@CSS@',()=>css).replace('@ART@',()=>JSON.stringify(assets)).replace('@JS@',()=>js.text.replaceAll('</script','<\\/script')).replace('@LICENSE@',()=>licenses)
mkdirSync('site',{recursive:true})
writeFileSync('site/index.html',doc)
console.log('Japan',Buffer.byteLength(doc),'bytes',createHash('sha256').update(doc).digest('hex'))
