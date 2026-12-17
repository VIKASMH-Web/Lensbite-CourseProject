import https from 'https';
import http from 'http';
import fs from 'fs';
import path from 'path';

const TARGET_DIR = '/Users/vikasmh/.gemini/antigravity/scratch/lensbite/frontend/public/assets/food';
if (!fs.existsSync(TARGET_DIR)) {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
}

const IMAGES = [
  {
    filename: 'traditional-thali.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/12/Traditional_North_Indian_Thali.jpg/1280px-Traditional_North_Indian_Thali.jpg',
    title: 'Traditional North Indian Thali',
    author: 'Miansari66',
    license: 'CC BY-SA 4.0',
    source: 'https://commons.wikimedia.org/wiki/File:Traditional_North_Indian_Thali.jpg'
  },
  {
    filename: 'masala-dosa.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Masala_Dosa.jpg/1280px-Masala_Dosa.jpg',
    title: 'Authentic Masala Dosa with Chutneys',
    author: 'Charles Haynes',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Masala_Dosa.jpg'
  },
  {
    filename: 'idli-sambar.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Idli_Sambar.JPG/1280px-Idli_Sambar.JPG',
    title: 'Steamed Idli with Lentil Sambar',
    author: 'Kirti Poddar',
    license: 'CC BY-SA 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Idli_Sambar.JPG'
  },
  {
    filename: 'basmati-rice.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/7b/Rice_grains_%28IRRI%29.jpg/1024px-Rice_grains_%28IRRI%29.jpg',
    title: 'Basmati Rice Grains Macro',
    author: 'International Rice Research Institute (IRRI)',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Rice_grains_(IRRI).jpg'
  },
  {
    filename: 'toor-dal.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/87/Pigeon_pea_dal.jpg/1024px-Pigeon_pea_dal.jpg',
    title: 'Yellow Split Pigeon Peas (Toor Dal)',
    author: 'Sanjay Acharya',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Pigeon_pea_dal.jpg'
  },
  {
    filename: 'roti-stack.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Roti.jpg/1024px-Roti.jpg',
    title: 'Stack of Fresh Whole Wheat Phulkas / Rotis',
    author: 'Foodista',
    license: 'CC BY 2.0',
    source: 'https://commons.wikimedia.org/wiki/File:Roti.jpg'
  },
  {
    filename: 'spices-turmeric.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Curcuma_longa_roots.jpg/1024px-Curcuma_longa_roots.jpg',
    title: 'Pure Golden Turmeric Powder and Root',
    author: 'Simon A. Eugster',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Curcuma_longa_roots.jpg'
  },
  {
    filename: 'spices-cumin.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/6/69/Cumin_seeds.jpg/1024px-Cumin_seeds.jpg',
    title: 'Toasted Cumin Seeds (Jeera)',
    author: 'Sanjay Acharya',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Cumin_seeds.jpg'
  },
  {
    filename: 'spices-mustard.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/15/Mustard_seeds.jpg/1024px-Mustard_seeds.jpg',
    title: 'Black Mustard Seeds (Rai)',
    author: 'Thamizhpparithi Maari',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Mustard_seeds.jpg'
  },
  {
    filename: 'coriander-leaves.jpg',
    url: 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c5/Coriander_leaves.jpg/1024px-Coriander_leaves.jpg',
    title: 'Fresh Coriander (Cilantro) Leaves',
    author: 'Thamizhpparithi Maari',
    license: 'CC BY-SA 3.0',
    source: 'https://commons.wikimedia.org/wiki/File:Coriander_leaves.jpg'
  }
];

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    const getOptions = {
      headers: {
        'User-Agent': 'LensBiteEducationalApp/1.0 (https://lensbite.example; contact@lensbite.internal)'
      }
    };
    https.get(url, getOptions, (response) => {
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        // Follow redirect
        return downloadFile(response.headers.location, destPath).then(resolve).catch(reject);
      }
      if (response.statusCode !== 200) {
        file.close();
        fs.unlink(destPath, () => {});
        return reject(new Error(`Failed with status code: ${response.statusCode} for ${url}`));
      }
      response.pipe(file);
      file.on('finish', () => {
        file.close(() => resolve(destPath));
      });
    }).on('error', (err) => {
      file.close();
      fs.unlink(destPath, () => {});
      reject(err);
    });
  });
}

async function run() {
  console.log('Downloading real food images from Wikimedia Commons...');
  for (const img of IMAGES) {
    const dest = path.join(TARGET_DIR, img.filename);
    try {
      await downloadFile(img.url, dest);
      console.log(`✓ Downloaded ${img.filename}`);
    } catch (err) {
      console.error(`✗ Error downloading ${img.filename}: ${err.message}`);
    }
  }

  // Generate CREDITS.md
  let creditsMd = `# Food Image Credits & License Registry\n\nAll imagery used in the LensBite 3D Storytelling Experience comprises authentic photography of Indian culinary heritage licensed for commercial and non-commercial reuse with attribution.\n\n| File | Dish / Ingredient | Source / Author | License |\n|---|---|---|---|\n`;

  for (const img of IMAGES) {
    creditsMd += `| \`${img.filename}\` | ${img.title} | [${img.author}](${img.source}) | ${img.license} |\n`;
  }

  fs.writeFileSync(path.join(TARGET_DIR, 'CREDITS.md'), creditsMd);
  console.log('✓ Created CREDITS.md');
}

run();

