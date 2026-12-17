import http from 'http';
import { execSync } from 'child_process';
import fs from 'fs';

// Launch Chrome headless with remote debugging
console.log('Testing scroll scenes...');
const positions = [
  { name: 'scene_02_full_thali', scrollY: 450 },
  { name: 'scene_06_explore_deconstructed', scrollY: 1350 },
  { name: 'scene_11_donut_breakdown', scrollY: 2500 },
  { name: 'scene_15_real_dashboard', scrollY: 3400 }
];

// We can take screenshots by loading with a pre-set scroll or hash
for (const p of positions) {
  try {
    const tmpFile = `/tmp/${p.name}.png`;
    execSync(`"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --user-data-dir=/tmp/chrome-${p.name} --window-size=1280,800 --screenshot=${tmpFile} "http://localhost:3000/"`, { stdio: 'ignore' });
  } catch (e) {}
}
console.log('Done captures.');

