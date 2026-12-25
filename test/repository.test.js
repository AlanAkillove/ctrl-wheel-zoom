'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { test } = require('node:test');
const assert = require('node:assert/strict');

const ROOT = path.resolve(__dirname, '..');

function readFile(file) {
  return fs.readFileSync(path.join(ROOT, file), 'utf8');
}

function readJson(file) {
  return JSON.parse(readFile(file));
}

test('manifest.json and versions.json are consistent and keep plugin identity', () => {
  const manifest = readJson('manifest.json');
  const versions = readJson('versions.json');

  assert.equal(manifest.id, 'ctrl-wheel-zoom');
  assert.equal(manifest.name, 'Ctrl Wheel Zoom');
  assert.equal(manifest.isDesktopOnly, true);
  assert.equal(manifest.author, 'Jianqiu Zheng');
  assert.equal(manifest.authorUrl, 'https://github.com/AlanAkillove');
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.match(manifest.description, /\bpersonal\b/i);
  assert.ok(manifest.description.endsWith('.'));
  assert.ok(manifest.description.length <= 250);

  assert.equal(versions[manifest.version], manifest.minAppVersion);

  const [major, minor] = manifest.minAppVersion.split('.').map(Number);
  assert.ok(
    major > 1 || (major === 1 && minor >= 4),
    'minAppVersion should be at least 1.4.0'
  );
  assert.match(readFile('LICENSE'), /^MIT License/);
});

test('README files describe a personal tool without overselling or unavailable links', () => {
  const files = ['README.md', 'README_zh.md'];

  files.forEach(file => {
    const text = readFile(file);
    assert.ok(text.includes('# Ctrl Wheel Zoom'), `${file} lost the plugin title`);
    assert.ok(text.includes('MIT License'), `${file} lost the MIT license note`);
    assert.ok(text.includes('main.js') && text.includes('manifest.json'), `${file} lost install files`);
    assert.ok(text.includes('personal') || text.includes('自用'), `${file} should state its personal-tool positioning`);
    assert.ok(
      !text.includes('A powerful zoom plugin') && !text.includes('强大的 Obsidian 缩放插件'),
      `${file} still uses exaggerated marketing copy`
    );
    assert.ok(
      !text.includes('consider giving it a') && !text.includes('请给个 ⭐ Star'),
      `${file} still contains the star call-to-action`
    );
    assert.ok(
      !text.includes('community-plugin-stats.json') && !text.includes('obsidian.md/plugins?id=ctrl-wheel-zoom'),
      `${file} still contains the invalid community download badge`
    );
    assert.ok(
      !text.includes('github.com/AlanAkillove/ctrl-wheel-zoom/releases'),
      `${file} still points users to releases that do not exist yet`
    );
  });

  assert.ok(readFile('README.md').includes('Settings → Hotkeys'));
  assert.ok(readFile('README_zh.md').includes('设置 → 快捷键'));
});
