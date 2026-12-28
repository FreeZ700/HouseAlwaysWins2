// Run "node build.js" to rebuild ../index.html from the files in this folder.
process.chdir(__dirname);const fs=require('fs'),cp=require('child_process');
const r=f=>fs.readFileSync(f,'utf8').replace(/<\/script/g,'<\\/script');
const js=['design.js','stage.js','sfx.js','music.js','art.js','book.js','scenes.js','screens.js','main.js'];for(const f of js)cp.execFileSync('node',['--check',f],{stdio:'inherit'});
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
${fs.readFileSync('style.css','utf8')}</style>
</head>
<body>
${fs.readFileSync('body.html','utf8')}<script>${r('../three.min.js')}</script>
<script>
${['design.js','art.js','stage.js','sfx.js','music.js','book.js','scenes.js','screens.js','main.js'].map(r).join('\n')}
</script>
</body>
</html>
`;fs.writeFileSync('../index.html',out);console.log('built',out.length)
