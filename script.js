const $ = s => document.querySelector(s);
const env = $('#envelope'), quiz = $('#quiz'), reply = $('#reply');

/* ================= Music ================= */
// If you add your own "song.mp3" next to index.html it is used (most reliable on iPhone).
// Otherwise the song plays from YouTube.
const mp3 = $('#mp3');
let hasMp3 = false, yt = null, ytReady = false, wantPlay = false, looping = true;
mp3.addEventListener('loadedmetadata', () => { hasMp3 = true; });

window.onYouTubeIframeAPIReady = () => {
  yt = new YT.Player('yt', {
    videoId: 'hzmpqFQZqE4',
    playerVars: { playsinline: 1, rel: 0 },
    events: {
      onReady: () => { ytReady = true; if (wantPlay) yt.playVideo(); },
      onStateChange: e => {
        if (hasMp3) return;
        if (e.data === 0 && looping) yt.playVideo();
        showPlaying(e.data === 1);
      }
    }
  });
};
// the player needs to exist (even off screen) before the tap that starts it
$('#player').hidden = false;
$('#player').style.transform = 'translateY(200%)';
const api = document.createElement('script');
api.src = 'https://www.youtube.com/iframe_api';
document.head.appendChild(api);

const isPlaying = () => hasMp3 ? !mp3.paused : ytReady && yt.getPlayerState() === 1;
function playSong() {
  wantPlay = true;
  if (hasMp3) { $('#player').hidden = true; mp3.play().then(() => showPlaying(true)).catch(() => {}); return; }
  $('#player').style.transform = '';
  if (ytReady) yt.playVideo();
}
function pauseSong() {
  wantPlay = false;
  if (hasMp3) { mp3.pause(); showPlaying(false); } else if (ytReady) yt.pauseVideo();
}
function showPlaying(on) {
  $('#disc').classList.toggle('spin', on);
  $('#play').innerHTML = on ? '&#10074;&#10074;' : '&#9654;&#65038;';
  $('#play').setAttribute('aria-label', on ? 'Pause' : 'Play');
}
const now = () => hasMp3 ? mp3.currentTime : ytReady ? yt.getCurrentTime() || 0 : 0;
const total = () => hasMp3 ? mp3.duration || 0 : ytReady ? yt.getDuration() || 0 : 0;
const goTo = t => { if (hasMp3) mp3.currentTime = t; else if (ytReady) yt.seekTo(t, true); };
const clock = t => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
setInterval(() => {
  const t = now(), d = total();
  $('#t1').textContent = clock(t);
  $('#t2').textContent = clock(d);
  if (d && document.activeElement !== $('#seek')) $('#seek').value = t / d * 1000;
}, 500);
$('#play').onclick = () => isPlaying() ? pauseSong() : playSong();
$('#back').onclick = () => goTo(Math.max(0, now() - 10));
$('#fwd').onclick = () => goTo(now() + 10);
$('#seek').onchange = e => { goTo(e.target.value / 1000 * total()); e.target.blur(); };
$('#loop').onclick = e => {
  looping = !looping; mp3.loop = looping;
  e.currentTarget.setAttribute('aria-pressed', looping);
};
$('#hearts').onclick = () => burst(innerWidth / 2, innerHeight / 2, 60);

/* ================= Envelope ================= */
const noLines = [
  "Sleep?! The envelope is offended. Try again.",
  "Your pillow did not write you this letter.",
  "Wrong answer, sleepyhead. One more try."
];
let tries = 0;
env.addEventListener('click', () => {
  if (env.classList.contains('locked')) { quiz.hidden = false; return; }
  if (env.classList.contains('open')) return;
  env.classList.add('open');
  burst(innerWidth / 2, innerHeight / 2, 60);
  setTimeout(() => $('#gate').classList.add('leave'), 1900);
  setTimeout(showStory, 2700);
});
quiz.addEventListener('click', e => {
  if (e.target === quiz) { quiz.hidden = true; return; }
  const a = e.target.dataset.a;
  if (a === 'sleep') {
    reply.textContent = noLines[tries++ % noLines.length];
    const card = quiz.querySelector('.quiz-card');
    card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
  } else if (a === 'me' && env.classList.contains('locked')) {
    playSong(); // must run directly inside the tap, or phones block it
    reply.textContent = 'I knew it. Unlocking...';
    env.classList.remove('locked');
    setTimeout(() => {
      quiz.hidden = true;
      env.setAttribute('aria-label', 'Open the envelope');
      $('#hint').textContent = 'Unlocked. Tap the envelope to open it.';
    }, 900);
  }
});
addEventListener('keydown', e => { if (e.key === 'Escape') quiz.hidden = true; });

function showStory() {
  $('#gate').hidden = true;
  $('#story').hidden = false;
  scrollTo(0, 0);
  drawBouquet();
  drawGarden();
  wishes();
  const io = new IntersectionObserver(l => l.forEach(x => x.isIntersecting && x.target.classList.add('seen')), { threshold: .5 });
  document.querySelectorAll('.letter p').forEach(p => io.observe(p));
  // tuck the mini player away on the letter and last page so it never covers anything
  const covered = new Set();
  const tuck = new IntersectionObserver(l => {
    l.forEach(x => x.isIntersecting ? covered.add(x.target) : covered.delete(x.target));
    $('#player').classList.toggle('away', covered.size > 0);
  }, { threshold: .2 });
  tuck.observe($('.letter-sec'));
  tuck.observe($('.end-sec'));
}

/* ================= Flowers, all drawn with SVG ================= */
let seed = 11;
const rnd = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * seed / 2147483647; };
const at = (x, y, inner, delay) =>
  `<g transform="translate(${x} ${y})"><g class="pop" style="animation-delay:${delay}s">${inner}</g></g>`;
const rg = (id, a, b, c) =>
  `<radialGradient id="${id}" gradientUnits="objectBoundingBox" cx=".5" cy=".95" r="1"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
const defs = p => `<defs>
  ${rg(p+'dahlia','#1f0209','#6e0c24','#b52a45')}${rg(p+'crimson','#3c0310','#9d1530','#e0546a')}
  ${rg(p+'rose','#6d1d35','#b4556a','#efb6bb')}${rg(p+'ivory','#b98d70','#ecd9bd','#fff8ea')}
  <linearGradient id="${p}leaf" x1="0" x2="1"><stop offset="0" stop-color="#16281c"/><stop offset="1" stop-color="#4f6b45"/></linearGradient>
</defs>`;

function dahlia(r, fill) {
  let s = `<circle r="${r*.75}" fill="url(#${fill})"/>`;
  [[1, 18, 0], [.84, 16, 11], [.67, 13, 4], [.5, 11, 19], [.34, 8, 7], [.2, 6, 30]].forEach(([k, n, off]) => {
    const l = r * k, w = l * Math.PI / n * 1.15;
    for (let i = 0; i < n; i++)
      s += `<g transform="rotate(${off + i*360/n + rnd(-5,5)})"><path d="M0 0C${-w} ${-l*.35} ${-w*.8} ${-l*.8} 0 ${-l*rnd(.93,1.07)}C${w*.8} ${-l*.8} ${w} ${-l*.35} 0 0Z" fill="url(#${fill})" stroke="#00000033" stroke-width=".7"/><path d="M0 ${-l*.25}V${-l*.78}" stroke="#ffffff22" stroke-width="1"/></g>`;
  });
  return s + `<circle r="${r*.07}" fill="#2a0309"/>`;
}
function rose(r, fill) {
  let s = '';
  for (let ring = 0; ring < 6; ring++) {
    const k = r * (1 - ring * .15), n = ring < 4 ? 5 : 3, off = ring * 41 + rnd(0, 25);
    for (let i = 0; i < n; i++)
      s += `<g transform="rotate(${off + i*360/n})"><path d="M${-k*.72} ${-k*.3}C${-k*.85} ${-k*1.12} ${k*.85} ${-k*1.12} ${k*.72} ${-k*.3}Q${k*.4} ${k*.22} 0 ${k*.24}Q${-k*.4} ${k*.22} ${-k*.72} ${-k*.3}Z" fill="url(#${fill})" stroke="#2a030944" stroke-width=".8"/><path d="M${-k*.55} ${-k*.72}Q0 ${-k*1.04} ${k*.55} ${-k*.72}" fill="none" stroke="#fff6" stroke-width="1.1"/></g>`;
  }
  return s + `<path d="M${-r*.08} 0c0 ${-r*.17} ${r*.22} ${-r*.14} ${r*.17} 0s${-r*.3} ${r*.17} ${-r*.3} ${-r*.05}s${r*.27} ${-r*.3} ${r*.42} ${-r*.03}" fill="none" stroke="#3a0612aa" stroke-width="2"/>`;
}
function anemone(r, p) {
  let s = '';
  for (let i = 0; i < 9; i++)
    s += `<g transform="rotate(${i*40 + rnd(-8,8)})"><path d="M0 0C${-r*.7} ${-r*.3} ${-r*.55} ${-r*1.05} 0 ${-r}C${r*.55} ${-r*1.05} ${r*.7} ${-r*.3} 0 0Z" fill="url(#${p}ivory)" stroke="#8a5a4033"/></g>`;
  for (let i = 0; i < 26; i++) {
    const a = i / 26 * 6.28, d = r * rnd(.24, .38);
    s += `<path d="M0 0L${Math.cos(a)*d} ${Math.sin(a)*d}" stroke="#2b1218"/><circle cx="${Math.cos(a)*d}" cy="${Math.sin(a)*d}" r="2.2" fill="#2b1218"/>`;
  }
  return s + `<circle r="${r*.17}" fill="#1c0a10"/>`;
}
const leaf = (len, angle, p) =>
  `<g transform="rotate(${angle})"><path d="M0 0C${len*.3} ${-len*.42} ${len*.75} ${-len*.3} ${len} 0C${len*.75} ${len*.3} ${len*.3} ${len*.42} 0 0Z" fill="url(#${p}leaf)"/><path d="M0 0Q${len*.5} -3 ${len*.9} 0M${len*.3} -1l${len*.2} ${-len*.17}M${len*.5} -1l${len*.2} ${len*.17}" fill="none" stroke="#a9bd8c55"/></g>`;
function eucalyptus(len, angle) {
  let s = `<path d="M0 0Q${len*.5} -20 ${len} 0" fill="none" stroke="#6f8672" stroke-width="2.5"/>`;
  for (let i = 1; i <= 7; i++) {
    const x = len * i / 7, y = -40 * (i/7) * (1 - i/7), q = 15 - i;
    s += `<circle cx="${x}" cy="${y - q*.8}" r="${q}" fill="#829b88"/><circle cx="${x+6}" cy="${y + q*.8}" r="${q*.85}" fill="#647d6c"/>`;
  }
  return `<g transform="rotate(${angle})">${s}</g>`;
}
function spray(color, size) {
  let s = '';
  for (let i = 0; i < 13; i++) {
    const x = rnd(-42, 42), y = rnd(-45, 30);
    s += `<path d="M0 40Q0 0 ${x} ${y}" fill="none" stroke="#7d9270" stroke-width="1"/><circle cx="${x}" cy="${y}" r="${rnd(size*.6,size)}" fill="${color}"/><circle cx="${x-1}" cy="${y-1}" r="1.2" fill="#fff8"/>`;
  }
  return s;
}

function drawBouquet() {
  seed = 11;
  let o = defs('b');
  // layers of wrapping paper
  o += at(350, 470, `<path d="M-300 -180L-190 -205L-150 -330L-55 -300L10 -380L85 -300L190 -325L215 -215L310 -185L60 230H-60Z" fill="#b9986c"/><path d="M-270 -150L-160 -250L-60 -235L0 -330L80 -245L180 -260L280 -150L55 220H-55Z" fill="#5b0f1f"/>`, 0);
  for (let i = 0; i < 17; i++)
    o += `<path class="stem" pathLength="1" style="animation-delay:${i*.05}s" d="M350 690Q${350 + (i-8)*7} 520 ${350 + (i-8)*29} ${260 + Math.abs(i-8)*9}" fill="none" stroke="#3f5a36" stroke-width="6"/>`;
  for (let i = 0; i < 16; i++) {
    const deg = 165 + i * 14, a = deg * Math.PI / 180;
    o += at(350 + Math.cos(a)*175, 320 + Math.sin(a)*150, i % 2 ? eucalyptus(rnd(110,140), deg) : leaf(rnd(100,135), deg, 'b'), .3 + i*.05);
  }
  for (let i = 0; i < 18; i++) {
    const a = rnd(0, 6.28);
    o += at(350 + Math.cos(a)*rnd(60,190), 320 + Math.sin(a)*rnd(50,160), leaf(rnd(65,95), a*180/Math.PI, 'b'), rnd(.5,1.2));
  }
  [[140,210],[350,85],[555,215],[95,370],[610,370],[245,130]].forEach(([x,y]) => o += at(x, y, spray('#f8ecd8', 5.5), rnd(1,1.8)));
  const F = [
    ['d',250,185,68,'bdahlia'],['r',370,160,56,'brose'],['d',470,225,70,'bcrimson'],
    ['a',160,275,54],['r',570,320,48,'bcrimson'],['d',135,385,62,'bdahlia'],
    ['r',305,270,70,'bcrimson'],['a',405,285,60],['d',515,385,68,'bdahlia'],
    ['r',220,355,66,'brose'],['d',350,385,86,'bcrimson'],['r',455,450,60,'brose'],
    ['d',240,460,66,'bdahlia'],['a',160,475,40],['r',350,490,56,'bdahlia'],['a',545,470,38]
  ];
  F.forEach(([t,x,y,r,f], i) => {
    const art = t === 'd' ? dahlia(r, f) : t === 'r' ? rose(r, f) : anemone(r, 'b');
    o += at(x, y, art, .7 + i*.13);
  });
  [[190,200],[440,135],[105,320],[595,265],[300,450],[420,370],[300,190]].forEach(([x,y], i) =>
    o += at(x, y, i % 2 ? spray('#c4213f', 7) : spray('#f8ecd8', 4.5), 1.8 + i*.1));
  // front paper with a lace edge
  let lace = '';
  for (let i = 0; i <= 14; i++) {
    const t = i/14, x = -260 + 520*t, y = -90 + Math.sin(t*Math.PI)*95;
    lace += `<circle cx="${x}" cy="${y}" r="21" fill="#f6ecd9"/><circle cx="${x}" cy="${y-9}" r="4" fill="#5b0f1f"/><circle cx="${x-9}" cy="${y-2}" r="2" fill="#5b0f1f"/><circle cx="${x+9}" cy="${y-2}" r="2" fill="#5b0f1f"/>`;
  }
  o += at(350, 590, `${lace}<path d="M-260 -90Q0 100 260 -90L58 190H-58Z" fill="#d9bf92"/>
    <path d="M-270 -130Q-100 10 50 15L58 190H-30Z" fill="#c4a374"/>
    <path d="M270 -130Q100 30 -70 40L-58 190H40Z" fill="#cfb184"/>
    <path d="M270 -130Q100 30 -70 40" fill="none" stroke="#f6ecd9" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
    <path d="M-58 180L-95 250Q0 230 95 250L58 180Z" fill="#b99562"/>`, .4);
  o += at(350, 730, `<path d="M0 0C-60 -75 -150 -45 -112 4S-40 28 0 0C60 -75 150 -45 112 4S40 28 0 0Z" fill="#70132a" stroke="#3d0712" stroke-width="2"/>
    <path d="M-8 6C-40 40 -20 75 -75 125L-45 118L-35 140C0 90 -20 50 10 8ZM8 6C40 40 20 75 75 125L45 118L35 140C0 90 20 50 -10 8Z" fill="#8a1a33"/>
    <ellipse rx="20" ry="16" fill="#9c2440"/>`, 2.6);
  o += at(470, 705, `<path d="M-110 30Q-60 10 -20 5" fill="none" stroke="#f6ecd9" stroke-width="1.5"/><g transform="rotate(12)"><path d="M-25 0L-5 -24H88V24H-5Z" fill="#f2e6cf" stroke="#8a5a2b"/><circle cx="-6" r="4" fill="#5b0f1f"/><text x="42" y="10" text-anchor="middle" font-family="Pinyon" font-size="27" fill="#6d1529">for Rana</text></g>`, 2.9);
  $('#bouquet').innerHTML = o;
}

function drawGarden() {
  seed = 29;
  let o = defs('g');
  for (let y = 0; y <= 1000; y += 125)
    for (let x = 0; x <= 600; x += 150) {
      const px = x + rnd(-50, 50), py = y + rnd(-40, 40);
      for (let k = 0; k < 4; k++) o += `<g transform="translate(${px} ${py})">${leaf(rnd(80,125), rnd(0,360), 'g')}</g>`;
      o += `<g transform="translate(${px} ${py})">${dahlia(rnd(48,80), rnd(0,1) > .4 ? 'gdahlia' : 'gcrimson')}</g>`;
    }
  $('#garden').innerHTML = o + '<rect width="600" height="1000" fill="#14040699"/>';
}

// little rose on the postage stamp
$('#stamp').innerHTML = defs('s') + leaf(46, 40, 's') + leaf(46, 140, 's') + `<g transform="translate(0 -8)">${rose(34, 'srose')}</g>`;

/* ================= Rotating wishes ================= */
function wishes() {
  const list = ['May 2027 be as gentle as your smile', 'More laughs, more walks, more us', 'May every quiet wish of yours come true', '365 new reasons to make you happy', 'Same favorite person, brand new year'];
  const el = $('#wish');
  let i = 0;
  el.textContent = list[0];
  setInterval(() => {
    el.classList.add('out');
    setTimeout(() => { el.textContent = list[++i % list.length]; el.classList.remove('out'); }, 700);
  }, 4000);
}

/* ================= Album ================= */
const leaves = [...document.querySelectorAll('.leaf')], book = $('#book');
let page = 0, startX = null;
leaves.forEach((l, i) => l.style.zIndex = leaves.length - i);
function show(n) {
  page = Math.max(0, Math.min(leaves.length - 1, n));
  leaves.forEach((l, i) => l.classList.toggle('turned', i < page));
  $('#prev').disabled = page === 0;
  $('#next').disabled = page === leaves.length - 1;
}
$('#next').onclick = () => show(page + 1);
$('#prev').onclick = () => show(page - 1);
book.addEventListener('pointerdown', e => startX = e.clientX);
book.addEventListener('pointerup', e => { if (startX !== null) show(page + (e.clientX - startX > 30 ? -1 : 1)); startX = null; });
book.addEventListener('pointercancel', () => startX = null);
show(0);

/* ================= Countdown ================= */
const midnight = new Date(2027, 0, 1).getTime();
function tick() {
  const d = midnight - Date.now();
  $('#count').textContent = d > 0
    ? `${Math.floor(d/36e5)}h ${Math.floor(d/6e4)%60}m ${Math.floor(d/1e3)%60}s until our new year`
    : '2027 is here, and you are still my favorite.';
}
tick(); setInterval(tick, 1000);

/* ================= The "No" button: runs twice, then turns into "Yes" ================= */
const no = $('#no');
let dodges = 0, lastDodge = 0;
function sayYes() {
  $('#final').hidden = false;
  $('#choices').hidden = true;
  for (let i = 0; i < 6; i++) setTimeout(() => burst(Math.random()*innerWidth, Math.random()*innerHeight*.7, 70), i*350);
}
function dodge(e) {
  e.preventDefault();
  if (Date.now() - lastDodge < 500) return; // one tap counts once
  lastDodge = Date.now();
  dodges++;
  if (dodges === 1) no.style.transform = 'translate(-90px, 70px)';
  else if (dodges === 2) no.style.transform = 'translate(20px, -10px) translateY(85px)';
  else {
    const yes2 = document.createElement('button');
    yes2.textContent = 'Yes, obviously';
    yes2.style.transform = no.style.transform;
    const born = Date.now();
    yes2.onclick = () => { if (Date.now() - born > 500) sayYes(); };
    no.replaceWith(yes2);
  }
}
no.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') dodge(e); });
no.addEventListener('pointerdown', dodge);
no.addEventListener('click', dodge);
$('#yes').onclick = sayYes;

/* ================= Falling petals and hearts ================= */
const cv = $('#sky'), ctx = cv.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let parts = [];
function size() { cv.width = innerWidth; cv.height = innerHeight; }
addEventListener('resize', size); size();
const petalPart = y => ({ x: Math.random()*cv.width, y, vx: Math.random()-.5, vy: .4+Math.random()*.6, r: 4+Math.random()*4, a: Math.random()*6, c: ['#a8304a','#c9707f','#7c1730'][Math.random()*3|0], g: 0 });
if (!calm) for (let i = 0; i < 12; i++) parts.push(petalPart(Math.random()*innerHeight));
function burst(x, y, n) {
  if (calm) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random()*6.28, v = 2+Math.random()*5;
    parts.push({ x, y, vx: Math.cos(a)*v, vy: Math.sin(a)*v-2, r: 3+Math.random()*4, a, c: ['#f3cdd1','#d4ae73','#e0526f'][i%3], g: .08, heart: true });
  }
}
(function loop() {
  ctx.clearRect(0, 0, cv.width, cv.height);
  parts = parts.filter(p => !p.heart || p.y < cv.height + 20);
  for (const p of parts) {
    p.x += p.vx; p.y += p.vy; p.vy += p.g; p.a += .02;
    if (!p.heart && p.y > cv.height + 10) Object.assign(p, petalPart(-10));
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.heart ? 0 : p.a); ctx.fillStyle = p.c; ctx.globalAlpha = .7;
    ctx.beginPath();
    if (p.heart) { const r = p.r; ctx.moveTo(0, r); ctx.bezierCurveTo(-2*r, -r/2, -r/2, -1.6*r, 0, -r/2); ctx.bezierCurveTo(r/2, -1.6*r, 2*r, -r/2, 0, r); }
    else ctx.ellipse(0, 0, p.r, p.r*.6, 0, 0, 6.28);
    ctx.fill(); ctx.restore();
  }
  requestAnimationFrame(loop);
})();
