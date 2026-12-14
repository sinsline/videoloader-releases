// Собирает страницу на трёх языках из template.html и strings.js:
//   docs/index.html     — русская (главная)
//   docs/de/index.html  — немецкая
//   docs/en/index.html  — английская
// Запуск:  node site/build.js
// Текущую версию и размеры файлов берёт из последнего выпуска на GitHub
// (на самой странице они всё равно обновляются при открытии).
const fs = require('fs');
const path = require('path');

const SITE = 'https://videoloader.smart-widget.net/';
const LANGS = ['ru', 'de', 'en'];
const NAMES = { ru: 'RU', de: 'DE', en: 'EN' };
const root = path.join(__dirname, '..');
const strings = require('./strings.js');
const template = fs.readFileSync(path.join(__dirname, 'template.html'), 'utf8');

const dirOf = l => (l === 'ru' ? '' : l + '/');

async function latest() {
  const fallback = { version: '1.3.3', exeSize: 167, extSize: 10, exeName: 'VideoLoader-Setup-1.3.3.exe' };
  try {
    const r = await fetch('https://api.github.com/repos/sinsline/videoloader-releases/releases/latest', { headers: { 'User-Agent': 'videoloader-site' } });
    if (!r.ok) throw new Error(r.status);
    const rel = await r.json();
    const exe = rel.assets.find(a => /\.exe$/i.test(a.name));
    const ext = rel.assets.find(a => /^VideoLoader-Extension.*\.zip$/i.test(a.name));
    if (!exe || !ext) throw new Error('в выпуске нет установщика или архива расширения');
    return {
      version: rel.tag_name.replace(/^v/, ''),
      exeSize: Math.round(exe.size / 1048576),
      extSize: Math.round(ext.size / 1048576),
      exeName: exe.name,
    };
  } catch (e) {
    console.log(`GitHub недоступен (${e.message}) — беру версию ${fallback.version}`);
    return fallback;
  }
}

(async () => {
  const rel = await latest();
  const keys = Object.keys(strings.ru);
  for (const l of LANGS) {
    const missing = keys.filter(k => !(k in strings[l]));
    if (missing.length) throw new Error(`В strings.js для «${l}» не хватает: ${missing.join(', ')}`);
  }
  const suggest = {};
  for (const l of LANGS) suggest[l] = { text: strings[l].suggest, go: strings[l].suggestGo };

  for (const lang of LANGS) {
    const base = lang === 'ru' ? '' : '../';
    const href = l => base + dirOf(l) || './';
    const pages = {};
    for (const l of LANGS) pages[l] = href(l);
    const vars = {
      ...strings[lang],
      winS1: strings[lang].winS1.replace('%FILE%', `<code class="js-file">${rel.exeName}</code>`),
      lang, base, site: SITE,
      version: rel.version, exeSize: rel.exeSize, extSize: rel.extSize,
      canonical: SITE + dirOf(lang),
      alternates: LANGS.map(l => `<link rel="alternate" hreflang="${l}" href="${SITE + dirOf(l)}">`).join('\n') +
        `\n<link rel="alternate" hreflang="x-default" href="${SITE}">`,
      langSwitch: LANGS.map(l => `<a href="${href(l)}" data-lang="${l}" hreflang="${l}"${l === lang ? ' class="on" aria-current="page"' : ''}>${NAMES[l]}</a>`).join(''),
      pagesJson: JSON.stringify(pages),
      suggestJson: JSON.stringify(suggest),
    };
    const unknown = new Set();
    const html = template.replace(/\{\{(\w+)\}\}/g, (m, k) => {
      if (!(k in vars)) { unknown.add(k); return m; }
      return String(vars[k]);
    });
    if (unknown.size) throw new Error(`Неизвестные ключи в template.html: ${[...unknown].join(', ')}`);
    const out = path.join(root, 'docs', dirOf(lang), 'index.html');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, html);
    console.log(`Готово: docs/${dirOf(lang)}index.html`);
  }
})().catch(e => { console.error(e.message); process.exit(1); });
