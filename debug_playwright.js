const { chromium } = require('playwright');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  
  page.on('pageerror', (err) => {
    console.error('PAGE ERROR IN BROWSER:', err.stack || err.message);
  });
  
  page.on('console', (msg) => {
    console.log(`[CONSOLE ${msg.type().toUpperCase()}]:`, msg.text());
  });

  try {
    console.log('Navigating to http://localhost:3000...');
    await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
    
    // Check initial language toggle button text
    const desktopLangBtn = page.locator('nav button:has-text("Español"), nav button:has-text("English")').first();
    const initialText = await desktopLangBtn.innerText();
    console.log('Initial desktop language toggle button text:', initialText);
    
    // Check initial hero text
    const initialHero = await page.locator('h1').innerText();
    console.log('Initial Hero text:', initialHero);

    // Click the language toggle button
    console.log('Clicking language toggle button...');
    await desktopLangBtn.click();
    await page.waitForTimeout(1000);
    
    // Check button text after click
    const postText = await desktopLangBtn.innerText();
    console.log('Post-click desktop language toggle button text:', postText);
    
    // Check hero text after click
    const postHero = await page.locator('h1').innerText();
    console.log('Post-click Hero text:', postHero);

    // Check trade selector buttons
    console.log('Initial trade selected: HVAC');
    const initialTradeDesc = await page.locator('h4.text-xl').innerText();
    console.log('Initial active trade:', initialTradeDesc);
    
    // Click Plumber button
    console.log('Clicking Plumber button...');
    const plumberBtn = page.locator('button:has-text("PLUMBER"), button:has-text("PLOMERÍA")').first();
    await plumberBtn.click();
    await page.waitForTimeout(1000);
    
    const postTradeDesc = await page.locator('h4.text-xl').innerText();
    console.log('Post-click active trade:', postTradeDesc);

  } catch (err) {
    console.error('ERROR DURING RUN:', err);
  } finally {
    await browser.close();
    console.log('Playwright run completed.');
  }
})();
