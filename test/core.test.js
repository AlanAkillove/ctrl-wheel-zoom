'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');

const {
  setupPlugin,
  createPopoutWindow,
  makeLeaf,
  dispatchWheel,
  dispatchDoubleClick
} = require('./helpers');

function withFakeNow(t, start = 1000000) {
  const realNow = Date.now;
  let now = start;
  Date.now = () => now;
  t.after(() => { Date.now = realNow; });
  return {
    advance(ms) { now += ms; }
  };
}

function getCommand(plugin, id) {
  const command = plugin._commands.find(cmd => cmd.id === id);
  assert.ok(command, `missing command: ${id}`);
  return command;
}

test('zoom applies to one top-level container per markdown leaf instead of nested selectors', async t => {
  const ctx = await setupPlugin({
    leafSpecs: [{ path: 'source.md', mode: 'source' }]
  });
  t.after(() => ctx.cleanup());
  const els = ctx.leaves[0].els;

  ctx.plugin.setZoom(1.5);

  assert.equal(els.cmScroller.style.getPropertyValue('zoom'), '1.5');
  assert.equal(els.cmScroller.style.getPropertyValue('transition'), 'zoom 150ms ease-out');

  const untouched = [
    els.sourceView, els.cmEditor, els.cmContent, els.cmLine, els.cmImg,
    els.readingView, els.preview, els.sizer, els.pusher, els.p,
    els.previewImg, els.embed, els.embedPreview, els.embedP, els.pdfEmbed,
    els.excalidrawWrapper
  ];
  untouched.forEach(el => {
    assert.equal(el.style.getPropertyValue('zoom'), '', 'unexpected zoom on nested element');
    assert.equal(el.style.getPropertyValue('transition'), '', 'unexpected transition on nested element');
  });
});

test('reading mode zooms only the top-level preview container', async t => {
  const ctx = await setupPlugin({
    leafSpecs: [{ path: 'reading.md', mode: 'preview' }]
  });
  t.after(() => ctx.cleanup());
  const els = ctx.leaves[0].els;

  ctx.plugin.setZoom(1.25);

  assert.equal(els.preview.style.getPropertyValue('zoom'), '1.25');
  [els.readingView, els.sizer, els.pusher, els.p, els.h1, els.li, els.previewImg,
    els.embed, els.embedPreview, els.embedP, els.cmScroller, els.sourceView].forEach(el => {
    assert.equal(el.style.getPropertyValue('zoom'), '');
  });
});

test('switching editor/reading mode moves zoom to the new container and restores the old one', async t => {
  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [{ path: 'note.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());
  const built = ctx.leaves[0];
  const els = built.els;

  ctx.plugin.setZoom(1.5);
  assert.equal(els.cmScroller.style.getPropertyValue('zoom'), '1.5');
  assert.equal(els.preview.style.getPropertyValue('zoom'), '');

  els.sourceView.remove();
  built.leaf.view.getMode = () => 'preview';
  ctx.workspace.trigger('layout-change');

  assert.equal(els.cmScroller.style.getPropertyValue('zoom'), '');
  assert.equal(els.cmScroller.style.getPropertyValue('transition'), '');
  assert.equal(els.preview.style.getPropertyValue('zoom'), '1.5');
});

test('global zoom affects markdown leaves only and never writes to non-markdown views', async t => {
  const ctx = await setupPlugin({
    leafSpecs: [
      { path: 'a.md', mode: 'source', active: true },
      { path: 'b.md', mode: 'preview' },
      { path: 'board.canvas', type: 'canvas' }
    ]
  });
  t.after(() => ctx.cleanup());
  const [a, b, canvas] = ctx.leaves;

  ctx.plugin.setZoom(1.25);

  assert.equal(a.els.cmScroller.style.getPropertyValue('zoom'), '1.25');
  assert.equal(a.els.preview.style.getPropertyValue('zoom'), '');
  assert.equal(b.els.preview.style.getPropertyValue('zoom'), '1.25');
  assert.equal(b.els.cmScroller.style.getPropertyValue('zoom'), '');

  [canvas.els.leafContent, canvas.els.viewContent, canvas.els.wrapper,
    canvas.els.canvasNode, canvas.els.cardPreview].forEach(el => {
    assert.equal(el.style.getPropertyValue('zoom'), '');
  });
});

test('independent zoom only affects the target leaf and remembers per-leaf values', async t => {
  const ctx = await setupPlugin({
    savedData: { independentZoom: true, showNotice: false },
    leafSpecs: [
      { path: 'a.md', mode: 'source', active: true },
      { path: 'b.md', mode: 'preview' },
      { path: 'board.canvas', type: 'canvas' }
    ]
  });
  t.after(() => ctx.cleanup());
  const [a, b, canvas] = ctx.leaves;
  const [aLeaf, bLeaf, canvasLeaf] = ctx.workspace.leaves;

  ctx.plugin.setZoom(1.5, true, aLeaf);
  assert.equal(a.els.cmScroller.style.getPropertyValue('zoom'), '1.5');
  assert.equal(b.els.preview.style.getPropertyValue('zoom'), '');
  assert.equal(canvas.els.leafContent.style.getPropertyValue('zoom'), '');

  ctx.workspace.setActiveLeaf(bLeaf);
  assert.equal(ctx.plugin.zoomLevel, 1);
  assert.equal(b.els.preview.style.getPropertyValue('zoom'), '');

  const event = dispatchWheel(ctx.mainWindow, b.els.p, { deltaY: -100 });
  assert.equal(event.defaultPrevented, true);
  assert.equal(b.els.preview.style.getPropertyValue('zoom'), '1.1');
  assert.equal(a.els.cmScroller.style.getPropertyValue('zoom'), '1.5');
  assert.equal(ctx.plugin.settings.leafZoomLevels['a.md'], 1.5);
  assert.equal(ctx.plugin.settings.leafZoomLevels['b.md'], 1.1);

  ctx.workspace.setActiveLeaf(aLeaf);
  assert.equal(ctx.plugin.zoomLevel, 1.5);
  ctx.workspace.setActiveLeaf(canvasLeaf);
  assert.equal(ctx.plugin.zoomLevel, 1);
  assert.equal(canvas.els.leafContent.style.getPropertyValue('zoom'), '');
});

test('wheel in an independent pane zooms the pane under the pointer', async t => {
  const ctx = await setupPlugin({
    savedData: { independentZoom: true, showNotice: false },
    leafSpecs: [
      { path: 'a.md', mode: 'source', active: true },
      { path: 'b.md', mode: 'preview' }
    ]
  });
  t.after(() => ctx.cleanup());
  const [a, b] = ctx.leaves;

  const event = dispatchWheel(ctx.mainWindow, b.els.p, { deltaY: -100 });

  assert.equal(event.defaultPrevented, true);
  assert.equal(b.els.preview.style.getPropertyValue('zoom'), '1.1');
  assert.equal(a.els.cmScroller.style.getPropertyValue('zoom'), '');
});

test('unload restores only styles modified by the plugin and preserves unrelated inline styles', async t => {
  const ctx = await setupPlugin({
    leafSpecs: [{ path: 'note.md', mode: 'source' }]
  });
  const els = ctx.leaves[0].els;
  const doc = ctx.mainWindow.document;

  els.cmScroller.style.setProperty('zoom', '0.9');
  els.cmScroller.style.setProperty('font-size', '15px');
  els.cmScroller.style.setProperty('transition', 'opacity 2s linear');
  els.cmScroller.style.setProperty('color', 'rgb(1, 2, 3)');
  els.cmContent.style.setProperty('zoom', '0.8');
  els.p.style.setProperty('font-size', '13px');
  els.p.style.setProperty('transform', 'rotate(1deg)');

  const foreign = doc.createElement('div');
  foreign.className = 'markdown-preview-view';
  foreign.style.setProperty('zoom', '0.7');
  foreign.style.setProperty('font-size', '12px');
  foreign.style.setProperty('transition', 'opacity 3s linear');
  doc.body.appendChild(foreign);

  ctx.plugin.setZoom(1.5);
  assert.equal(els.cmScroller.style.getPropertyValue('zoom'), '1.5');
  assert.equal(els.cmScroller.style.getPropertyValue('font-size'), '15px');
  assert.equal(els.cmScroller.style.getPropertyValue('transition'), 'zoom 150ms ease-out');

  await ctx.cleanup();

  assert.equal(els.cmScroller.style.getPropertyValue('zoom'), '0.9');
  assert.equal(els.cmScroller.style.getPropertyValue('font-size'), '15px');
  assert.equal(els.cmScroller.style.getPropertyValue('transition'), 'opacity 2s linear');
  assert.equal(els.cmScroller.style.getPropertyValue('color'), 'rgb(1, 2, 3)');
  assert.equal(els.cmContent.style.getPropertyValue('zoom'), '0.8');
  assert.equal(els.p.style.getPropertyValue('font-size'), '13px');
  assert.equal(els.p.style.getPropertyValue('transform'), 'rotate(1deg)');
  assert.equal(foreign.style.getPropertyValue('zoom'), '0.7');
  assert.equal(foreign.style.getPropertyValue('font-size'), '12px');
  assert.equal(foreign.style.getPropertyValue('transition'), 'opacity 3s linear');
});

test('font-size mode writes one font-size to the zoom container and leaves nested elements alone', async t => {
  const ctx = await setupPlugin({
    savedData: { useFontSize: true, baseFontSize: 16, showNotice: false },
    leafSpecs: [
      { path: 'source.md', mode: 'source', active: true },
      { path: 'reading.md', mode: 'preview' }
    ]
  });
  t.after(() => ctx.cleanup());
  const [source, reading] = ctx.leaves;

  ctx.plugin.setZoom(1.5);

  assert.equal(source.els.cmScroller.style.getPropertyValue('font-size'), '24px');
  assert.equal(source.els.cmScroller.style.getPropertyValue('transition'), 'font-size 150ms ease-out');
  assert.equal(source.els.cmScroller.style.getPropertyValue('zoom'), '');

  [
    source.els.sourceView, source.els.cmEditor, source.els.cmContent, source.els.cmLine,
    source.els.p, source.els.h1, source.els.li, source.els.preview, source.els.embedPreview
  ].forEach(el => {
    assert.equal(el.style.getPropertyValue('font-size'), '');
    assert.equal(el.style.getPropertyValue('transform'), '');
  });

  assert.equal(reading.els.preview.style.getPropertyValue('font-size'), '24px');
  assert.equal(reading.els.preview.style.getPropertyValue('zoom'), '');
  [reading.els.sizer, reading.els.p, reading.els.h1, reading.els.li, reading.els.embedPreview,
    reading.els.previewImg, reading.els.embed].forEach(el => {
    assert.equal(el.style.getPropertyValue('font-size'), '');
    assert.equal(el.style.getPropertyValue('transform'), '');
    assert.equal(el.style.getPropertyValue('transform-origin'), '');
  });

  ctx.plugin.settings.useFontSize = false;
  ctx.plugin.refreshZoomDisplay();

  assert.equal(source.els.cmScroller.style.getPropertyValue('font-size'), '');
  assert.equal(source.els.cmScroller.style.getPropertyValue('transition'), 'zoom 150ms ease-out');
  assert.equal(source.els.cmScroller.style.getPropertyValue('zoom'), '1.5');
  assert.equal(reading.els.preview.style.getPropertyValue('font-size'), '');
  assert.equal(reading.els.preview.style.getPropertyValue('zoom'), '1.5');
});

test('commands register without default hotkeys and keep zoom, lock, presets and reset working', async t => {
  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [{ path: 'note.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());

  const ids = ctx.plugin._commands.map(cmd => cmd.id);
  ['reset-zoom', 'zoom-in', 'zoom-out', 'toggle-lock', 'undo-zoom', 'redo-zoom',
    'cycle-presets', 'preset-1'].forEach(id => assert.ok(ids.includes(id), `missing ${id}`));
  ctx.plugin._commands.forEach(cmd => {
    assert.equal(cmd.hotkeys, undefined, `${cmd.id} should not define default hotkeys`);
  });

  getCommand(ctx.plugin, 'zoom-in').callback();
  assert.equal(ctx.plugin.zoomLevel, 1.1);
  getCommand(ctx.plugin, 'preset-4').callback();
  assert.equal(ctx.plugin.zoomLevel, 1.5);
  getCommand(ctx.plugin, 'cycle-presets').callback();
  assert.equal(ctx.plugin.zoomLevel, 0.75);

  ctx.plugin.settings.zoomLocked = true;
  getCommand(ctx.plugin, 'zoom-in').callback();
  assert.equal(ctx.plugin.zoomLevel, 0.75);

  getCommand(ctx.plugin, 'reset-zoom').callback();
  assert.equal(ctx.plugin.zoomLevel, 1);
  assert.equal(ctx.leaves[0].els.cmScroller.style.getPropertyValue('zoom'), '');
});

test('undo and redo walk zoom history in both directions', async t => {
  const ctx = await setupPlugin({
    savedData: { showNotice: true },
    leafSpecs: [{ path: 'note.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());
  const target = ctx.leaves[0].els.cmScroller;

  getCommand(ctx.plugin, 'zoom-in').callback();
  getCommand(ctx.plugin, 'zoom-in').callback();
  assert.equal(ctx.plugin.zoomLevel, 1.2);
  assert.equal(target.style.getPropertyValue('zoom'), '1.2');

  ctx.plugin.undoZoom();
  assert.equal(ctx.plugin.zoomLevel, 1.1);
  assert.equal(target.style.getPropertyValue('zoom'), '1.1');

  ctx.plugin.redoZoom();
  assert.equal(ctx.plugin.zoomLevel, 1.2);
  assert.equal(target.style.getPropertyValue('zoom'), '1.2');

  ctx.plugin.undoZoom();
  ctx.plugin.undoZoom();
  assert.equal(ctx.plugin.zoomLevel, 1);
  assert.equal(target.style.getPropertyValue('zoom'), '');

  ctx.plugin.undoZoom();
  assert.ok(ctx.obsidian.notices.includes('No zoom to undo'));

  ctx.plugin.redoZoom();
  assert.equal(ctx.plugin.zoomLevel, 1.1);
  assert.equal(target.style.getPropertyValue('zoom'), '1.1');
});

test('double-click reset works, respects modifiers and can be disabled', async t => {
  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [{ path: 'note.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());
  const els = ctx.leaves[0].els;

  ctx.plugin.setZoom(1.5);
  dispatchDoubleClick(ctx.mainWindow, els.cmLine, { ctrlKey: true });
  assert.equal(ctx.plugin.zoomLevel, 1.5);

  dispatchDoubleClick(ctx.mainWindow, els.cmLine);
  assert.equal(ctx.plugin.zoomLevel, 1);

  ctx.plugin.setZoom(1.5);
  ctx.plugin.settings.doubleClickReset = false;
  dispatchDoubleClick(ctx.mainWindow, els.cmLine);
  assert.equal(ctx.plugin.zoomLevel, 1.5);
});

test('auto zoom rules still apply for folder, tag and canvas file types', async t => {
  const ctx = await setupPlugin({
    savedData: {
      showNotice: false,
      enableAutoZoom: true,
      autoZoomRules: [
        { type: 'folder', pattern: 'Templates/', zoom: 0.9 },
        { type: 'tag', pattern: 'presentation', zoom: 1.5 },
        { type: 'fileType', pattern: 'canvas', zoom: 0.8 }
      ]
    },
    fileCaches: {
      'deck.md': { frontmatter: { tags: ['presentation'] } }
    },
    leafSpecs: [
      { path: 'Templates/daily.md', mode: 'source', active: true },
      { path: 'deck.md', mode: 'preview' },
      { path: 'board.canvas', type: 'canvas' }
    ]
  });
  t.after(() => ctx.cleanup());
  const [tpl, deck, board] = ctx.leaves;
  const [tplLeaf, deckLeaf, boardLeaf] = ctx.workspace.leaves;

  ctx.workspace.setActiveLeaf(tplLeaf);
  assert.equal(ctx.plugin.zoomLevel, 0.9);
  assert.equal(tpl.els.cmScroller.style.getPropertyValue('zoom'), '0.9');

  ctx.workspace.setActiveLeaf(deckLeaf);
  assert.equal(ctx.plugin.zoomLevel, 1.5);
  assert.equal(deck.els.preview.style.getPropertyValue('zoom'), '1.5');

  ctx.workspace.setActiveLeaf(boardLeaf);
  assert.equal(ctx.plugin.zoomLevel, 0.8);
  assert.equal(board.els.leafContent.style.getPropertyValue('zoom'), '0.8');
  assert.equal(board.els.wrapper.style.getPropertyValue('zoom'), '');
});

test('wheel requires Ctrl, ignores non-markdown chrome and locks zoom when enabled', async t => {
  withFakeNow(t, 2000000);
  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [
      { path: 'note.md', mode: 'source', active: true },
      { path: 'board.canvas', type: 'canvas' }
    ]
  });
  t.after(() => ctx.cleanup());
  const [note, board] = ctx.leaves;

  const plainWheel = dispatchWheel(ctx.mainWindow, note.els.cmLine, { ctrlKey: false, deltaY: -100 });
  assert.equal(plainWheel.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1);

  const headerWheel = dispatchWheel(ctx.mainWindow, note.els.leafContent, { deltaY: -100 });
  assert.equal(headerWheel.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1);

  const canvasWheel = dispatchWheel(ctx.mainWindow, board.els.canvasNode, { deltaY: -100 });
  assert.equal(canvasWheel.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1);

  const pdfWheel = dispatchWheel(ctx.mainWindow, note.els.pdfTarget, { deltaY: -100 });
  assert.equal(pdfWheel.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1);

  const exWheel = dispatchWheel(ctx.mainWindow, note.els.excalidrawInner, { deltaY: -100 });
  assert.equal(exWheel.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1);

  ctx.plugin.settings.zoomLocked = true;
  const lockedWheel = dispatchWheel(ctx.mainWindow, note.els.cmLine, { deltaY: -100 });
  assert.equal(lockedWheel.defaultPrevented, true);
  assert.equal(ctx.plugin.zoomLevel, 1);
  assert.equal(note.els.cmScroller.style.getPropertyValue('zoom'), '');
});

test('wheel normalizes deltaMode, caps huge deltas and accumulates trackpad pinch gestures', async t => {
  const clock = withFakeNow(t, 3000000);
  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [{ path: 'note.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());
  const target = ctx.leaves[0].els.cmScroller;

  assert.equal(ctx.plugin.normalizeWheelSteps({ deltaY: -100, deltaMode: 0 }), 1);
  assert.equal(ctx.plugin.normalizeWheelSteps({ deltaY: -3, deltaMode: 1 }), 1);
  assert.equal(ctx.plugin.normalizeWheelSteps({ deltaY: -1, deltaMode: 2 }), 1);
  assert.equal(ctx.plugin.normalizeWheelSteps({ deltaY: -10, deltaMode: 0 }), 0.1);
  assert.equal(ctx.plugin.normalizeWheelSteps({ deltaY: -1000, deltaMode: 0 }), 3);
  assert.equal(ctx.plugin.normalizeWheelSteps({ deltaY: 1000, deltaMode: 0 }), -3);

  // A tiny pixel delta behaves like a trackpad pinch: fractional change, no full-step jump.
  dispatchWheel(ctx.mainWindow, ctx.leaves[0].els.cmLine, { deltaY: -10, deltaMode: 0 });
  assert.equal(target.style.getPropertyValue('zoom'), '1.01');

  // Nine more tiny events in the same gesture accumulate to one full step from the gesture base.
  for (let i = 0; i < 9; i += 1) {
    dispatchWheel(ctx.mainWindow, ctx.leaves[0].els.cmLine, { deltaY: -10, deltaMode: 0 });
  }
  assert.equal(target.style.getPropertyValue('zoom'), '1.1');
  assert.deepEqual(ctx.plugin.settings.zoomHistory, [1, 1.1]);

  // A new gesture starts after the timeout and uses the current zoom as its base.
  clock.advance(300);
  dispatchWheel(ctx.mainWindow, ctx.leaves[0].els.cmLine, { deltaY: -3, deltaMode: 1 });
  assert.equal(target.style.getPropertyValue('zoom'), '1.2');
  assert.deepEqual(ctx.plugin.settings.zoomHistory, [1, 1.1, 1.2]);

  // Huge deltas are capped at three steps per event.
  clock.advance(300);
  dispatchWheel(ctx.mainWindow, ctx.leaves[0].els.cmLine, { deltaY: -1000, deltaMode: 0 });
  assert.equal(target.style.getPropertyValue('zoom'), '1.5');
});

test('wheel zoom keeps the point under the cursor anchored', async t => {
  const clock = withFakeNow(t, 4000000);
  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [{ path: 'note.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());
  const els = ctx.leaves[0].els;

  els.cmScroller.getBoundingClientRect = () => ({
    top: 100, left: 0, right: 600, bottom: 600, width: 600, height: 500
  });
  els.cmScroller.scrollTop = 500;

  dispatchWheel(ctx.mainWindow, els.cmLine, { deltaY: -100, clientY: 300 });
  const expected = 500 + 200 / 1 - 200 / 1.1;
  assert.ok(Math.abs(els.cmScroller.scrollTop - expected) < 0.001,
    `expected ${expected}, got ${els.cmScroller.scrollTop}`);

  clock.advance(300);
  dispatchWheel(ctx.mainWindow, els.cmLine, { deltaY: -100, clientY: 300 });
  const expected2 = 500 + 200 / 1 - 200 / 1.2;
  assert.ok(Math.abs(els.cmScroller.scrollTop - expected2) < 0.001,
    `expected ${expected2}, got ${els.cmScroller.scrollTop}`);
});

test('pop-out windows receive wheel and double-click handlers and are cleaned up on unload', async t => {
  withFakeNow(t, 5000000);
  const popoutDom = createPopoutWindow();
  t.after(() => popoutDom.window.close());
  const popoutWin = popoutDom.window;

  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [{ path: 'main.md', mode: 'source', active: true }]
  });
  const popBuilt = makeLeaf(popoutWin, { path: 'popout.md', mode: 'source' });
  ctx.workspace.addLeaf(popBuilt.leaf, false);
  ctx.leaves.push(popBuilt);

  ctx.workspace.trigger('window-open', { win: popoutWin }, popoutWin);

  assert.ok(ctx.plugin.trackedWindows.has(popoutWin));
  assert.ok(ctx.plugin.trackedWindows.has(ctx.mainWindow));

  const wheel = dispatchWheel(popoutWin, popBuilt.els.cmLine, { deltaY: -100 });
  assert.equal(wheel.defaultPrevented, true);
  assert.equal(ctx.plugin.zoomLevel, 1.1);
  assert.equal(popBuilt.els.cmScroller.style.getPropertyValue('zoom'), '1.1');
  assert.equal(ctx.leaves[0].els.cmScroller.style.getPropertyValue('zoom'), '1.1');

  const dbl = dispatchDoubleClick(popoutWin, popBuilt.els.cmLine);
  assert.equal(dbl.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1);
  assert.equal(popBuilt.els.cmScroller.style.getPropertyValue('zoom'), '');

  ctx.plugin.setZoom(1.5);
  assert.equal(popBuilt.els.cmScroller.style.getPropertyValue('zoom'), '1.5');

  await ctx.cleanup();
  assert.equal(popBuilt.els.cmScroller.style.getPropertyValue('zoom'), '');
  assert.equal(popBuilt.els.cmScroller.style.getPropertyValue('transition'), '');

  const afterUnload = dispatchWheel(popoutWin, popBuilt.els.cmLine, { deltaY: -100 });
  assert.equal(afterUnload.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1.5);
});

test('closing a pop-out window restores its styles and detaches listeners', async t => {
  withFakeNow(t, 6000000);
  const popoutDom = createPopoutWindow();
  t.after(() => popoutDom.window.close());
  const popoutWin = popoutDom.window;

  const ctx = await setupPlugin({
    savedData: { showNotice: false },
    leafSpecs: [{ path: 'main.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());

  const popBuilt = makeLeaf(popoutWin, { path: 'popout.md', mode: 'preview' });
  popBuilt.els.preview.style.setProperty('zoom', '0.85');
  ctx.workspace.addLeaf(popBuilt.leaf, false);
  ctx.leaves.push(popBuilt);
  ctx.workspace.trigger('window-open', { win: popoutWin }, popoutWin);

  ctx.plugin.setZoom(1.4);
  assert.equal(popBuilt.els.preview.style.getPropertyValue('zoom'), '1.4');

  ctx.workspace.trigger('window-close', { win: popoutWin }, popoutWin);

  assert.equal(ctx.plugin.trackedWindows.has(popoutWin), false);
  assert.equal(popBuilt.els.preview.style.getPropertyValue('zoom'), '0.85');

  const wheelAfterClose = dispatchWheel(popoutWin, popBuilt.els.p, { deltaY: -100 });
  assert.equal(wheelAfterClose.defaultPrevented, false);
  assert.equal(ctx.plugin.zoomLevel, 1.4);
});

test('pop-out window can be the active target in independent zoom mode', async t => {
  withFakeNow(t, 7000000);
  const popoutDom = createPopoutWindow();
  t.after(() => popoutDom.window.close());
  const popoutWin = popoutDom.window;

  const ctx = await setupPlugin({
    savedData: { independentZoom: true, showNotice: false },
    leafSpecs: [{ path: 'main.md', mode: 'source', active: true }]
  });
  t.after(() => ctx.cleanup());

  const popBuilt = makeLeaf(popoutWin, { path: 'popout.md', mode: 'source' });
  ctx.workspace.addLeaf(popBuilt.leaf, false);
  ctx.leaves.push(popBuilt);
  ctx.workspace.trigger('window-open', { win: popoutWin }, popoutWin);

  ctx.workspace.setActiveLeaf(popBuilt.leaf);
  const wheel = dispatchWheel(popoutWin, popBuilt.els.cmLine, { deltaY: -100 });
  assert.equal(wheel.defaultPrevented, true);
  assert.equal(popBuilt.els.cmScroller.style.getPropertyValue('zoom'), '1.1');
  assert.equal(ctx.leaves[0].els.cmScroller.style.getPropertyValue('zoom'), '');
  assert.equal(ctx.plugin.settings.leafZoomLevels['popout.md'], 1.1);
});
