'use strict';

const palco = document.querySelector('main');
const inicio = document.querySelector('.inicio');
const postal = document.querySelector('#revelacao');
const abrir = document.querySelector('#abrir');
const repetir = document.querySelector('#repetir');
const movimentoReduzido = matchMedia('(prefers-reduced-motion: reduce)');
const tela = document.querySelector('canvas');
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

abrir.addEventListener('click', () => {
  if (palco.classList.contains('aberto')) return;
  const rapido = movimentoReduzido.matches;
  palco.classList.add('aberto');
  inicio.inert = true;
  if (!rapido) setTimeout(celebrar,610);
  setTimeout(() => {
    postal.hidden = false;
    window.scrollTo(0,0);
    document.querySelector('#destino').focus({preventScroll:true});
  },rapido ? 0 : 1050);
  setTimeout(() => {
    if (palco.classList.contains('aberto')) inicio.hidden = true;
  },rapido ? 0 : 1720);
});

repetir.addEventListener('click', () => {
  limpar();
  postal.hidden = true;
  palco.classList.remove('aberto');
  inicio.hidden = false;
  inicio.inert = false;
  window.scrollTo(0,0);
  abrir.focus({preventScroll:true});
});
