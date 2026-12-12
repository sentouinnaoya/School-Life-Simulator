import path from 'node:path';
import { PixelCanvas } from '../lib/PixelCanvas';

export function generateItemIcons(assetsRoot: string): void {
  const dir = path.join(assetsRoot, 'items');

  // 1. Egg Salad Sandwich
  {
    const c = new PixelCanvas(16, 16);
    c.rect(2, 5, 12, 8, '#C88D55');
    c.rect(3, 4, 10, 8, '#F7EFE2');
    c.rect(3, 8, 10, 3, '#F6D66B');
    c.rect(4, 7, 8, 1, '#6FCF6A');
    c.rect(3, 11, 10, 2, '#E5CFAF');
    c.outline(() => '#2B3652');
    c.savePNG(path.join(dir, 'sandwich.png'));
  }

  // 2. Strawberry Milk
  {
    const c = new PixelCanvas(16, 16);
    c.rect(5, 2, 6, 3, '#EE8FA3');
    c.rect(4, 5, 8, 9, '#FFF6EC');
    c.rect(4, 8, 8, 4, '#F5B5C3');
    c.px(7, 9, '#D2434E');
    c.px(8, 10, '#D2434E');
    c.px(7, 8, '#6FCF6A');
    c.outline(() => '#2B3652');
    c.savePNG(path.join(dir, 'milk.png'));
  }

  // 3. Melon Bread
  {
    const c = new PixelCanvas(16, 16);
    c.ellipse(8, 9, 6, 4.5, '#E2A858');
    c.ellipse(8, 8, 5, 3.5, '#F2C572');
    c.line(5, 6, 11, 11, '#C5863D');
    c.line(11, 6, 5, 11, '#C5863D');
    c.outline(() => '#2B3652');
    c.savePNG(path.join(dir, 'melon_bread.png'));
  }

  // 4. Study Guide Textbook
  {
    const c = new PixelCanvas(16, 16);
    c.rect(3, 2, 10, 12, '#2F5D4A');
    c.rect(3, 2, 2, 12, '#1F4234');
    c.rect(5, 3, 7, 10, '#3D7860');
    c.rect(6, 5, 5, 2, '#FFF6EC');
    c.rect(6, 9, 5, 1, '#E2B85C');
    c.rect(4, 13, 9, 1, '#FFF6EC');
    c.outline(() => '#2B3652');
    c.savePNG(path.join(dir, 'textbook.png'));
  }

  // 5. Class Notebook
  {
    const c = new PixelCanvas(16, 16);
    c.rect(3, 2, 10, 12, '#5E85B8');
    c.rect(4, 3, 8, 10, '#78A1D4');
    c.rect(6, 5, 4, 3, '#FFF6EC');
    for (const y of [4, 7, 10]) {
      c.rect(2, y, 2, 1, '#2B3652');
    }
    c.outline(() => '#2B3652');
    c.savePNG(path.join(dir, 'notebook.png'));
  }

  // 6. Sakura Cookie Box (Gift)
  {
    const c = new PixelCanvas(16, 16);
    c.rect(3, 5, 10, 9, '#F7CBD4');
    c.rect(2, 4, 12, 3, '#EE8FA3');
    c.rect(7, 4, 2, 10, '#D2434E');
    c.rect(3, 8, 10, 2, '#D2434E');
    c.rect(5, 2, 2, 2, '#D2434E');
    c.rect(9, 2, 2, 2, '#D2434E');
    c.px(7, 3, '#E2B85C');
    c.outline(() => '#2B3652');
    c.savePNG(path.join(dir, 'gift_cookies.png'));
  }

  console.log('Generated 6 pixel-art item icons in public/assets/items/');
}
