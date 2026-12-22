const fs=require('fs'),r=f=>fs.readFileSync('src/'+f,'utf8').replace(/\r/g,'');
const js=['data.js','engine.js','audio.js','ui.js','apps.js','jobs.js','twitch.js'].map(r).join('\n').replace(/if\(typeof module.*\n/,'');
fs.writeFileSync('index.html',`<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#09090f">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="description" content="Симулятор карьеры музыкального артиста">
<title>Music Artist Simulator</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='8' fill='%238b5cf6'/%3E%3Cpath d='M12 23V10l11-2v12' stroke='white' stroke-width='2.500' fill='none'/%3E%3Ccircle cx='10' cy='23' r='3' fill='white'/%3E%3Ccircle cx='21' cy='20' r='3' fill='white'/%3E%3C/svg%3E">
<style>
${r('style.css')}</style>
</head>
<body>
<div id="app"></div>
<div id="modal"></div>
<div id="toasts" aria-live="polite"></div>
<canvas id="fx" aria-hidden="true"></canvas>
<script>
'use strict';
${js}
</script>
</body>
</html>
`);
new Function(js);console.log('ok',fs.statSync('index.html').size);
