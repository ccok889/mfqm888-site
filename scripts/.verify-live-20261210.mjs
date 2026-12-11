import fs from 'node:fs';

const items = JSON.parse(fs.readFileSync(new URL('news-20261210.json', import.meta.url), 'utf8'));
const base = 'https://www.mfqm888.com/';
const results = await Promise.all(items.map(async ({ slug, title }) => {
  const city = slug !== 'main';
  const home = city ? `city/${slug}/` : '';
  const article = city ? `${home}${slug}-handwriting-note-20261210` : 'article/news/handwriting-rhythm-20261210';
  const image = `assets/images/news-${city ? slug : 'handwriting-comparison'}-20261210.webp`;
  try {
    const options = { signal: AbortSignal.timeout(15000), cache: 'no-store' };
    const [page, hero, index] = await Promise.all([article, image, home].map(url => fetch(base + url, options)));
    const pageTitle = (await page.text()).match(/<h1>(.*?)<\/h1>/)?.[1];
    const homepage = await index.text();
    const imageType = hero.headers.get('content-type');
    await hero.body?.cancel();
    return { slug, article, image, home, articleStatus: page.status, imageStatus: hero.status, homeStatus: index.status, ok: page.ok && pageTitle === title && hero.ok && imageType?.startsWith('image/webp') && index.ok && homepage.includes(article.split('/').at(-1)) };
  } catch (error) {
    return { slug, article, image, home, ok: false, error: error.message };
  }
}));
console.log(JSON.stringify(results, null, 2));
if (results.some(result => !result.ok)) process.exitCode = 1;
