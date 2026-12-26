// Optional single-file export for reading groups. The separate source files
// are all that a static host needs. This export also works offline.
const fs = require('node:fs');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,name),'utf8');
const result=read('damme.html')
  .replace('href="./"','href="https://eldrgeek.github.io/niccolo-world/"')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
  .replace('src="assets/damme.png"',()=>'src="data:image/png;base64,'+fs.readFileSync(path.join(__dirname,'assets/damme.png')).toString('base64')+'"')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>'<script>\n'+read(name)+'\n</script>');
fs.writeFileSync(process.argv[2] || 'The-World-of-Niccolo.html',result);
