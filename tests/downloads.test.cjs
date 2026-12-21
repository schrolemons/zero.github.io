const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { load } = require('cheerio');

// Run after hexo generate. Pass a publication directory to check a release snapshot.
const root = path.resolve(__dirname, '..', process.env.SITE_DIR || 'public');
test('both core pages link to the six published PDFs and online questionnaire', () => {
  const files = fs.readdirSync(path.join(root, 'download')).filter(name => name.endsWith('.pdf'));
  for (const page of ['core/index.html', 'posts/core.html']) {
    const $ = load(fs.readFileSync(path.join(root, page), 'utf8'));
    const links = $('.post-body a').toArray().map(a => decodeURIComponent($(a).attr('href')));
    const downloads = links.filter(link => link.startsWith('/download/'));
    assert.equal(downloads.length, 6, page);
    assert.equal(new Set(downloads).size, 6, page);
    for (const link of downloads) {
      assert.ok(files.includes(link.slice('/download/'.length)), page + ' → ' + link);
    }
    assert.ok(links.includes('/cogn/'), page);
    assert.ok(fs.existsSync(path.join(root, 'cogn/index.html')));
  }
});
