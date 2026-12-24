import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.',import.meta.url)));
const ler = ficheiro => readFileSync('src/' + ficheiro, 'utf8');
const css = (ler('estilo.css')+'\n'+ler('opcoes.css')).replace(/url\(((?:imagens|tipos)\/[\w.-]+)\)/g, (_, ficheiro) => {
  const mime = ficheiro.endsWith('.webp') ? 'image/webp' : 'font/woff2';
  return 'url(data:' + mime + ';base64,' + readFileSync('src/' + ficheiro).toString('base64') + ')';
});
const licencas = readdirSync('src/tipos').filter(nome => nome.endsWith('.txt'))
  .map(nome => ler('tipos/' + nome)).concat(ler('vendor/three-LICENSE.txt')).join('\n');
const pagina = ler('pagina.html')
  .replace('<link rel="stylesheet" href="opcoes.css">','')
  .replace('<link rel="stylesheet" href="estilo.css">', () => '<style>\n'+css+'\n</style>\n<!--\n'+licencas+'\n-->')
  .replace(/<script src="([\w./-]+\.js)"><\/script>/g, (_,nome) => '<script>\n'+ler(nome)+'\n</script>');
writeFileSync('index.html',pagina);
