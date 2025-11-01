/**
 * Simple icon generator using Canvas
 * Creates placeholder icons with "B$" logo
 * Run: node scripts/generate-icons.js
 */

const fs = require('fs');
const path = require('path');

// If Canvas is installed, use it. Otherwise, provide instructions.
try {
  const { createCanvas } = require('canvas');
  
  const sizes = [72, 96, 128, 144, 152, 192, 384, 512];
  const iconsDir = path.join(__dirname, '../public/icons');
  
  // Create icons directory if it doesn't exist
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }
  
  console.log('?? Generating icons...\n');
  
  sizes.forEach(size => {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');
    
    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#9D4EDD');
    gradient.addColorStop(1, '#6E44FF');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    
    // Text
    const fontSize = size * 0.5;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.fillStyle = '#00FF41';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('B$', size / 2, size / 2);
    
    // Save
    const buffer = canvas.toBuffer('image/png');
    const filename = path.join(iconsDir, `icon-${size}.png`);
    fs.writeFileSync(filename, buffer);
    
    console.log(`? Created icon-${size}.png`);
  });
  
  console.log('\n?? All icons generated successfully!');
  console.log('?? Location: /public/icons/\n');
  
} catch (error) {
  console.log('?? Canvas module not installed. Installing...\n');
  console.log('Run this command:\n');
  console.log('  npm install canvas\n');
  console.log('Then run again:\n');
  console.log('  node scripts/generate-icons.js\n');
  console.log('Alternative: Use online generator at https://icon.kitchen/\n');
}
