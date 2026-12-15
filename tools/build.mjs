import { copyFile, readFile, mkdir, rm, writeFile } from 'node:fs/promises';
const dirs=['zone-appointment','bearing-difference','session-slicer'];
await rm('dist',{recursive:true,force:true});
await mkdir('dist');
for(const file of ['index.html','observatory.css','lapis-orrery-ui.js','LICENSE','llm.txt','llms.txt','ACCESSIBILITY.md','README.md','SECURITY.md','NOTICE','CHANGELOG.md','CONTRIBUTING.md','RELEASE.md','SUPPORT.md','CODE_OF_CONDUCT.md'])await copyFile(file,'dist/'+file);
await mkdir('dist/docs/visuals',{recursive:true});
for(const file of ['ARCHITECTURE.md','INTERACTION.md','VERIFICATION.md','INSTALL.md','OBSERVATORY-NOTES.md','visuals/shutter-study.png'])await copyFile('docs/'+file,'dist/docs/'+file);
await mkdir('dist/examples/observatory-card',{recursive:true});
for(const f of ['index.html','card.css','card.js'])await copyFile('examples/observatory-card/'+f,'dist/examples/observatory-card/'+f);
await writeFile('dist/.nojekyll','');
const sha=process.env.GITHUB_SHA??null;
if(sha!==null && !/^[0-9a-f]{40}$/.test(sha))throw new Error('Invalid GITHUB_SHA');
const {version}=JSON.parse(await readFile('package.json','utf8'));
await writeFile('dist/version.json',JSON.stringify({version,sha})+'\n');
for(const slug of dirs){
  await mkdir('dist/'+slug);
  for(const file of ['index.html','README.md',slug+'.js'])await copyFile(slug+'/'+file,'dist/'+slug+'/'+file);
}
