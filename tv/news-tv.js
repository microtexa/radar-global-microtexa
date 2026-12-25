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
        if (t && t.includes('/materia/')) return t;
      } catch (e) {}
    }
    throw new Error('html');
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
      out.push({ title, src, url, time, body: '', kind });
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
      list.push({ name: 'Bing Notícias', url: bingSearch('Brasil'), direct: false, kind: 'busca' });
      list.push({ name: 'Yahoo Notícias', url: 'https://news.yahoo.com/rss/', direct: false, kind: 'busca', filter: ['brasil', 'brazil', 'brasileir'] });
    } else {
      const edition = googleEdition(c.iso2);
      if (edition) list.push({ name: 'Google Notícias', url: edition, direct: false, kind: 'grande' });
      const q = pt === en ? en : (pt + ' OR ' + en);
      list.push({ name: 'Google Notícias', url: googleSearch(q), direct: false, kind: 'grande' });
      list.push({ name: 'Bing Notícias', url: bingSearch(en), direct: false, kind: 'busca' });
      if (pt !== en) list.push({ name: 'Bing Notícias', url: bingSearch(pt), direct: false, kind: 'busca' });
      list.push({ name: 'Yahoo Notícias', url: 'https://news.yahoo.com/rss/', direct: false, kind: 'busca', filterNames: true });
    }
    return list;
  }

  function mentionsCountry(item, c, normText) {
    const names = [c.name, c.nameEn].filter(Boolean).map(x => ' ' + normText(x).replace(/[^a-z0-9]+/g, ' ').trim() + ' ');
    const clean = ' ' + normText(item.title + ' ' + item.src).replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
    return names.some(n => n.trim() && clean.includes(n));
  }

  window.mxTvNews = function (ctx) {
    const c = ctx.country;
    const key = 'mx-tv-news-3-' + c.iso2;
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
      el.innerHTML = '<small>' + ctx.esc(tag + a.src) + ' · ' + ctx.esc(ctx.dt(a.time)) + '</small><h3>' + ctx.esc(a.title) + '</h3>';
      ctx.readButton(el, a.title, '▶ Ouvir manchete');
      el.insertAdjacentHTML('beforeend', '<p>' + ctx.link(a.url, 'Abrir matéria original') + '</p>');
      return el;
    }
    function show(items) {
      list.replaceChildren();
      localBox.replaceChildren();
      const local = items.filter(a => a.kind === 'local');
      const rest = items.filter(a => a.kind !== 'local');
      if (local.length) {
        localBox.innerHTML = '<p>Jornais locais</p>';
        local.slice(0, 8).forEach(a => localBox.append(card(a)));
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
        if (job.html) items = parseDiarinho(await readHtml(job.url));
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
