'use strict';

const palco = document.querySelector('main');
const inicio = document.querySelector('.inicio');
const postal = document.querySelector('#revelacao');
const abrir = document.querySelector('#abrir');
const repetir = document.querySelector('#repetir');
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
const tela = document.querySelector('#confetes');
const ctx = tela.getContext('2d');
const estrelas = document.querySelector('.estrelas');
let fotograma;

for (const [x,y,tamanho] of [
  [-9,18,8],[-19,38,4],[-14,59,9],[-6,82,5],[15,-4,4],
  [99,10,5],[107,27,9],[116,53,4],[104,71,7],[99,92,3],
]) {
  const estrela = document.createElement('i');
  estrela.style.cssText = 'left:'+x+'%;top:'+y+'%;--s:'+tamanho+'%;animation-delay:-'+Math.random()*5+'s';
  estrelas.append(estrela);
}

function limpar() {
  cancelAnimationFrame(fotograma);
  ctx.clearRect(0,0,tela.width,tela.height);
}

function celebrar() {
  if (movimentoReduzido.matches) return;
  const largura = palco.clientWidth;
  const altura = palco.clientHeight;
  const resolucao = Math.min(window.devicePixelRatio || 1, 2);
  tela.width = largura * resolucao;
  tela.height = altura * resolucao;
  ctx.scale(resolucao,resolucao);
  const cores = ['#fae597','#f4ac36','#fff6cd','#b1344b','#ffce63'];
  const inicioVoo = performance.now();
  const particulas = Array.from({length:largura < 620 ? 86 : 155},(_,i) => ({
    vx:(Math.random()-.5)*Math.min(largura*1.35,1450),
    vy:altura*(.45+Math.random()*.95),
    demora:Math.random()*.19,
    rotacao:Math.random()*10-5,
    tamanho:2+Math.random()*5,
    cor:cores[i%cores.length],
    estrela:i%3===0,
    duracao:1.55+Math.random()*1.8
  }));
  function desenhar(agora) {
    ctx.clearRect(0,0,largura,altura);
    const tempo = (agora-inicioVoo)/1000;
    for (const p of particulas) {
      const t = tempo-p.demora;
      if (t <= 0 || t >= p.duracao) continue;
      const impulso = (1-Math.exp(-1.6*t))/1.6;
      const x = largura/2 + p.vx*impulso + Math.sin(t*5+p.rotacao)*t*10;
      const y = altura*.54 - p.vy*impulso + altura*.27*t*t/(1+t*.48);
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(p.rotacao*t);
      ctx.globalAlpha = Math.min(1,(p.duracao-t)*1.8,1.05-.23*t);
      ctx.fillStyle = p.cor;
      const r = p.tamanho;
      if (p.estrela) {
        ctx.beginPath();
        for (let i=0;i<8;i++) {
          const raio = i%2 ? r*.38 : r*1.55;
          ctx.lineTo(Math.cos(i*Math.PI/4)*raio,Math.sin(i*Math.PI/4)*raio);
        }
        ctx.fill();
      } else {
        ctx.fillRect(-r/2,-r,r*Math.sin(t*9+p.rotacao),r*1.8);
      }
      ctx.restore();
    }
    if (tempo < 3.6 && !movimentoReduzido.matches) fotograma = requestAnimationFrame(desenhar);
    else limpar();
  }
  fotograma = requestAnimationFrame(desenhar);
}

const el = selector => document.querySelector(selector);
const menu = el('#menu'), voltar = el('#voltar'), rio = el('#rio'), noite = el('#noite');
const botoes = [...document.querySelectorAll('[data-ir]')];
const astros = [...document.querySelectorAll('.constelacao button')];
const guia = el('#guia'), frase = el('#frase'), pausa = el('#pausa'), avancar = el('#avancar');
const enderecos = {presente:'#presente',rio:'#barco',noite:'#estrelas'};
let opcao = 'menu', viagem, tempos = [], quadro, tempo = 0, parado = false, fala = -1;
function depois(fn,ms) { tempos.push(setTimeout(fn, movimentoReduzido.matches ? 0 : ms)); }
function parar() {
  tempos.forEach(clearTimeout);
  tempos = [];
  cancelAnimationFrame(quadro);
  limpar();
}
function focar(no) { no.focus({preventScroll:true}); }
function mostrar(cena) {
  parar();
  for (const painel of [menu,inicio,rio,noite,postal]) painel.hidden = true;
  inicio.inert = false;
  palco.classList.remove('aberto');
  palco.dataset.cena = cena;
  voltar.hidden = cena === 'menu';
  window.scrollTo(0,0);
  if (cena === 'menu') {
    menu.hidden = false;
    focar(botoes.find(b => b.dataset.ir === opcao));
    opcao = cena;
    return;
  }
  opcao = cena;
  if (cena === 'presente') {
    inicio.hidden = false;
    focar(abrir);
  } else if (cena === 'rio') {
    rio.hidden = false;
    navegar();
    focar(frase);
  } else {
    noite.hidden = false;
    el('.pedido').hidden = el('.constelacao').hidden = false;
    el('.desejo').hidden = true;
    el('#traco').style.strokeDashoffset = 3;
    guia.textContent = 'Toquem nas três estrelas para as acender.';
    astros.forEach(b => b.disabled = false);
    focar(el('#pedido'));
  }
}
function lerCarta() {
  rio.hidden = noite.hidden = voltar.hidden = true;
  if (opcao !== 'presente') limpar();
  cancelAnimationFrame(quadro);
  palco.classList.add('aberto');
  postal.hidden = false;
  window.scrollTo(0,0);
  focar(el('#destino'));
}
function seguirEndereco() {
  const cena = Object.keys(enderecos).find(k => enderecos[k] === location.hash) || 'menu';
  if (cena !== opcao) mostrar(cena);
}
function voltarAoMenu() {
  if (history.state?.origem === 'menu') history.back();
  else {
    history.replaceState(null,'',location.href.split('#')[0]);
    mostrar('menu');
  }
}
botoes.forEach(b => b.onclick = () => {
  history.pushState({origem:'menu'},'',enderecos[b.dataset.ir]);
  mostrar(b.dataset.ir);
});
window.addEventListener('popstate',seguirEndereco);
window.addEventListener('hashchange',seguirEndereco);
voltar.onclick = el('#sair').onclick = voltarAoMenu;
repetir.onclick = () => mostrar(opcao);
document.querySelectorAll('.carta').forEach(b => b.onclick = lerCarta);
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && opcao !== 'menu') voltarAoMenu();
});
abrir.addEventListener('click', () => {
  if (palco.classList.contains('aberto')) return;
  palco.classList.add('aberto');
  inicio.inert = true;
  depois(celebrar,610);
  depois(lerCarta,1050);
  depois(() => inicio.hidden = true,1720);
});

for (let i=0; i<85; i++) {
  const ponto = document.createElement('i');
  ponto.style.cssText = 'left:'+Math.random()*100+'%;top:'+Math.random()*98+'%;--d:'+(1+Math.random()*2.2)+'px;animation-delay:-'+Math.random()*7+'s';
  el('.poeira').append(ponto);
}
astros.forEach(b => b.onclick = () => {
  b.disabled = true;
  const n = astros.filter(a => a.disabled).length;
  el('#traco').style.strokeDashoffset = 3-n;
  guia.textContent = ['Uma estrela por cada abraço. Faltam duas!', 'Outra pelas vossas histórias. Só falta uma!', 'E a última por todo o vosso amor.'][n-1];
  if (n < 3) focar(astros.find(a => !a.disabled));
  else depois(() => {
    el('.pedido').hidden = el('.constelacao').hidden = true;
    el('.desejo').hidden = false;
    focar(el('.desejo h2'));
    celebrar();
  },1700);
});

function contar() {
  const etapa = tempo < 3.8 ? 0 : tempo < 7.6 ? 1 : tempo < 11 ? 2 : 3;
  if (fala === etapa) return;
  fala = etapa;
  frase.innerHTML = [
    'Avós, venham connosco…',
    'Hoje o rio leva-vos a um lugar especial.',
    'O nosso presente para vocês é…',
    'Um fim de semana <em>no Douro</em>'
  ][etapa];
  if (!movimentoReduzido.matches) frase.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:850});
  const final = etapa === 3;
  rio.classList.toggle('final',final);
  el('#rio .regime').hidden = el('#rio .carta').hidden = !final;
  avancar.hidden = final;
  if (final) focar(frase);
}
let ultimo;
function animar(agora) {
  if (!parado) tempo += Math.min(.25,(agora-ultimo)/1000);
  ultimo = agora;
  contar();
  viagem?.desenhar(tempo);
  if (!parado && (viagem || fala !== 3)) quadro = requestAnimationFrame(animar);
}
function navegar() {
  if (viagem === undefined) {
    try { viagem = criarDouro(el('#viagem')); }
    catch (erro) { console.warn('Modo ilustrado',erro); viagem = null; }
  }
  rio.classList.toggle('sem-3d',!viagem);
  parado = movimentoReduzido.matches;
  tempo = parado ? 11 : 0;
  fala = -1;
  pausa.hidden = !viagem;
  pausa.textContent = parado ? 'Continuar' : 'Pausar';
  ultimo = performance.now();
  animar(ultimo);
}
pausa.onclick = () => {
  parado = !parado;
  pausa.textContent = parado ? 'Continuar' : 'Pausar';
  cancelAnimationFrame(quadro);
  if (!parado) { ultimo = performance.now(); animar(ultimo); }
};
avancar.onclick = () => {
  tempo = 11;
  contar();
  viagem?.desenhar(tempo);
};
window.addEventListener('resize', () => {
  if (!rio.hidden && parado) viagem?.desenhar(tempo);
});
seguirEndereco();
