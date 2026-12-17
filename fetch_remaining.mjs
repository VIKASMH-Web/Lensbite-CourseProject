import https from 'https';
import fs from 'fs';
import path from 'path';

const TARGET_DIR = '/Users/vikasmh/.gemini/antigravity/scratch/lensbite/frontend/public/assets/food';

const SEARCH_QUERIES = [
  { q: 'toor dal', dest: 'toor-dal.jpg', title: 'Yellow Toor Dal Lentils' },
  { q: 'cumin seeds', dest: 'spices-cumin.jpg', title: 'Toasted Cumin Seeds' },
  { q: 'mustard seeds', dest: 'spices-mustard.jpg', title: 'Black Mustard Seeds' },
  { q: 'chilli powder', dest: 'red-chilli.jpg', title: 'Kashmiri Red Chilli Powder' },
  { q: 'chickpeas', dest: 'chickpeas.jpg', title: 'Chickpeas / Chole' }
];

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'LensBiteApp/1.0 (test@lensbite.internal)' } }, res => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); } catch (e) { reject(e); }
      });
    }).on('error', reject);
  });
}

function download(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, { headers: { 'User-Agent': 'LensBiteApp/1.0 (test@lensbite.internal)' } }, res => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return download(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        file.close();
        fs.unlink(dest, () => {});
        return reject(new Error(`Status ${res.statusCode}`));
      }
      res.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve(dest));
      });
    }).on('error', err => {
      file.close();
      fs.unlink(dest, () => {});
      reject(err);
    });
  });
}

async function run() {
  for (const item of SEARCH_QUERIES) {
    try {
      const url = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(item.q)}&gsrnamespace=6&gsrlimit=1&prop=imageinfo&iiprop=url&iiurlwidth=1024&format=json`;
      const res = await fetchJson(url);
      if (res.query && res.query.pages) {
        const pageId = Object.keys(res.query.pages)[0];
        const info = res.query.pages[pageId].imageinfo;
        if (info && info[0]) {
          const downloadUrl = info[0].thumburl || info[0].url;
          await download(downloadUrl, path.join(TARGET_DIR, item.dest));
          console.log(`✓ Fetched ${item.dest} from ${res.query.pages[pageId].title}`);
        }
      }
    } catch (e) {
      console.error(`Error searching ${item.q}:`, e.message);
    }
  }
}

run();

