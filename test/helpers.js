'use strict';

const path = require('path');
const Module = require('module');
const { JSDOM } = require('jsdom');

const ROOT = path.resolve(__dirname, '..');
const MAIN_PATH = path.join(ROOT, 'main.js');

function addObsidianElementHelpers(el) {
  el.addClass = (...classes) => {
    classes.forEach(cls => cls && el.classList.add(cls));
    return el;
  };
  el.removeClass = (...classes) => {
    classes.forEach(cls => cls && el.classList.remove(cls));
    return el;
  };
  el.toggleClass = (cls, force) => {
    el.classList.toggle(cls, force);
    return el;
  };
  el.createEl = (tag, options = {}) => {
    const child = el.ownerDocument.createElement(tag);
    if (options.cls) {
      [].concat(options.cls).forEach(cls => child.classList.add(cls));
    }
    if (options.text !== undefined) child.textContent = options.text;
    el.appendChild(child);
    return child;
  };
  el.createDiv = (options = {}) => el.createEl('div', options);
  el.setText = text => {
    el.textContent = text;
    return el;
  };
  el.empty = () => {
    while (el.firstChild) el.removeChild(el.firstChild);
  };
  return el;
}

function prepareDocument(doc) {
  doc.querySelectorAll('*').forEach(addObsidianElementHelpers);
}

function createObsidianMock() {
  const notices = [];

  class Plugin {
    constructor(app, manifest) {
      this.app = app;
      this.manifest = manifest;
      this._data = null;
      this._events = [];
      this._commands = [];
      this._statusBarItems = [];
      this._settingTabs = [];
    }

    async loadData() {
      return this._data ? JSON.parse(JSON.stringify(this._data)) : null;
    }

    async saveData(data) {
      this._data = JSON.parse(JSON.stringify(data));
    }

    registerEvent(ref) {
      this._events.push(ref);
      return ref;
    }

    addCommand(command) {
      this._commands.push(command);
      return command;
    }

    addSettingTab(tab) {
      this._settingTabs.push(tab);
    }

    addStatusBarItem() {
      const doc = this.app.workspace.mainWindow.document;
      const el = addObsidianElementHelpers(doc.createElement('div'));
      doc.body.appendChild(el);
      this._statusBarItems.push(el);
      return el;
    }
  }

  class PluginSettingTab {
    constructor(app, plugin) {
      this.app = app;
      this.plugin = plugin;
      this.containerEl = null;
    }
  }

  class Notice {
    constructor(message) {
      this.message = message;
      notices.push(message);
    }
  }

  class Menu {
    constructor() {
      this.items = [];
    }

    addItem(callback) {
      const item = {
        title: '',
        checked: false,
        onClickHandler: null,
        setTitle(title) {
          this.title = title;
          return this;
        },
        setChecked(checked) {
          this.checked = checked;
          return this;
        },
        onClick(handler) {
          this.onClickHandler = handler;
          return this;
        }
      };
      callback(item);
      this.items.push(item);
      return this;
    }

    addSeparator() {
      return this;
    }

    showAtMouseEvent() {
      return this;
    }
  }

  class Setting {
    constructor(containerEl) {
      this.containerEl = containerEl;
    }

    setName() { return this; }
    setDesc() { return this; }
    setHeading() { return this; }
    addDropdown() { return this; }
    addToggle() { return this; }
    addText() { return this; }
    addSlider() { return this; }
    addButton() { return this; }
  }

  return { Plugin, PluginSettingTab, Notice, Menu, Setting, notices };
}

function loadPluginClass(obsidianMock) {
  const originalLoad = Module._load;
  Module._load = function patchedLoad(request) {
    if (request === 'obsidian') return obsidianMock;
    return originalLoad.apply(this, arguments);
  };
  try {
    delete require.cache[require.resolve(MAIN_PATH)];
    return require(MAIN_PATH);
  } finally {
    Module._load = originalLoad;
  }
}

class MockWorkspace {
  constructor(mainWindow) {
    this.mainWindow = mainWindow;
    this.leaves = [];
    this.activeLeaf = null;
    this.handlers = new Map();
    this.layoutReadyCallbacks = [];
  }

  on(name, callback) {
    const list = this.handlers.get(name) || [];
    list.push(callback);
    this.handlers.set(name, list);
    return { name, callback };
  }

  trigger(name, ...args) {
    (this.handlers.get(name) || []).slice().forEach(callback => callback(...args));
  }

  onLayoutReady(callback) {
    this.layoutReadyCallbacks.push(callback);
  }

  runLayoutReady() {
    const callbacks = this.layoutReadyCallbacks.splice(0);
    callbacks.forEach(callback => callback());
  }

  iterateAllLeaves(callback) {
    this.leaves.slice().forEach(callback);
  }

  getLeavesOfType(type) {
    return this.leaves.filter(leaf => leaf.view && leaf.view.getViewType && leaf.view.getViewType() === type);
  }

  getMostRecentLeaf() {
    return this.activeLeaf;
  }

  addLeaf(leaf, makeActive = false) {
    this.leaves.push(leaf);
    if (makeActive || !this.activeLeaf) {
      this.activeLeaf = leaf;
    }
    return leaf;
  }

  setActiveLeaf(leaf) {
    this.activeLeaf = leaf;
    this.trigger('active-leaf-change', leaf);
  }
}

function createMainWindow() {
  const dom = new JSDOM('<!doctype html><html><body><div class="status-bar"></div></body></html>', {
    pretendToBeVisual: true
  });
  prepareDocument(dom.window.document);
  return dom;
}

function createPopoutWindow() {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    pretendToBeVisual: true
  });
  prepareDocument(dom.window.document);
  return dom;
}

function buildMarkdownDom(doc) {
  const containerEl = doc.createElement('div');
  containerEl.className = 'workspace-leaf';

  const leafContent = doc.createElement('div');
  leafContent.className = 'workspace-leaf-content';
  leafContent.setAttribute('data-type', 'markdown');

  const viewContent = doc.createElement('div');
  viewContent.className = 'view-content';
  leafContent.appendChild(viewContent);
  containerEl.appendChild(leafContent);

  const readingView = doc.createElement('div');
  readingView.className = 'markdown-reading-view';
  const preview = doc.createElement('div');
  preview.className = 'markdown-preview-view markdown-rendered';
  const sizer = doc.createElement('div');
  sizer.className = 'markdown-preview-sizer markdown-preview-section';
  const pusher = doc.createElement('div');
  pusher.className = 'markdown-preview-pusher';
  pusher.textContent = 'pusher';

  const p = doc.createElement('p');
  p.innerHTML = 'Paragraph text <span class="inner-span">inline</span>';
  const h1 = doc.createElement('h1');
  h1.textContent = 'Heading';
  const li = doc.createElement('li');
  li.textContent = 'List item';
  const previewImg = doc.createElement('img');
  previewImg.className = 'preview-img';

  const embed = doc.createElement('div');
  embed.className = 'internal-embed markdown-embed';
  const embedPreview = doc.createElement('div');
  embedPreview.className = 'markdown-preview-view markdown-rendered';
  const embedP = doc.createElement('p');
  embedP.textContent = 'Embedded note';
  embedPreview.appendChild(embedP);
  embed.appendChild(embedPreview);

  const pdfEmbed = doc.createElement('div');
  pdfEmbed.className = 'pdf-embed';
  const pdfTarget = doc.createElement('div');
  pdfTarget.className = 'pdf-inner';
  pdfTarget.textContent = 'pdf';
  pdfEmbed.appendChild(pdfTarget);

  const excalidrawWrapper = doc.createElement('div');
  excalidrawWrapper.className = 'excalidraw-wrapper';
  const excalidrawInner = doc.createElement('div');
  excalidrawInner.className = 'excalidraw-inner';
  excalidrawWrapper.appendChild(excalidrawInner);

  sizer.append(pusher, p, h1, li, previewImg, embed, pdfEmbed, excalidrawWrapper);
  preview.appendChild(sizer);
  readingView.appendChild(preview);
  viewContent.appendChild(readingView);

  const sourceView = doc.createElement('div');
  sourceView.className = 'markdown-source-view mod-cm6';
  const cmEditor = doc.createElement('div');
  cmEditor.className = 'cm-editor';
  const cmScroller = doc.createElement('div');
  cmScroller.className = 'cm-scroller';
  const cmContent = doc.createElement('div');
  cmContent.className = 'cm-content';
  const cmLine = doc.createElement('div');
  cmLine.className = 'cm-line';
  cmLine.innerHTML = 'Editor text <span class="cm-inline">inline</span>';
  const cmImg = doc.createElement('img');
  cmImg.className = 'cm-img';
  cmLine.appendChild(cmImg);
  cmContent.appendChild(cmLine);
  cmScroller.appendChild(cmContent);
  cmEditor.appendChild(cmScroller);
  sourceView.appendChild(cmEditor);
  viewContent.appendChild(sourceView);

  return {
    containerEl,
    leafContent,
    viewContent,
    readingView,
    preview,
    sizer,
    pusher,
    p,
    h1,
    li,
    previewImg,
    embed,
    embedPreview,
    embedP,
    pdfEmbed,
    pdfTarget,
    excalidrawWrapper,
    excalidrawInner,
    sourceView,
    cmEditor,
    cmScroller,
    cmContent,
    cmLine,
    cmImg
  };
}

function makeLeaf(win, options = {}) {
  const doc = win.document;
  const path = options.path || 'note.md';
  const extension = path.split('.').pop();
  const id = options.id || path;
  const mode = options.mode || 'source';

  if (options.type === 'canvas') {
    const containerEl = doc.createElement('div');
    containerEl.className = 'workspace-leaf';
    const leafContent = doc.createElement('div');
    leafContent.className = 'workspace-leaf-content';
    leafContent.setAttribute('data-type', 'canvas');
    const viewContent = doc.createElement('div');
    viewContent.className = 'view-content';
    const wrapper = doc.createElement('div');
    wrapper.className = 'canvas-wrapper';
    const canvasNode = doc.createElement('div');
    canvasNode.className = 'canvas-node-container';
    const cardPreview = doc.createElement('div');
    cardPreview.className = 'markdown-preview-view markdown-rendered';
    const cardP = doc.createElement('p');
    cardP.textContent = 'Canvas card';
    cardPreview.appendChild(cardP);
    canvasNode.appendChild(cardPreview);
    wrapper.appendChild(canvasNode);
    viewContent.appendChild(wrapper);
    leafContent.appendChild(viewContent);
    containerEl.appendChild(leafContent);
    doc.body.appendChild(containerEl);

    const view = {
      file: { path, extension, basename: 'board' },
      getViewType: () => 'canvas',
      contentEl: viewContent,
      containerEl: leafContent
    };
    const leaf = { id, view, containerEl };
    return { leaf, win, els: { containerEl, leafContent, viewContent, wrapper, canvasNode, cardPreview, cardP } };
  }

  const els = buildMarkdownDom(doc);
  doc.body.appendChild(els.containerEl);
  const view = {
    file: options.file || { path, extension, basename: path.replace(/\.[^.]+$/, '') },
    getViewType: () => 'markdown',
    getMode: () => mode,
    contentEl: els.viewContent,
    containerEl: els.leafContent
  };
  const leaf = { id, view, containerEl: els.containerEl };
  return { leaf, win, els };
}

async function setupPlugin(options = {}) {
  const mainDom = options.mainDom || createMainWindow();
  const mainWindow = mainDom.window;
  const previousWindow = global.window;
  const previousDocument = global.document;
  global.window = mainWindow;
  global.document = mainWindow.document;

  const workspace = new MockWorkspace(mainWindow);
  const app = {
    workspace,
    metadataCache: {
      getFileCache: file => (options.fileCaches && options.fileCaches[file.path]) || null
    }
  };

  const obsidianMock = createObsidianMock();
  const PluginClass = loadPluginClass(obsidianMock);
  const manifest = { id: 'ctrl-wheel-zoom', name: 'Ctrl Wheel Zoom', version: '1.0.0' };
  const plugin = new PluginClass(app, manifest);
  if (options.savedData) {
    plugin._data = JSON.parse(JSON.stringify(options.savedData));
  }

  const created = [];
  (options.leafSpecs || []).forEach(spec => {
    const win = spec.window || mainWindow;
    const built = makeLeaf(win, spec);
    workspace.addLeaf(built.leaf, spec.active);
    created.push(built);
  });

  const originalLog = console.log;
  console.log = () => {};
  try {
    await plugin.onload();
    workspace.runLayoutReady();
  } finally {
    console.log = originalLog;
  }

  const cleanup = async () => {
    const originalLog2 = console.log;
    console.log = () => {};
    try {
      await plugin.onunload();
    } finally {
      console.log = originalLog2;
      global.window = previousWindow;
      global.document = previousDocument;
      if (!options.mainDom) {
        mainDom.window.close();
      }
    }
  };

  return { plugin, workspace, app, obsidian: obsidianMock, mainWindow, mainDom, leaves: created, cleanup };
}

function dispatchWheel(win, target, init = {}) {
  const event = new win.WheelEvent('wheel', Object.assign({
    bubbles: true,
    cancelable: true,
    ctrlKey: true,
    deltaY: -100,
    deltaMode: 0,
    clientY: 300
  }, init));
  target.dispatchEvent(event);
  return event;
}

function dispatchDoubleClick(win, target, init = {}) {
  const event = new win.MouseEvent('dblclick', Object.assign({
    bubbles: true,
    cancelable: true
  }, init));
  target.dispatchEvent(event);
  return event;
}

module.exports = {
  ROOT,
  MAIN_PATH,
  addObsidianElementHelpers,
  createObsidianMock,
  loadPluginClass,
  MockWorkspace,
  createMainWindow,
  createPopoutWindow,
  makeLeaf,
  setupPlugin,
  dispatchWheel,
  dispatchDoubleClick
};
