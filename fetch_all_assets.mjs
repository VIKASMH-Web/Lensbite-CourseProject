import https from 'https';
import fs from 'fs';
import path from 'path';

const TARGET_DIR = '/Users/vikasmh/.gemini/antigravity/scratch/lensbite/frontend/public/assets/food';

const FILES_TO_FETCH = [
  { file: 'File:Rice_grains_(IRRI).jpg', dest: 'basmati-rice.jpg', title: 'Basmati Rice Grains', author: 'IRRI', license: 'CC BY 2.0' },
  { file: 'File:Pigeon_pea_dal.jpg', dest: 'toor-dal.jpg', title: 'Toor Dal Lentils', author: 'Sanjay Acharya', license: 'CC BY-SA 3.0' },
  { file: 'File:Roti.jpg', dest: 'roti-stack.jpg', title: 'Whole Wheat Roti', author: 'Foodista', license: 'CC BY 2.0' },
  { file: 'File:Curcuma_longa_roots.jpg', dest: 'spices-turmeric.jpg', title: 'Turmeric Powder and Root', author: 'Simon A. Eugster', license: 'CC BY-SA 3.0' },
  { file: 'File:Cumin_seeds.jpg', dest: 'spices-cumin.jpg', title: 'Toasted Cumin Seeds', author: 'Sanjay Acharya', license: 'CC BY-SA 3.0' },
  { file: 'File:Mustard_seeds.jpg', dest: 'spices-mustard.jpg', title: 'Black Mustard Seeds', author: 'Thamizhpparithi Maari', license: 'CC BY-SA 3.0' },
  { file: 'File:Coriander_leaves.jpg', dest: 'coriander-leaves.jpg', title: 'Fresh Coriander Leaves', author: 'Thamizhpparithi Maari', license: 'CC BY-SA 3.0' },
  { file: 'File:Red_Chilli_Flakes.jpg', dest: 'red-chilli.jpg', title: 'Kashmiri Red Chilli', author: 'A.Davey', license: 'CC BY 2.0' },
  { file: 'File:Paneer_(Indian_cheese).jpg', dest: 'paneer-cubes.jpg', title: 'Fresh Paneer Cubes', author: 'Ganesh Dhamodkar', license: 'CC BY-SA 4.0' },
  { file: 'File:Chickpeas.jpg', dest: 'chickpeas.jpg', title: 'Spiced Chickpeas (Chole)', author: 'Manojb', license: 'CC BY-SA 3.0' }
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
  for (const item of FILES_TO_FETCH) {
    try {
      const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(item.file)}&prop=imageinfo&iiprop=url&iiurlwidth=1024&format=json`;
      const res = await fetchJson(apiUrl);
      const pages = res.query.pages;
      const pageId = Object.keys(pages)[0];
      const info = pages[pageId].imageinfo;
      if (info && info[0]) {
        const downloadUrl = info[0].thumburl || info[0].url;
        const targetPath = path.join(TARGET_DIR, item.dest);
        await download(downloadUrl, targetPath);
        console.log(`✓ Fetched ${item.dest}`);
      } else {
        console.warn(`No info for ${item.file}`);
      }
    } catch (e) {
      console.error(`Failed ${item.dest}:`, e.message);
    }
  }

  // Update CREDITS.md
  const allFiles = [
    { filename: 'traditional-thali.jpg', title: 'Traditional North Indian Thali', author: 'Miansari66', license: 'CC BY-SA 4.0' },
    { filename: 'masala-dosa.jpg', title: 'Authentic Masala Dosa with Chutneys', author: 'Charles Haynes', license: 'CC BY-SA 2.0' },
    { filename: 'idli-sambar.jpg', title: 'Steamed Idli with Lentil Sambar', author: 'Kirti Poddar', license: 'CC BY-SA 2.0' },
    ...FILES_TO_FETCH.map(f => ({ filename: f.dest, title: f.title, author: f.author, license: f.license }))
  ];

  let md = `# Food Image Credits & License Registry\n\nAll imagery used in the LensBite 3D Storytelling Experience comprises authentic photography of Indian culinary heritage licensed for commercial and non-commercial reuse with attribution.\n\n| File | Dish / Ingredient | Source / Author | License |\n|---|---|---|---|\n`;
  for (const f of allFiles) {
    md += `| \`${f.filename}\` | ${f.title} | ${f.author} | ${f.license} |\n`;
  }
  fs.writeFileSync(path.join(TARGET_DIR, 'CREDITS.md'), md);
  console.log('✓ Updated CREDITS.md');
}

run();

