/* Notícias da TV: várias fontes públicas, uma passa para a outra se bloquear.
   Atualiza a cada 30 minutos e mantém as últimas manchetes boas se todas falharem. */
(function () {
  const HALF_HOUR = 30 * 60 * 1000;
  const EDITIONS = {
    AR:'es-419:AR:es-419', AU:'en-AU:AU:en', AT:'de:AT:de', BD:'bn:BD:bn', BE:'fr:BE:fr',
    BR:'pt-BR:BR:pt-419', CA:'en-CA:CA:en', CL:'es-419:CL:es-419', CN:'zh-CN:CN:zh-Hans',
    CO:'es-419:CO:es-419', CU:'es-419:CU:es-419', CZ:'cs:CZ:cs', EG:'ar:EG:ar',
    FR:'fr:FR:fr', DE:'de:DE:de', GH:'en-GH:GH:en', GR:'el:GR:el', HK:'zh-HK:HK:zh-Hant',
    HU:'hu:HU:hu', IN:'en-IN:IN:en', ID:'id:ID:id', IE:'en-IE:IE:en', IL:'he:IL:he',
    IT:'it:IT:it', JP:'ja:JP:ja', KE:'en-KE:KE:en', LB:'ar:LB:ar', MY:'en-MY:MY:en',
    MX:'es-419:MX:es-419', MA:'fr:MA:fr', NL:'nl:NL:nl', NZ:'en-NZ:NZ:en', NG:'en-NG:NG:en',
    NO:'no:NO:no', PK:'en-PK:PK:en', PE:'es-419:PE:es-419', PH:'en-PH:PH:en', PL:'pl:PL:pl',
    PT:'pt-PT:PT:pt-150', RO:'ro:RO:ro', RU:'ru:RU:ru', SA:'ar:SA:ar', SN:'fr:SN:fr',
    RS:'sr:RS:sr', SG:'en-SG:SG:en', ZA:'en-ZA:ZA:en', KR:'ko:KR:ko', ES:'es:ES:es',
    SE:'sv:SE:sv', CH:'de:CH:de', TW:'zh-TW:TW:zh-Hant', TZ:'en-TZ:TZ:en', TH:'th:TH:th',
    TR:'tr:TR:tr', UG:'en-UG:UG:en', UA:'uk:UA:uk', AE:'ar:AE:ar', GB:'en-GB:GB:en',
    US:'en-US:US:en', VN:'vi:VN:vi', ZW:'en-ZW:ZW:en'
  };

  function googleEdition(code) {
    const ed = EDITIONS[code];
    if (!ed) return '';
    const [hl, gl, ceid] = ed.split(':');
    return 'https://news.google.com/rss?hl=' + hl + '&gl=' + gl + '&ceid=' + gl + ':' + ceid;
  }
  function googleSearch(q) {
    return 'https://news.google.com/rss/search?q=' + encodeURIComponent(q) + '&hl=pt-BR&gl=BR&ceid=BR:pt-419';
  }
  function bingSearch(q) {
    return 'https://www.bing.com/news/search?q=' + encodeURIComponent(q) + '&format=rss';
  }

  function looksLikeFeed(t) {
    return typeof t === 'string' && (t.includes('<item') || t.includes('<entry'));
  }

  async function getText(url, ms) {
    const r = await fetch(url, { cache: 'no-store', credentials: 'omit', signal: AbortSignal.timeout(ms || 14000) });
    if (!r.ok) throw new Error('http ' + r.status);
    return r.text();
  }

  async function readFeed(url, direct) {
    const errors = [];
    if (direct) {
      try {
        const t = await getText(url, 12000);
        if (looksLikeFeed(t)) return t;
      } catch (e) { errors.push('direto'); }
    }
    try {
      const t = await getText('https://corsproxy.site/?' + encodeURIComponent(url), 16000);
      if (looksLikeFeed(t)) return t;
    } catch (e) { errors.push('corsproxy'); }
    try {
      const raw = await getText('https://api.allorigins.win/get?url=' + encodeURIComponent(url), 18000);
      let t = raw;
      try { t = JSON.parse(raw).contents || ''; } catch (e) {}
      if (looksLikeFeed(t)) return t;
    } catch (e) { errors.push('allorigins'); }
    if (!direct) {
      try {
        const t = await getText(url, 10000);
        if (looksLikeFeed(t)) return t;
      } catch (e) { errors.push('direto'); }
    }
    throw new Error(errors.join(','));
  }

  function textOf(node, names) {
    for (const n of names) {
      const el = node.getElementsByTagName(n)[0] || node.getElementsByTagNameNS('*', n)[0];
      if (el && el.textContent && el.textContent.trim()) return el.textContent.trim();
    }
    return '';
  }
  function httpsUrl(url) {
    if (!url) return '';
    if (url.startsWith('http://')) url = 'https://' + url.slice(7);
    try {
      const u = new URL(url);
      const dest = u.searchParams.get('url');
      if (dest && /^https?:\/\//i.test(dest) && /bing\.com$/i.test(u.hostname)) {
        url = dest.startsWith('http://') ? 'https://' + dest.slice(7) : dest;
      }
    } catch (e) {}
    return url;
  }


  async function readHtml(url) {
    const tries = [
      'https://corsproxy.site/?' + encodeURIComponent(url),
      'https://api.allorigins.win/get?url=' + encodeURIComponent(url),
      url
    ];
    for (const endpoint of tries) {
      try {
        let t = await getText(endpoint, 16000);
        if (endpoint.includes('allorigins')) {
          try { t = JSON.parse(t).contents || ''; } catch (e) {}
        }
        if (t && (t.includes('/materia/') || t.includes('/noticia/'))) return t;
      } catch (e) {}
    }
    throw new Error('html');
  }

  function parseHomepage(raw, source, base, needle) {
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    const out = [];
    const seen = new Set();
    for (const a of doc.querySelectorAll('a[href*="' + needle + '"]')) {
      const href = a.getAttribute('href') || '';
      const heading = a.querySelector('h1, h2, h3');
      const clean = (heading ? heading.textContent : a.textContent || '').replace(/\s+/g, ' ').trim();
      if (!clean || clean.length < 18 || seen.has(href)) continue;
      seen.add(href);
      const url = new URL(href, base).href;
      if (!/^https:\/\//i.test(url)) continue;
      out.push({ title: clean, src: source, url, time: Date.now(), body: '', kind: 'local' });
      if (out.length >= 8) break;
    }
    return out;
  }

  function parseDiarinho(raw) {
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    const out = [];
    const seen = new Set();
    for (const a of doc.querySelectorAll('a[href*="/materia/"]')) {
      const href = a.getAttribute('href') || '';
      const title = (a.querySelector('h1, h2.titulo, h3, .titulo_principal')?.textContent || a.textContent || '').replace(/\s+/g, ' ').trim();
      const heading = a.querySelector('h1, .titulo_principal') || a.querySelector('h2:not(.cartola_principal)');
      const clean = (heading ? heading.textContent : title).replace(/\s+/g, ' ').trim();
      if (!clean || clean.length < 18 || seen.has(href)) continue;
      seen.add(href);
      const url = new URL(href, 'https://diarinho.net/').href;
      out.push({ title: clean, src: 'Diarinho', url, time: Date.now(), body: '', kind: 'local' });
      if (out.length >= 8) break;
    }
    return out;
  }


  function itemBody(item) {
    const encoded = item.getElementsByTagNameNS('*', 'encoded')[0];
    const desc = item.getElementsByTagName('description')[0];
    const raw = (encoded && encoded.textContent) || '';
    if (!raw) return '';
    const tmp = document.createElement('template');
    tmp.innerHTML = raw;
    tmp.content.querySelectorAll('script,style,iframe,figure').forEach(n => n.remove());
    return (tmp.content.textContent || '').replace(/\s+/g, ' ').trim();
  }

  function parseFeed(raw, fallbackSrc, kind) {
    const doc = new DOMParser().parseFromString(raw, 'text/xml');
    const nodes = Array.from(doc.querySelectorAll('item, entry'));
    const out = [];
    for (const item of nodes) {
      let title = textOf(item, ['title']);
      let url = httpsUrl(textOf(item, ['link']));
      if (!url) {
        const link = item.querySelector('link[href]');
        url = httpsUrl(link ? link.getAttribute('href') : '');
      }
      const sourceEl = item.getElementsByTagName('source')[0] || item.getElementsByTagNameNS('*', 'Source')[0] || item.getElementsByTagNameNS('*', 'source')[0];
      let src = (sourceEl && sourceEl.textContent.trim()) || fallbackSrc;
      const date = textOf(item, ['pubDate', 'published', 'updated', 'date']);
      const time = Date.parse(date);
      if (src && title.endsWith(' - ' + src)) title = title.slice(0, -src.length - 3);
      title = title.replace(/<!\[CDATA\[|\]\]>/g, '').trim();
      if (!title || !/^https:\/\//i.test(url) || !isFinite(time)) continue;
      out.push({ title, src, url, time, body: itemBody(item), kind });
    }
    return out;
  }

  function sourcesFor(c) {
    const list = [];
    const en = c.nameEn || c.name;
    const pt = c.name || en;
    if (c.iso2 === 'BR') {
      list.push({ name: 'Agência Brasil', url: 'https://agenciabrasil.ebc.com.br/rss/ultimasnoticias/feed.xml', direct: true, kind: 'grande' });
      list.push({ name: 'Estadão', url: 'https://www.estadao.com.br/arc/outboundfeeds/feeds/rss/sections/geral/?outputType=xml', direct: true, kind: 'grande' });
      list.push({ name: 'Terra', url: 'https://www.terra.com.br/rss', direct: true, kind: 'grande' });
      list.push({ name: 'DW Brasil', url: 'https://rss.dw.com/rdf/rss-br-all', direct: true, kind: 'grande' });
      list.push({ name: 'Câmara dos Deputados', url: 'https://www.camara.leg.br/noticias/rss/ultimas-noticias/', direct: true, kind: 'grande' });
      list.push({ name: 'Google Notícias Brasil', url: googleEdition('BR'), direct: false, kind: 'grande' });
      list.push({ name: 'Diarinho', url: 'https://diarinho.net/', direct: false, kind: 'local', html: true });
      list.push({ name: 'Diarinho', url: googleSearch('"Diarinho" Itajaí'), direct: false, kind: 'local' });
      list.push({ name: 'ND Mais', url: 'https://ndmais.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'NSC Total', url: 'https://www.nsctotal.com.br/feed', direct: false, kind: 'local' });

      list.push({ name: 'Portal Menina', url: 'https://www.portalmenina.com.br/feed/', direct: false, kind: 'local' });

      list.push({ name: 'Jornal de Blumenau', url: 'https://www.jornaldeblumenau.com.br/', direct: false, kind: 'local', html: 'blumenau' });
      list.push({ name: 'Espaço do Povo', url: 'https://espacodopovo.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Jornal Pequeno', url: 'https://jornalpequeno.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Voz das Comunidades', url: 'https://vozdascomunidades.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Matinal', url: 'https://www.matinal.org/feed/', direct: false, kind: 'local' });
      list.push({ name: 'G1', url: 'https://g1.globo.com/rss/g1/', direct: false, kind: 'grande' });
      list.push({ name: 'Folha de S.Paulo', url: 'https://feeds.folha.uol.com.br/emcimadahora/rss091.xml', direct: false, kind: 'grande' });
      list.push({ name: 'UOL', url: 'https://rss.uol.com.br/feed/noticias.xml', direct: false, kind: 'grande' });
      list.push({ name: 'Gazeta do Povo', url: 'https://www.gazetadopovo.com.br/feed/rss/republica.xml', direct: false, kind: 'grande' });
      list.push({ name: 'Poder360', url: 'https://www.poder360.com.br/feed/', direct: false, kind: 'grande' });

      list.push({ name: 'ND Mais Blumenau', url: 'https://ndmais.com.br/feed/?s=blumenau', direct: false, kind: 'local' });
      list.push({ name: 'Blumenau em Foco', url: 'https://blumenauemfoco.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Jornal Razão', url: 'https://www.jornalrazao.com/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Diário do Litoral', url: 'https://www.diariodolitoral.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'O Correio', url: 'https://www.ocorreio.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'A Tarde', url: 'https://www.atarde.com.br/rss', direct: false, kind: 'local' });
      list.push({ name: 'Tribuna do Norte', url: 'https://www.tribunadonorte.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'A Gazeta', url: 'https://www.agazeta.com.br/rss', direct: false, kind: 'local' });
      list.push({ name: 'A Crítica', url: 'https://www.acritica.com/rss', direct: false, kind: 'local' });
      list.push({ name: 'Diário do Grande ABC', url: 'https://www.dgabc.com.br/rss', direct: false, kind: 'local' });
      list.push({ name: 'Estado de Minas', url: 'https://www.em.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Folha de Londrina', url: 'https://www.folhadelondrina.com.br/rss', direct: false, kind: 'local' });
      list.push({ name: 'Bem Paraná', url: 'https://www.bemparana.com.br/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Campo Grande News', url: 'https://www.campograndenews.com.br/rss', direct: false, kind: 'local' });
      list.push({ name: 'ACidade ON Ribeirão Preto', url: 'https://www.acidadeon.com/ribeiraopreto/feed/', direct: false, kind: 'local' });
      list.push({ name: 'Bing Notícias', url: bingSearch('Brasil'), direct: false, kind: 'busca' });
      list.push({ name: 'Yahoo Notícias', url: 'https://news.yahoo.com/rss/', direct: false, kind: 'busca', filter: ['brasil', 'brazil', 'brasileir'] });
    } else {
      const edition = googleEdition(c.iso2);
      if (edition) list.push({ name: 'Google Notícias', url: edition, direct: false, kind: 'grande' });
      const q = pt === en ? en : (pt + ' OR ' + en);
      list.push({ name: 'Google Notícias', url: googleSearch(q), direct: false, kind: 'grande' });
      list.push({ name: 'Bing Notícias', url: bingSearch(en), direct: false, kind: 'busca' });
      if (pt !== en) list.push({ name: 'Bing Notícias', url: bingSearch(pt), direct: false, kind: 'busca' });

      const countryPapers = {
        PT: [['Público', 'https://feeds.feedburner.com/PublicoRSS'], ['RTP Notícias', 'https://www.rtp.pt/noticias/rss'], ['Jornal de Negócios', 'https://www.jornaldenegocios.pt/rss']],
        CV: [['Expresso das Ilhas', 'https://expressodasilhas.cv/feed/']],
        JP: [['The Japan Times', 'https://www.japantimes.co.jp/feed/']],
        FR: [['Le Monde', 'https://www.lemonde.fr/rss/une.xml']],
        AR: [['La Nación', 'https://www.lanacion.com.ar/arc/outboundfeeds/rss/?outputType=xml'], ['Clarín', 'https://www.clarin.com/rss/lo-ultimo/']],
        MX: [['Reforma', 'https://www.reforma.com/rss/portada.xml']],
        AU: [['Sydney Morning Herald', 'https://www.smh.com.au/rss/feed.xml']],
        IE: [['The Irish Times', 'https://www.irishtimes.com/cmlink/news-1.1319192']],
        SE: [['The Local Sweden', 'https://www.thelocal.se/feeds/rss.php']],
        US: [['The New York Times', 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml']],
        GB: [['BBC News', 'https://feeds.bbci.co.uk/news/world/rss.xml']]
      };
      for (const [name, url] of (countryPapers[c.iso2] || [])) list.push({ name, url, direct: false, kind: 'local' });
      list.push({ name: 'Yahoo Notícias', url: 'https://news.yahoo.com/rss/', direct: false, kind: 'busca', filterNames: true });
    }
    return list;
  }

  function mentionsCountry(item, c, normText) {
    const names = [c.name, c.nameEn].filter(Boolean).map(x => ' ' + normText(x).replace(/[^a-z0-9]+/g, ' ').trim() + ' ');
    const clean = ' ' + normText(item.title + ' ' + item.src).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    return names.some(n => n.trim() && clean.includes(n));
  }


  let readerAudio = null;
  let readerToken = 0;
  let piperPromise = null;
  function stopReader() {
    readerToken++;
    if (readerAudio) {
      try { readerAudio.pause(); } catch (e) {}
      readerAudio = null;
    }
  }
  function loadPiper() {
    if (!piperPromise) piperPromise = import('https://cdn.jsdelivr.net/npm/@diffusionstudio/vits-web@1.0.3/+esm');
    return piperPromise;
  }
  function splitSpeech(text) {
    const parts = [];
    const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [text];
    let buf = '';
    for (const sentence of sentences) {
      if ((buf + ' ' + sentence).length > 420 && buf) {
        parts.push(buf.trim());
        buf = sentence;
      } else buf += ' ' + sentence;
    }
    if (buf.trim()) parts.push(buf.trim());
    return parts;
  }
  async function speakFull(text, status, stopBtn) {
    stopReader();
    const token = readerToken;
    status.textContent = 'Preparando a voz neural, sem a voz do Google. Na primeira vez o leitor pode demorar para baixar.';
    stopBtn.hidden = false;
    let tts;
    try { tts = await loadPiper(); }
    catch (e) {
      status.textContent = 'O leitor neural não carregou agora. A voz do Google não foi usada.';
      return;
    }
    const chunks = splitSpeech(text);
    for (let i = 0; i < chunks.length; i++) {
      if (token !== readerToken) return;
      status.textContent = 'Lendo a notícia completa • parte ' + (i + 1) + ' de ' + chunks.length + ' • voz neural Piper';
      let wav;
      try { wav = await tts.predict({ text: chunks[i], voiceId: 'pt_BR-faber-medium' }); }
      catch (e) {
        if (token === readerToken) status.textContent = 'A voz neural falhou nesta leitura. A voz do Google não foi usada.';
        return;
      }
      if (token !== readerToken) return;
      await new Promise((resolve) => {
        const audio = new Audio(URL.createObjectURL(wav));
        readerAudio = audio;
        audio.onended = resolve;
        audio.onerror = resolve;
        audio.play().catch(resolve);
      });
    }
    if (token === readerToken) {
      status.textContent = 'Leitura completa terminada • voz neural Piper';
      stopBtn.hidden = true;
    }
  }
  async function fetchHtml(url) {
    const tries = [
      'https://corsproxy.site/?' + encodeURIComponent(url),
      'https://api.allorigins.win/get?url=' + encodeURIComponent(url)
    ];
    for (const endpoint of tries) {
      try {
        let t = await getText(endpoint, 18000);
        if (endpoint.includes('allorigins')) {
          try { t = JSON.parse(t).contents || ''; } catch (e) {}
        }
        if (t && t.length > 400) return t;
      } catch (e) {}
    }
    throw new Error('html');
  }
  function extractArticle(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    doc.querySelectorAll('script,style,noscript,iframe,nav,footer,header,aside,form').forEach(n => n.remove());
    const roots = [doc.querySelector('article'), doc.querySelector('[itemprop="articleBody"]'), ...doc.querySelectorAll('.entry-content, .post-content, .materia, .content'), doc.body].filter(Boolean);
    let best = '';
    for (const root of roots) {
      const paras = Array.from(root.querySelectorAll('p')).map(p => p.textContent.replace(/\s+/g, ' ').trim()).filter(t => t.length > 60 && !/cookie|newsletter|assine|publicidade|whatsapp/i.test(t));
      const text = paras.join('\n\n');
      if (text.length > best.length) best = text;
    }
    return best;
  }
  function similar(a, b, normText) {
    const na = normText(a).replace(/[^a-z0-9]+/g, ' ').trim();
    const nb = normText(b).replace(/[^a-z0-9]+/g, ' ').trim();
    if (!na || !nb) return 0;
    const wa = new Set(na.split(' ').filter(w => w.length > 3));
    const wb = nb.split(' ').filter(w => w.length > 3);
    if (!wa.size) return 0;
    let hit = 0;
    for (const w of wb) if (wa.has(w)) hit++;
    return hit / wa.size;
  }
  async function publisherCandidates(title) {
    const feeds = [
      'https://www.bing.com/search?q=' + encodeURIComponent(title) + '&format=rss',
      bingSearch(title)
    ];
    const found = [];
    const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    for (const feed of feeds) {
      try {
        const raw = await readFeed(feed, false);
        const doc = new DOMParser().parseFromString(raw, 'text/xml');
        for (const item of doc.querySelectorAll('item')) {
          const t = textOf(item, ['title']);
          const url = httpsUrl(textOf(item, ['link']));
          const score = similar(title, t, norm);
          if (score >= 0.35 && /^https:\/\//i.test(url) && !found.includes(url)) found.push(url);
        }
      } catch (e) {}
    }
    return found.slice(0, 6);
  }

  async function loadFull(article, actions, speak) {
    const status = actions.querySelector('.fullState');
    const box = actions.querySelector('.fullText');
    const stopBtn = actions.querySelector('.fullStop');
    status.textContent = 'Buscando a notícia completa…';
    let text = article.body && article.body.length > 500 ? article.body : '';
    let sourceUrl = article.url;
    try {
      if (!text) {
        const candidates = [];
        if (!/news\.google\.com/i.test(sourceUrl)) candidates.push(sourceUrl);
        if (/news\.google\.com/i.test(sourceUrl) || !text) {
          for (const url of await publisherCandidates(article.title)) candidates.push(url);
        }
        for (const url of candidates) {
          try {
            const html = await fetchHtml(url);
            const got = extractArticle(html);
            if (got.length > text.length) text = got;
            if (text.length >= 500) break;
          } catch (e) {}
        }
      }
    } catch (e) {}
    if (!text || text.length < 280) {
      status.textContent = 'Não consegui abrir o texto completo desta matéria agora. A manchete sozinha não foi lida como se fosse a notícia inteira.';
      return;
    }
    article.full = text;
    box.textContent = text;
    status.textContent = 'Notícia completa carregada • ' + text.length + ' caracteres';
    if (speak) await speakFull(article.title + '. ' + text, status, stopBtn);
  }

  window.mxTvNews = function (ctx) {
    const c = ctx.country;
    const key = 'mx-tv-news-5-' + c.iso2;
    const area = ctx.area;
    area.innerHTML = '<div class=row><strong>' + ctx.esc(c.flag) + ' Notícias • ' + ctx.esc(c.name) + '</strong><button id=reloadNews>Atualizar</button></div>'
      + '<p role=status id=newsState></p><div id=countryIndex></div><div id=localStories></div><div id=countryStories></div><div id=archive></div>';
    const state = document.getElementById('newsState');
    const list = document.getElementById('countryStories');
    const localBox = document.getElementById('localStories');

    const stats = (window.BOOK || ctx.book || {})[c.iso3] || {};
    const bits = [];
    const pop = stats['SP.POP.TOTL'] && stats['SP.POP.TOTL'][0];
    const lit = stats['SE.ADT.LITR.ZS'] && stats['SE.ADT.LITR.ZS'][0];
    const rob = stats['ROB'] && stats['ROB'][0];
    const hom = stats['HOM'] && stats['HOM'][0];
    if (pop) bits.push('Habitantes: ' + ctx.num(pop[1]) + ' (' + pop[0] + ')');
    if (lit) bits.push('Alfabetização: ' + ctx.num(lit[1]) + '% (' + lit[0] + ')');
    if (rob) bits.push('Roubos / 100 mil: ' + ctx.num(rob[1]) + ' (' + rob[0] + ')');
    if (hom) bits.push('Homicídios / 100 mil: ' + ctx.num(hom[1]) + ' (' + hom[0] + ')');
    document.getElementById('countryIndex').innerHTML = bits.length
      ? '<article class=tile><small>Índices do país • dados salvos em 22/12/2026</small><p>' + bits.map(ctx.esc).join('<br>') + '</p><p><button type=button id=openIndex>Ver índices completos</button></p></article>'
      : '<article class=tile><small>Índices do país</small><p>Sem registro salvo para ' + ctx.esc(c.name) + '.</p></article>';
    const openIndex = document.getElementById('openIndex');
    if (openIndex) openIndex.onclick = () => ctx.openIndices();

    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(key)); } catch (e) {}
    let shown = cached && cached.code === c.iso2 && Array.isArray(cached.items) ? cached.items : [];

    function card(a) {
      const el = document.createElement('article');
      el.className = 'tile';
      const tag = a.kind === 'local' ? 'Jornal local · ' : '';
      el.innerHTML = '<small>' + ctx.esc(tag + a.src) + ' · ' + ctx.esc(ctx.dt(a.time)) + '</small><h3><button type="button" class="wide newsOpen">' + ctx.esc(a.title) + '</button></h3><div class="newsActions" hidden></div>';
      const actions = el.querySelector('.newsActions');
      el.querySelector('.newsOpen').onclick = () => {
        actions.hidden = !actions.hidden;
        if (!actions.hidden && !actions.dataset.ready) {
          actions.dataset.ready = '1';
          actions.innerHTML = '<button type="button" class="wide primary fullRead">Ler a notícia completa</button><button type="button" class="wide fullListen">▶ Ouvir a notícia completa</button><button type="button" class="wide fullStop" hidden>■ Parar leitura</button><p class="fullState" role="status"></p><div class="fullText" style="white-space:pre-line"></div><p>' + ctx.link(a.url, 'Abrir matéria original') + '</p>';
          actions.querySelector('.fullRead').onclick = () => loadFull(a, actions, false);
          actions.querySelector('.fullListen').onclick = () => loadFull(a, actions, true);
          actions.querySelector('.fullStop').onclick = () => stopReader();
        }
      };
      return el;
    }
    function show(items) {
      list.replaceChildren();
      localBox.replaceChildren();
      const local = items.filter(a => a.kind === 'local');
      const rest = items.filter(a => a.kind !== 'local');
      if (local.length) {
        localBox.innerHTML = '<p>Jornais locais</p>';
        const buckets = new Map();
        for (const a of local) {
          if (!buckets.has(a.src)) buckets.set(a.src, []);
          buckets.get(a.src).push(a);
        }
        const mixed = [];
        let added = true;
        while (added && mixed.length < 36) {
          added = false;
          for (const group of buckets.values()) {
            const next = group.shift();
            if (next) { mixed.push(next); added = true; }
          }
        }
        mixed.forEach(a => localBox.append(card(a)));
      }
      if (rest.length) {
        const h = document.createElement('p');
        h.textContent = 'Jornais e buscas';
        list.append(h);
        rest.slice(0, 24).forEach(a => list.append(card(a)));
      }
    }
    if (shown.length) {
      show(shown);
      state.textContent = 'Salvas em ' + ctx.dt(cached.time) + ' • buscando atualização…';
    } else state.textContent = 'Buscando notícias sobre ' + c.name + '…';

    let busy = false;
    async function refresh(force) {
      if (!ctx.live() || busy) return;
      if (!force && cached && cached.time && Date.now() - cached.time < HALF_HOUR && shown.length) {
        state.textContent = 'Atualizado em ' + ctx.dt(cached.time) + ' • próxima atualização em até 30 minutos';
        return;
      }
      busy = true;
      state.textContent = (shown.length ? 'Atualizando… ' : 'Buscando notícias sobre ' + c.name + '…');
      const jobs = sourcesFor(c);
      const results = await Promise.allSettled(jobs.map(async job => {
        let items;
        if (job.html === 'blumenau') items = parseHomepage(await readHtml(job.url), 'Jornal de Blumenau', 'https://www.jornaldeblumenau.com.br/', '/noticia/');
        else if (job.html) items = parseDiarinho(await readHtml(job.url));
        else {
          const raw = await readFeed(job.url, job.direct);
          items = parseFeed(raw, job.name, job.kind);
        }
        if (!job.html && job.kind === 'local' && job.name === 'Diarinho') items = items.filter(a => /diarinho/i.test(a.src + ' ' + a.title)).map(a => ({ ...a, src: 'Diarinho', kind: 'local' }));
        if (job.kind === 'local' && job.name !== 'Diarinho') items = items.map(a => ({ ...a, src: job.name, kind: 'local' }));
        if (job.filter) items = items.filter(a => job.filter.some(w => ctx.normText(a.title).includes(w)));
        if (job.filterNames) items = items.filter(a => mentionsCountry(a, c, ctx.normText));
        return { name: job.name, items };
      }));
      busy = false;
      if (!ctx.live()) return;
      const ok = [];
      const failed = [];
      results.forEach((r, i) => {
        if (r.status === 'fulfilled' && r.value.items.length) ok.push(r.value);
        else failed.push(jobs[i].name);
      });
      const merged = [];
      const seen = new Set();
      const order = ['local', 'grande', 'busca'];
      for (const kind of order) {
        for (const group of ok) {
          for (const a of group.items) {
            if (a.kind !== kind) continue;
            const id = ctx.normText(a.title).replace(/[^a-z0-9]+/g, ' ').trim();
            if (!id || seen.has(id)) continue;
            seen.add(id);
            merged.push(a);
          }
        }
      }
      merged.sort((a, b) => (a.kind === 'local' ? 0 : 1) - (b.kind === 'local' ? 0 : 1) || b.time - a.time);
      const names = [...new Set(ok.map(g => g.name))];
      if (!merged.length) {
        if (shown.length) state.textContent = 'Sem atualização agora. Mantidas as manchetes de ' + ctx.dt(cached.time) + '. Nova tentativa em 30 minutos.';
        else state.textContent = 'Sem manchetes confirmadas para ' + c.name + ' nesta consulta. Nova tentativa em 30 minutos.';
        return;
      }
      shown = merged;
      cached = { time: Date.now(), code: c.iso2, items: merged, sources: names };
      show(merged);
      state.textContent = 'Consulta às ' + new Date().toLocaleTimeString('pt-BR') + ' • próxima em 30 minutos • ' + names.join(', ');
      try { localStorage.setItem(key, JSON.stringify(cached)); } catch (e) {}
    }

    document.getElementById('reloadNews').onclick = () => refresh(true);
    refresh(false);
    ctx.setTimer(() => { if (!document.hidden) refresh(false); }, HALF_HOUR);
  };
})();
