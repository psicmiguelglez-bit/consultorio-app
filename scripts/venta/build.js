// Expande la plantilla del canvas a HTML estático (sin runtime)
const fs = require('fs');
let src = fs.readFileSync('Main.dc.html', 'utf8');
const script = src.match(/class Component extends DCLogic \{([\s\S]*)\}\s*<\/script>/)[1];
const body = script.match(/renderVals\(\) \{([\s\S]*)\n  \}\s*$/)[1];
const vals = new Function(body)();
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let html = src.match(/<x-dc>([\s\S]*)<\/x-dc>/)[1];
const helmet = html.match(/<helmet>([\s\S]*?)<\/helmet>/)[1];
html = html.replace(/<helmet>[\s\S]*?<\/helmet>/, '');
html = html.replace(/<sc-for list="\{\{(\w+)\}\}" as="(\w+)"[^>]*>([\s\S]*?)<\/sc-for>/g, (_, lista, v, tpl) =>
  vals[lista].map((it) => tpl.replace(new RegExp('\\{\\{' + v + '\\.(\\w+)\\}\\}', 'g'), (_, k) => esc(it[k]))).join(''));
if (/\{\{/.test(html)) throw new Error('quedó un hueco: ' + html.match(/\{\{[^}]*\}\}/)[0]);
// Portada: el fondo claro que puso Miguel, con texto oscuro para que se lea
html = html.replace('<section id="inicio" style="color: #ffffff; background-color: #dbe3ec">', '<section id="inicio" class="heroe" style="color: #1d2733; background-color: #dbe3ec">');
html = html.replace(/\/_blob\/596890e250aeb390f1f0b28c41912269/g, '/logo.png');
html = html.replace('href="https://app.centropsicologicoaquiyahora.org"', 'href="/entrar"');
html = html.replace(/href="#entrar" style="padding: 10px 16px/, 'href="/entrar" style="padding: 10px 16px');
const doc = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Brújula Clínica · Su consultorio en línea con la Ruta clínica 6-18</title>
<meta name="description" content="Agenda, expediente NOM-004, documentos, cobros y la Ruta clínica de evaluación del neurodesarrollo 6-18 en un solo lugar. $300 MXN al mes por psicólogo, 7 días gratis.">
<meta property="og:title" content="Brújula Clínica · Su consultorio en línea">
<meta property="og:description" content="Agenda, expediente NOM-004, documentos, cobros y la Ruta clínica 6-18. Pruébela 7 días gratis.">
<link rel="icon" href="/brujula.svg">
${helmet}
<style>
html{scroll-behavior:smooth}
.heroe h1{color:#1d2733}
.heroe p{color:#3c4855!important}
.heroe div[style*="text-transform: uppercase"]{color:#2f4256!important}
.heroe a[href="#precio"]{border-color:#2f4256!important;color:#2f4256!important}
@media (max-width:640px){h1{font-size:36px!important} h2{font-size:28px!important}}
</style>
</head>
<body>
${html}
</body>
</html>
`;
fs.writeFileSync('brujula.html', doc);
console.log('ok', doc.length);
