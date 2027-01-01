// Run "node build.js" to rebuild ../index.html from the files in this folder.
process.chdir(__dirname);const fs=require('fs'),cp=require('child_process');
const r=f=>fs.readFileSync(f,'utf8').replace(/<\/script/g,'<\\/script');
const js=['design.js','kit.js','art.js','art2.js','stage.js','sfx.js','music.js','kraken.js','book.js','scenes.js','guides.js','vistas.js','screens.js','main.js'],css=['style.css','theme.css','book.css','kraken.css','shape.css','deep.css','tide.css','unlock.css','deck.css'];for(const f of js)cp.execFileSync('node',['--check',f],{stdio:'inherit'});
const out=`<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>House Always Wins II</title>
<link rel="icon" href="icon.ico">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Limelight&family=Cormorant+SC:wght@600;700&family=Cormorant:ital,wght@0,700;1,600&display=swap">
<style>
${css.map(f=>fs.readFileSync(f,'utf8')).join('\n')}</style>
</head>
<body>
${fs.readFileSync('body.html','utf8')}<script>${r('../three.min.js')}</script>
<script>
${js.map(r).join('\n')}
</script>
</body>
</html>
`;fs.writeFileSync(process.argv[2]||'../index.html',out);console.log('built',out.length)
