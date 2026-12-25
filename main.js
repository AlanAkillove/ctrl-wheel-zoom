'use strict';

var obsidian = require('obsidian');

const DEFAULT_SETTINGS = {
  language: 'en',
  zoomLocked: false,
  lockedZoomLevel: 1.0,
  step: 0.1,
  minZoom: 0.5,
  maxZoom: 2.0,
  showNotice: true,
  rememberZoom: true,
  showStatusBar: true,
  enableAnimation: true,
  animationDuration: 150,
  doubleClickReset: true,
  zoomHistory: [],
  maxHistorySize: 20,
  presets: [0.75, 1.0, 1.25, 1.5],
  independentZoom: false,
  leafZoomLevels: {},
  useFontSize: false,
  baseFontSize: 16,
  autoZoomRules: [],
  enableAutoZoom: false
};

const LANGUAGES = {
  zh: {
    pluginName: 'Ctrl Wheel Zoom',
    settingsTitle: 'Ctrl Wheel Zoom 设置',
    language: '语言',
    languageDesc: '选择提示信息的语言',
    languageZh: '中文',
    languageEn: 'English',
    zoomLocked: '锁定缩放比例',
    zoomLockedDesc: '开启后，Ctrl+滚轮将不再调节缩放比例',
    lockedZoomLevel: '锁定的缩放比例',
    lockedZoomLevelDesc: '锁定时的固定缩放比例（0.5 = 50%, 1.0 = 100%, 2.0 = 200%）',
    step: '缩放步长',
    stepDesc: '每次滚轮调整的缩放幅度',
    minZoom: '最小缩放比例',
    minZoomDesc: '允许的最小缩放比例',
    maxZoom: '最大缩放比例',
    maxZoomDesc: '允许的最大缩放比例',
    showNotice: '显示通知',
    showNoticeDesc: '缩放时显示当前比例的通知',
    rememberZoom: '记住缩放比例',
    rememberZoomDesc: '重启 Obsidian 后保持上次的缩放比例',
    showStatusBar: '显示状态栏',
    showStatusBarDesc: '在底部状态栏显示当前缩放百分比',
    enableAnimation: '启用动画',
    enableAnimationDesc: '缩放时显示平滑过渡动画',
    animationDuration: '动画时长',
    animationDurationDesc: '动画持续时间（毫秒）',
    doubleClickReset: '双击重置',
    doubleClickResetDesc: '双击编辑区域重置缩放为100%',
    independentZoom: '分视图独立缩放',
    independentZoomDesc: '每个分栏独立记忆缩放比例',
    presets: '预设缩放级别',
    presetsDesc: '快捷键快速切换的预设比例（用逗号分隔，如 0.75,1.0,1.25,1.5）',
    useFontSize: '使用字体大小调整',
    useFontSizeDesc: '调整字体大小而非整体缩放（更精细的控制）',
    baseFontSize: '基础字体大小',
    baseFontSizeDesc: '100%缩放时的字体大小（像素）',
    autoZoomRules: '自动缩放规则',
    autoZoomRulesDesc: '根据文件类型/标签自动应用缩放比例',
    enableAutoZoom: '启用自动缩放',
    enableAutoZoomDesc: '打开文件时自动应用匹配的缩放规则',
    addRule: '添加规则',
    removeRule: '删除',
    ruleType: '类型',
    rulePattern: '匹配模式',
    ruleZoom: '缩放比例',
    fileType: '文件类型',
    tag: '标签',
    folder: '文件夹',
    resetZoom: '重置缩放为100%',
    zoomIn: '放大',
    zoomOut: '缩小',
    toggleLock: '切换缩放锁定',
    currentZoom: '当前缩放',
    zoomReset: '缩放已重置为 100%',
    zoomLockedNotice: '缩放已锁定',
    zoomUnlockedNotice: '缩放已解锁',
    zoomLockedAt: '缩放已锁定在',
    presetZoom: '预设缩放',
    zoomTo: '缩放到',
    undoZoom: '撤销缩放',
    redoZoom: '重做缩放',
    noUndo: '没有可撤销的缩放',
    noRedo: '没有可重做的缩放',
    cyclePresets: '循环预设缩放',
    statusBarTooltip: '点击调整缩放，右键显示选项',
    autoZoomApplied: '自动缩放已应用'
  },
  en: {
    pluginName: 'Ctrl Wheel Zoom',
    settingsTitle: 'Ctrl Wheel Zoom Settings',
    language: 'Language',
    languageDesc: 'Select the language for notifications',
    languageZh: '中文',
    languageEn: 'English',
    zoomLocked: 'Lock Zoom Level',
    zoomLockedDesc: 'When enabled, Ctrl+wheel will not change zoom level',
    lockedZoomLevel: 'Locked Zoom Level',
    lockedZoomLevelDesc: 'Fixed zoom level when locked (0.5 = 50%, 1.0 = 100%, 2.0 = 200%)',
    step: 'Zoom Step',
    stepDesc: 'Zoom increment for each wheel scroll',
    minZoom: 'Minimum Zoom',
    minZoomDesc: 'Minimum allowed zoom level',
    maxZoom: 'Maximum Zoom',
    maxZoomDesc: 'Maximum allowed zoom level',
    showNotice: 'Show Notifications',
    showNoticeDesc: 'Show current zoom level notification when zooming',
    rememberZoom: 'Remember Zoom Level',
    rememberZoomDesc: 'Keep the zoom level after restarting Obsidian',
    showStatusBar: 'Show Status Bar',
    showStatusBarDesc: 'Display current zoom percentage in status bar',
    enableAnimation: 'Enable Animation',
    enableAnimationDesc: 'Show smooth transition animation when zooming',
    animationDuration: 'Animation Duration',
    animationDurationDesc: 'Animation duration in milliseconds',
    doubleClickReset: 'Double Click Reset',
    doubleClickResetDesc: 'Double click on editor area to reset zoom to 100%',
    independentZoom: 'Independent View Zoom',
    independentZoomDesc: 'Each split view remembers its own zoom level',
    presets: 'Preset Zoom Levels',
    presetsDesc: 'Preset levels for quick switching (comma separated, e.g. 0.75,1.0,1.25,1.5)',
    useFontSize: 'Use Font Size Adjustment',
    useFontSizeDesc: 'Adjust font size instead of zoom (more precise control)',
    baseFontSize: 'Base Font Size',
    baseFontSizeDesc: 'Font size at 100% zoom (pixels)',
    autoZoomRules: 'Auto Zoom Rules',
    autoZoomRulesDesc: 'Automatically apply zoom based on file type/tags',
    enableAutoZoom: 'Enable Auto Zoom',
    enableAutoZoomDesc: 'Apply matching zoom rules when opening files',
    addRule: 'Add Rule',
    removeRule: 'Remove',
    ruleType: 'Type',
    rulePattern: 'Pattern',
    ruleZoom: 'Zoom Level',
    fileType: 'File Type',
    tag: 'Tag',
    folder: 'Folder',
    resetZoom: 'Reset Zoom to 100%',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    toggleLock: 'Toggle Zoom Lock',
    currentZoom: 'Current Zoom',
    zoomReset: 'Zoom reset to 100%',
    zoomLockedNotice: 'Zoom locked',
    zoomUnlockedNotice: 'Zoom unlocked',
    zoomLockedAt: 'Zoom locked at',
    presetZoom: 'Preset Zoom',
    zoomTo: 'Zoom to',
    undoZoom: 'Undo Zoom',
    redoZoom: 'Redo Zoom',
    noUndo: 'No zoom to undo',
    noRedo: 'No zoom to redo',
    cyclePresets: 'Cycle Preset Zoom',
    statusBarTooltip: 'Click to adjust zoom, right-click for options',
    autoZoomApplied: 'Auto zoom applied'
  }
};

const MANAGED_STYLE_PROPERTIES = ['zoom', 'font-size', 'transition'];

const WHEEL_PIXELS_PER_NOTCH = 100;
const WHEEL_LINES_PER_NOTCH = 3;
const MAX_WHEEL_STEPS_PER_EVENT = 3;
const WHEEL_GESTURE_TIMEOUT_MS = 250;

// Views with their own spatial Ctrl+wheel zoom keep handling the wheel themselves.
const PASS_THROUGH_SELECTORS = [
  '.canvas-wrapper',
  '.excalidraw-wrapper',
  '.excalidraw',
  '.pdf-container',
  '.pdf-viewer-container',
  '.pdf-embed'
].join(', ');

class CtrlWheelZoomPlugin extends obsidian.Plugin {
  constructor(app, manifest) {
    super(app, manifest);
    this.settings = Object.assign({}, DEFAULT_SETTINGS);
    this.zoomLevel = 1.0;
    this.historyIndex = -1;
    this.statusBarItem = null;
    this.currentLeafId = null;
    this.currentLeaf = null;
    this.trackedWindows = new Set();
    this.leafTargets = new Map();
    this.styleRecords = new Map();
    this.wheelGesture = null;
  }

  async onload() {
    await this.loadSettings();

    const lang = LANGUAGES[this.settings.language];
    console.log(`${lang.pluginName} plugin loaded`);

    if (this.settings.rememberZoom && this.settings.savedZoomLevel) {
      this.zoomLevel = this.settings.savedZoomLevel;
    }
    if (!Array.isArray(this.settings.zoomHistory)) {
      this.settings.zoomHistory = [];
    }
    if (!this.settings.leafZoomLevels || typeof this.settings.leafZoomLevels !== 'object') {
      this.settings.leafZoomLevels = {};
    }

    this.historyIndex = this.settings.zoomHistory.length - 1;
    this.trackedWindows = new Set();
    this.leafTargets = new Map();
    this.styleRecords = new Map();
    this.wheelGesture = null;

    this.handleWheel = this.handleWheel.bind(this);
    this.handleDoubleClick = this.handleDoubleClick.bind(this);
    this.handleLeafChange = this.handleLeafChange.bind(this);

    this.attachToWindow(window);

    this.registerEvent(
      this.app.workspace.on('active-leaf-change', this.handleLeafChange)
    );
    this.registerEvent(
      this.app.workspace.on('window-open', (workspaceWindow, openedWindow) => {
        this.handleWindowOpen(workspaceWindow, openedWindow);
      })
    );
    this.registerEvent(
      this.app.workspace.on('window-close', (workspaceWindow, closedWindow) => {
        this.detachFromWindow(closedWindow || (workspaceWindow && workspaceWindow.win));
      })
    );
    this.registerEvent(
      this.app.workspace.on('layout-change', () => {
        this.handleLayoutChange();
      })
    );

    this.registerCommands();
    this.addSettingTab(new CtrlWheelZoomSettingTab(this.app, this));

    if (this.settings.showStatusBar) {
      this.createStatusBar();
    }

    this.app.workspace.onLayoutReady(() => {
      this.attachExistingWindows();
      this.currentLeaf = this.app.workspace.activeLeaf;
      this.currentLeafId = this.getLeafId(this.currentLeaf);
      this.refreshZoomDisplay();
    });
  }

  registerCommands() {
    const lang = LANGUAGES[this.settings.language];

    // Commands intentionally have no default hotkeys; users can assign them
    // in Settings -> Hotkeys without overriding Obsidian's built-in zoom keys.
    this.addCommand({
      id: 'reset-zoom',
      name: lang.resetZoom,
      callback: () => this.setZoom(1.0)
    });

    this.addCommand({
      id: 'zoom-in',
      name: lang.zoomIn,
      callback: () => {
        if (this.settings.zoomLocked) return;
        const leaf = this.getActiveLeaf();
        this.setZoom(this.clampZoom(this.getCurrentZoom(leaf) + this.settings.step), true, leaf);
      }
    });

    this.addCommand({
      id: 'zoom-out',
      name: lang.zoomOut,
      callback: () => {
        if (this.settings.zoomLocked) return;
        const leaf = this.getActiveLeaf();
        this.setZoom(this.clampZoom(this.getCurrentZoom(leaf) - this.settings.step), true, leaf);
      }
    });

    this.addCommand({
      id: 'toggle-lock',
      name: lang.toggleLock,
      callback: () => {
        this.settings.zoomLocked = !this.settings.zoomLocked;
        if (this.settings.zoomLocked) {
          this.setZoom(this.settings.lockedZoomLevel);
          this.showNotice(`${lang.zoomLockedAt} ${Math.round(this.zoomLevel * 100)}%`);
        } else {
          this.showNotice(lang.zoomUnlockedNotice);
        }
        this.saveSettings();
      }
    });

    this.addCommand({
      id: 'undo-zoom',
      name: lang.undoZoom,
      callback: () => this.undoZoom()
    });

    this.addCommand({
      id: 'redo-zoom',
      name: lang.redoZoom,
      callback: () => this.redoZoom()
    });

    this.addCommand({
      id: 'cycle-presets',
      name: lang.cyclePresets,
      callback: () => this.cyclePresets()
    });

    this.settings.presets.forEach((preset, index) => {
      this.addCommand({
        id: `preset-${index + 1}`,
        name: `${lang.presetZoom} ${Math.round(preset * 100)}%`,
        callback: () => this.setZoom(preset)
      });
    });
  }

  async onunload() {
    const lang = LANGUAGES[this.settings.language];
    console.log(`${lang.pluginName} plugin unloaded`);

    for (const win of Array.from(this.trackedWindows)) {
      this.detachFromWindow(win);
    }
    this.resetAllZoom();

    if (this.statusBarItem) {
      this.statusBarItem.remove();
      this.statusBarItem = null;
    }

    if (this.settings.rememberZoom) {
      this.settings.savedZoomLevel = this.zoomLevel;
      await this.saveSettings();
    }
  }

  attachToWindow(win) {
    if (!win || !win.document || this.trackedWindows.has(win)) return;
    this.trackedWindows.add(win);
    win.addEventListener('wheel', this.handleWheel, {
      passive: false,
      capture: true
    });
    win.addEventListener('dblclick', this.handleDoubleClick, true);
  }

  attachExistingWindows() {
    this.iterateLeaves(leaf => {
      const view = leaf && leaf.view;
      const containerEl = (view && view.containerEl) || (leaf && leaf.containerEl);
      const win = containerEl && containerEl.ownerDocument && containerEl.ownerDocument.defaultView;
      if (win) this.attachToWindow(win);
    });
  }

  detachFromWindow(win) {
    if (!win) return;
    if (this.trackedWindows.has(win)) {
      this.trackedWindows.delete(win);
      try {
        win.removeEventListener('wheel', this.handleWheel, true);
        win.removeEventListener('dblclick', this.handleDoubleClick, true);
      } catch (e) {
        // The pop-out window may already be closed.
      }
    }
    this.restoreWindowStyles(win);
  }

  restoreWindowStyles(win) {
    const doc = win && win.document;
    if (!doc) return;

    for (const [leaf, target] of Array.from(this.leafTargets.entries())) {
      if (target && target.ownerDocument === doc) {
        this.leafTargets.delete(leaf);
      }
    }
    for (const [el, record] of Array.from(this.styleRecords.entries())) {
      if (el.ownerDocument === doc) {
        this.restoreElementStyles(el, record);
      }
    }
    if (this.wheelGesture && this.wheelGesture.win === win) {
      this.wheelGesture = null;
    }
  }

  handleWindowOpen(workspaceWindow, openedWindow) {
    const win = openedWindow || (workspaceWindow && workspaceWindow.win);
    if (!win) return;
    this.attachToWindow(win);
    this.handleLayoutChange();
  }

  handleLayoutChange() {
    this.pruneDisconnectedTargets();
    this.attachExistingWindows();
    this.refreshZoomDisplay();
  }

  pruneDisconnectedTargets() {
    for (const [leaf, target] of Array.from(this.leafTargets.entries())) {
      if (!target || (typeof target.isConnected === 'boolean' && !target.isConnected)) {
        this.restoreLeafTarget(leaf);
      }
    }
  }

  refreshZoomDisplay() {
    if (this.settings.independentZoom) {
      this.applyAllLeafZooms();
    } else {
      this.applyZoom();
    }
  }

  iterateLeaves(callback) {
    const workspace = this.app && this.app.workspace;
    if (!workspace) return;
    if (typeof workspace.iterateAllLeaves === 'function') {
      workspace.iterateAllLeaves(callback);
    } else if (typeof workspace.getLeavesOfType === 'function') {
      workspace.getLeavesOfType('markdown').forEach(callback);
    }
  }

  getActiveLeaf() {
    return (this.app.workspace && this.app.workspace.activeLeaf) || this.currentLeaf;
  }

  isMarkdownLeaf(leaf) {
    const view = leaf && leaf.view;
    if (view && typeof view.getViewType === 'function') {
      return view.getViewType() === 'markdown';
    }
    const leafContent = leaf && leaf.containerEl && leaf.containerEl.querySelector
      ? leaf.containerEl.querySelector('.workspace-leaf-content')
      : null;
    const dataType = leafContent && leafContent.getAttribute ? leafContent.getAttribute('data-type') : null;
    if (dataType) return dataType === 'markdown';
    return !!(view && view.file && view.file.extension === 'md');
  }

  getMarkdownZoomTarget(leaf) {
    if (!leaf || !this.isMarkdownLeaf(leaf)) return null;

    const view = leaf.view;
    const contentEl = (view && view.contentEl) ||
      (leaf.containerEl && leaf.containerEl.querySelector ? leaf.containerEl.querySelector('.view-content') : null);
    if (!contentEl || typeof contentEl.querySelector !== 'function') return null;

    const findEditor = () => {
      const source = contentEl.querySelector('.markdown-source-view');
      if (!source) return null;
      const editor = source.querySelector('.cm-editor');
      return (editor && editor.querySelector('.cm-scroller')) || source.querySelector('.cm-scroller');
    };
    const findPreview = () => {
      const reading = contentEl.querySelector('.markdown-reading-view');
      if (!reading) return null;
      return reading.querySelector('.markdown-preview-view');
    };

    const mode = view && typeof view.getMode === 'function' ? view.getMode() : null;
    if (mode === 'source') return findEditor();
    if (mode === 'preview') return findPreview();
    return findEditor() || findPreview();
  }

  getZoomableLeafElement(leaf) {
    if (!leaf) return null;
    const markdownTarget = this.getMarkdownZoomTarget(leaf);
    if (markdownTarget) return markdownTarget;
    if (this.isMarkdownLeaf(leaf)) return null;
    if (leaf.containerEl && leaf.containerEl.querySelector) {
      return leaf.containerEl.querySelector('.workspace-leaf-content') || leaf.containerEl;
    }
    return null;
  }

  setLeafTarget(leaf, target) {
    const previous = this.leafTargets.get(leaf);
    if (previous === target) return;
    if (previous) {
      this.leafTargets.delete(leaf);
      if (!this.isLeafTargetInUse(previous)) {
        this.restoreElementStyles(previous);
      }
    }
    if (target) {
      this.leafTargets.set(leaf, target);
    }
  }

  isLeafTargetInUse(target) {
    for (const value of this.leafTargets.values()) {
      if (value === target) return true;
    }
    return false;
  }

  restoreLeafTarget(leaf) {
    const target = this.leafTargets.get(leaf);
    this.leafTargets.delete(leaf);
    if (target && !this.isLeafTargetInUse(target)) {
      this.restoreElementStyles(target);
    }
  }

  applyElementStyles(el, desiredStyles) {
    if (!el || !el.style) return;

    let record = this.styleRecords.get(el);
    if (!record) {
      record = { original: new Map(), applied: new Set() };
      this.styleRecords.set(el, record);
    }

    MANAGED_STYLE_PROPERTIES.forEach(prop => {
      const value = desiredStyles[prop];
      if (value !== undefined) {
        if (!record.original.has(prop)) {
          record.original.set(prop, {
            value: el.style.getPropertyValue(prop),
            priority: typeof el.style.getPropertyPriority === 'function'
              ? el.style.getPropertyPriority(prop)
              : ''
          });
        }
        el.style.setProperty(prop, value, '');
        record.applied.add(prop);
      } else if (record.applied.has(prop)) {
        this.restoreStyleProperty(el, record, prop);
      }
    });

    if (record.applied.size === 0) {
      this.styleRecords.delete(el);
    }
  }

  restoreStyleProperty(el, record, prop) {
    const original = record.original.get(prop);
    try {
      if (!original || !original.value) {
        el.style.removeProperty(prop);
      } else {
        el.style.setProperty(prop, original.value, original.priority || '');
      }
    } catch (e) {
      // Ignore elements whose window has already been destroyed.
    }
    record.original.delete(prop);
    record.applied.delete(prop);
  }

  restoreElementStyles(el, record = this.styleRecords.get(el)) {
    if (!record) return;
    for (const prop of Array.from(record.applied)) {
      this.restoreStyleProperty(el, record, prop);
    }
    record.original.clear();
    this.styleRecords.delete(el);
  }

  handleLeafChange(leaf) {
    if (!leaf) return;

    const leafId = this.getLeafId(leaf);
    this.currentLeaf = leaf;
    this.currentLeafId = leafId;

    if (this.settings.enableAutoZoom && leaf.view && leaf.view.file) {
      const autoZoom = this.getAutoZoomLevel(leaf.view.file);
      if (autoZoom !== null) {
        this.setZoom(autoZoom, false, leaf, { applyToLeaf: true });
        const lang = LANGUAGES[this.settings.language];
        this.showNotice(`${lang.autoZoomApplied}: ${Math.round(autoZoom * 100)}%`);
        return;
      }
    }

    if (this.settings.independentZoom && leafId) {
      if (this.settings.leafZoomLevels[leafId] !== undefined) {
        this.zoomLevel = this.settings.leafZoomLevels[leafId];
      } else {
        this.zoomLevel = 1.0;
        this.settings.leafZoomLevels[leafId] = 1.0;
      }
      this.applyZoomToLeaf(leaf, this.zoomLevel);
      this.updateStatusBar();
      return;
    }

    if (!this.settings.independentZoom) {
      if (this.getMarkdownZoomTarget(leaf)) {
        this.applyZoom();
      } else {
        this.restoreLeafTarget(leaf);
      }
      this.updateStatusBar();
    }
  }

  getLeafId(leaf) {
    if (!leaf) return null;
    const view = leaf.view;
    if (view && view.file) {
      return view.file.path;
    }
    return `leaf-${leaf.id || Date.now()}`;
  }

  getAutoZoomLevel(file) {
    if (!this.settings.autoZoomRules || this.settings.autoZoomRules.length === 0) {
      return null;
    }

    for (const rule of this.settings.autoZoomRules) {
      if (rule.type === 'fileType') {
        const ext = file.extension;
        if (rule.pattern && ext === rule.pattern.replace('.', '')) {
          return rule.zoom;
        }
      } else if (rule.type === 'folder') {
        if (file.path.startsWith(rule.pattern)) {
          return rule.zoom;
        }
      } else if (rule.type === 'tag') {
        const cache = this.app.metadataCache.getFileCache(file);
        if (cache && cache.frontmatter && cache.frontmatter.tags) {
          const tags = Array.isArray(cache.frontmatter.tags) 
            ? cache.frontmatter.tags 
            : [cache.frontmatter.tags];
          if (tags.includes(rule.pattern)) {
            return rule.zoom;
          }
        }
      }
    }
    return null;
  }

  getEventTargetElement(e) {
    const target = e && e.target;
    if (!target) return null;
    if (target.nodeType === 1) return target;
    return target.parentElement || null;
  }

  findLeafForElement(el) {
    let found = null;
    this.iterateLeaves(leaf => {
      if (found) return;
      const container = leaf && leaf.containerEl;
      if (container && typeof container.contains === 'function' && container.contains(el)) {
        found = leaf;
      }
    });
    return found;
  }

  normalizeWheelSteps(e) {
    const deltaY = Number(e.deltaY);
    if (!deltaY) return 0;

    let wheelSteps;
    if (e.deltaMode === 1) {
      wheelSteps = deltaY / WHEEL_LINES_PER_NOTCH;
    } else if (e.deltaMode === 2) {
      wheelSteps = Math.sign(deltaY);
    } else {
      wheelSteps = deltaY / WHEEL_PIXELS_PER_NOTCH;
    }
    wheelSteps = Math.max(-MAX_WHEEL_STEPS_PER_EVENT, Math.min(MAX_WHEEL_STEPS_PER_EVENT, wheelSteps));
    // Wheel up (negative deltaY) zooms in.
    return -wheelSteps;
  }

  handleWheel(e) {
    if (!e || !e.ctrlKey || !e.deltaY) return;

    const targetEl = this.getEventTargetElement(e);
    if (!targetEl || typeof targetEl.closest !== 'function') return;
    if (targetEl.closest(PASS_THROUGH_SELECTORS)) return;

    const leaf = this.findLeafForElement(targetEl);
    if (!leaf) return;
    const zoomTarget = this.getMarkdownZoomTarget(leaf);
    if (!zoomTarget || !zoomTarget.contains(targetEl)) return;

    e.preventDefault();
    e.stopPropagation();

    if (this.settings.zoomLocked) {
      this.wheelGesture = null;
      return;
    }

    const steps = this.normalizeWheelSteps(e);
    if (steps === 0) return;

    const now = Date.now();
    let gesture = this.wheelGesture;
    if (!gesture ||
        gesture.leaf !== leaf ||
        gesture.target !== zoomTarget ||
        now - gesture.lastTime > WHEEL_GESTURE_TIMEOUT_MS) {
      const currentZoom = this.getCurrentZoom(leaf);
      const rect = typeof zoomTarget.getBoundingClientRect === 'function'
        ? zoomTarget.getBoundingClientRect()
        : null;
      gesture = {
        leaf,
        target: zoomTarget,
        win: (zoomTarget.ownerDocument && zoomTarget.ownerDocument.defaultView) || null,
        baseZoom: currentZoom,
        startZoom: currentZoom,
        startScroll: typeof zoomTarget.scrollTop === 'number' ? zoomTarget.scrollTop : 0,
        offsetY: rect && typeof e.clientY === 'number' ? e.clientY - rect.top : null,
        steps: 0,
        lastTime: now,
        historyRecorded: false,
        historyEntryIndex: null
      };
      this.wheelGesture = gesture;
    }

    gesture.lastTime = now;
    gesture.steps += steps;
    const newZoom = this.clampZoom(gesture.baseZoom + this.settings.step * gesture.steps);
    let recordHistory = false;
    if (!gesture.historyRecorded && newZoom !== gesture.startZoom) {
      recordHistory = true;
      gesture.historyRecorded = true;
    }

    this.setZoom(newZoom, recordHistory, leaf, { wheelGesture: true });
    if (recordHistory) {
      gesture.historyEntryIndex = this.historyIndex;
    } else if (gesture.historyRecorded && gesture.historyEntryIndex !== null &&
        this.settings.zoomHistory && gesture.historyEntryIndex < this.settings.zoomHistory.length) {
      // Keep the single history entry recorded for this gesture in sync with its final value.
      this.settings.zoomHistory[gesture.historyEntryIndex] = newZoom;
    }
    this.applyWheelAnchor(gesture, newZoom);
  }

  applyWheelAnchor(gesture, zoomLevel) {
    if (this.settings.useFontSize) return;
    const target = gesture && gesture.target;
    if (!target || gesture.offsetY === null || typeof target.scrollTop !== 'number') return;
    if (!gesture.baseZoom || !zoomLevel) return;

    const nextScroll = gesture.startScroll + gesture.offsetY / gesture.baseZoom - gesture.offsetY / zoomLevel;
    if (isFinite(nextScroll)) {
      target.scrollTop = Math.max(0, nextScroll);
    }
  }

  handleDoubleClick(e) {
    if (!this.settings.doubleClickReset) return;
    if (!e || e.ctrlKey || e.shiftKey || e.altKey) return;

    const targetEl = this.getEventTargetElement(e);
    if (!targetEl || typeof targetEl.closest !== 'function') return;
    if (!targetEl.closest('.markdown-source-view, .markdown-preview-view, .cm-editor, .cm-content')) return;
    if (targetEl.closest(PASS_THROUGH_SELECTORS)) return;

    const leaf = this.findLeafForElement(targetEl);
    if (!leaf) return;
    const zoomTarget = this.getMarkdownZoomTarget(leaf);
    if (!zoomTarget || !zoomTarget.contains(targetEl)) return;

    this.setZoom(1.0, true, leaf);
  }

  roundZoom(level) {
    const numeric = Number(level);
    if (!isFinite(numeric)) return 1.0;
    return Math.round(numeric * 10000) / 10000;
  }

  clampZoom(level) {
    const lo = Math.min(this.settings.minZoom, this.settings.maxZoom);
    const hi = Math.max(this.settings.minZoom, this.settings.maxZoom);
    return this.roundZoom(Math.min(hi, Math.max(lo, Number(level))));
  }

  getLeafStoredZoom(leaf) {
    const leafId = this.getLeafId(leaf);
    if (leafId && this.settings.leafZoomLevels && this.settings.leafZoomLevels[leafId] !== undefined) {
      return this.settings.leafZoomLevels[leafId];
    }
    return 1.0;
  }

  getCurrentZoom(leaf) {
    if (this.settings.independentZoom) {
      return leaf ? this.getLeafStoredZoom(leaf) : 1.0;
    }
    return this.zoomLevel;
  }

  recordZoomHistory(oldZoom, newZoom) {
    let history = Array.isArray(this.settings.zoomHistory) ? this.settings.zoomHistory.slice() : [];
    if (this.historyIndex < 0 || history.length === 0) {
      history = [oldZoom];
      this.historyIndex = 0;
    } else {
      history = history.slice(0, this.historyIndex + 1);
    }
    history.push(newZoom);
    const maxSize = Math.max(1, this.settings.maxHistorySize || 20);
    if (history.length > maxSize) {
      history = history.slice(history.length - maxSize);
    }
    this.settings.zoomHistory = history;
    this.historyIndex = history.length - 1;
  }

  applyZoomValue(level, leaf, options = {}) {
    if (this.settings.independentZoom && leaf) {
      const leafId = this.getLeafId(leaf);
      if (leafId) {
        if (!this.settings.leafZoomLevels) this.settings.leafZoomLevels = {};
        this.settings.leafZoomLevels[leafId] = level;
        this.applyZoomToLeaf(leaf, level);
        return;
      }
    }
    if (this.settings.independentZoom && !leaf) return;

    this.applyZoom();
    if (options.applyToLeaf && leaf) {
      this.applyZoomToLeaf(leaf, level);
    }
  }

  setZoom(level, addToHistory = true, leaf = null, options = {}) {
    const lang = LANGUAGES[this.settings.language];
    const targetLeaf = leaf || this.getActiveLeaf();
    const normalizedLevel = this.roundZoom(level);
    const oldZoom = this.getCurrentZoom(targetLeaf);

    if (addToHistory && oldZoom !== normalizedLevel) {
      this.recordZoomHistory(oldZoom, normalizedLevel);
    }

    this.zoomLevel = normalizedLevel;
    this.applyZoomValue(normalizedLevel, targetLeaf, options);

    this.updateStatusBar();
    if (!options.wheelGesture || Math.round(oldZoom * 100) !== Math.round(normalizedLevel * 100)) {
      this.showNotice(`${lang.currentZoom}: ${Math.round(normalizedLevel * 100)}%`);
    }
  }

  undoZoom() {
    const lang = LANGUAGES[this.settings.language];
    if (this.historyIndex <= 0 || !this.settings.zoomHistory || this.settings.zoomHistory.length === 0) {
      this.showNotice(lang.noUndo);
      return;
    }
    this.historyIndex--;
    const prevZoom = this.roundZoom(this.settings.zoomHistory[this.historyIndex]);
    const leaf = this.getActiveLeaf();
    this.zoomLevel = prevZoom;
    this.applyZoomValue(prevZoom, leaf);

    this.updateStatusBar();
    this.showNotice(`${lang.currentZoom}: ${Math.round(prevZoom * 100)}%`);
  }

  redoZoom() {
    const lang = LANGUAGES[this.settings.language];
    if (!this.settings.zoomHistory || this.historyIndex >= this.settings.zoomHistory.length - 1) {
      this.showNotice(lang.noRedo);
      return;
    }
    this.historyIndex++;
    const nextZoom = this.roundZoom(this.settings.zoomHistory[this.historyIndex]);
    const leaf = this.getActiveLeaf();
    this.zoomLevel = nextZoom;
    this.applyZoomValue(nextZoom, leaf);

    this.updateStatusBar();
    this.showNotice(`${lang.currentZoom}: ${Math.round(nextZoom * 100)}%`);
  }

  cyclePresets() {
    const currentIndex = this.settings.presets.findIndex(p => Math.abs(p - this.zoomLevel) < 0.01);
    const nextIndex = (currentIndex + 1) % this.settings.presets.length;
    this.setZoom(this.settings.presets[nextIndex]);
  }

  applyZoom() {
    if (this.settings.useFontSize) {
      this.applyFontSizeZoom();
    } else {
      this.applyZoomCSS();
    }
  }

  applyZoomCSS() {
    this.applyZoomToAllMarkdownLeaves(false);
  }

  applyFontSizeZoom() {
    this.applyZoomToAllMarkdownLeaves(true);
  }

  applyZoomToAllMarkdownLeaves(useFontSize) {
    this.iterateLeaves(leaf => {
      const target = this.getMarkdownZoomTarget(leaf);
      if (!target) return;
      this.setLeafTarget(leaf, target);
      if (useFontSize) {
        this.applyFontSizeZoomToElement(target, this.zoomLevel);
      } else {
        this.applyZoomCSSToElement(target, this.zoomLevel);
      }
    });
  }

  applyZoomToLeaf(leaf, zoomLevel) {
    if (!leaf || !leaf.containerEl) return;
    const markdownTarget = this.getMarkdownZoomTarget(leaf);
    if (!markdownTarget) {
      if (this.roundZoom(zoomLevel) === 1) {
        this.restoreLeafTarget(leaf);
        return;
      }
      const target = this.getZoomableLeafElement(leaf);
      this.applyZoomToLeafTarget(leaf, target, zoomLevel);
      return;
    }
    this.applyZoomToLeafTarget(leaf, markdownTarget, zoomLevel);
  }

  applyZoomToLeafTarget(leaf, target, zoomLevel) {
    if (!target) {
      this.restoreLeafTarget(leaf);
      return;
    }
    this.setLeafTarget(leaf, target);
    if (this.settings.useFontSize) {
      this.applyFontSizeZoomToElement(target, zoomLevel);
    } else {
      this.applyZoomCSSToElement(target, zoomLevel);
    }
  }

  applyAllLeafZooms() {
    this.iterateLeaves(leaf => {
      const leafId = this.getLeafId(leaf);
      const stored = leafId && this.settings.leafZoomLevels ? this.settings.leafZoomLevels[leafId] : undefined;
      const zoomLevel = stored !== undefined ? stored : 1.0;
      const hasMarkdownTarget = !!this.getMarkdownZoomTarget(leaf);
      const hasCustomZoom = stored !== undefined && Math.abs(stored - 1.0) > 0.0001;
      if (hasMarkdownTarget || hasCustomZoom) {
        this.applyZoomToLeaf(leaf, zoomLevel);
      }
    });

    const activeLeaf = this.app.workspace.activeLeaf;
    if (activeLeaf) {
      const activeLeafId = this.getLeafId(activeLeaf);
      if (this.settings.leafZoomLevels[activeLeafId] !== undefined) {
        this.zoomLevel = this.settings.leafZoomLevels[activeLeafId];
      }
    }

    this.updateStatusBar();
  }

  applyZoomCSSToElement(element, zoomLevel) {
    if (!element) return;
    if (this.roundZoom(zoomLevel) === 1) {
      this.restoreElementStyles(element);
      return;
    }
    const styles = { zoom: String(this.roundZoom(zoomLevel)) };
    if (this.settings.enableAnimation) {
      styles.transition = `zoom ${this.settings.animationDuration}ms ease-out`;
    }
    this.applyElementStyles(element, styles);
  }

  applyFontSizeZoomToElement(element, zoomLevel) {
    if (!element) return;
    const fontSize = Math.round(this.settings.baseFontSize * zoomLevel);
    const styles = { 'font-size': `${fontSize}px` };
    if (this.settings.enableAnimation) {
      styles.transition = `font-size ${this.settings.animationDuration}ms ease-out`;
    }
    this.applyElementStyles(element, styles);
  }

  resetAllZoom() {
    for (const el of Array.from(this.styleRecords.keys())) {
      this.restoreElementStyles(el);
    }
    this.leafTargets.clear();
    this.styleRecords.clear();
    this.wheelGesture = null;
  }

  async loadSettings() {
    const data = await this.loadData();
    this.settings = Object.assign({}, DEFAULT_SETTINGS, data);
    if (typeof this.settings.presets === 'string') {
      this.settings.presets = this.settings.presets.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
    }
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  showNotice(message) {
    if (this.settings.showNotice) {
      new obsidian.Notice(message);
    }
  }

  createStatusBar() {
    this.statusBarItem = this.addStatusBarItem();
    this.statusBarItem.addClass('ctrl-wheel-zoom-status');
    this.statusBarItem.createEl('span', { cls: 'zoom-percentage' });
    
    const lang = LANGUAGES[this.settings.language];
    this.statusBarItem.setAttribute('aria-label', lang.statusBarTooltip);
    
    this.statusBarItem.addEventListener('click', (e) => {
      if (e.button === 0) {
        this.showZoomQuickPicker();
      }
    });

    this.statusBarItem.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.showContextMenu(e);
    });

    this.updateStatusBar();
  }

  updateStatusBar() {
    if (!this.statusBarItem) return;
    const percentage = this.statusBarItem.querySelector('.zoom-percentage');
    if (percentage) {
      percentage.textContent = `${Math.round(this.zoomLevel * 100)}%`;
    }
  }

  showZoomQuickPicker() {
    const lang = LANGUAGES[this.settings.language];
    const quickLevels = [0.5, 0.75, 0.9, 1.0, 1.1, 1.25, 1.5, 1.75, 2.0];
    
    const menu = new obsidian.Menu();
    quickLevels.forEach(level => {
      menu.addItem((item) => {
        item.setTitle(`${Math.round(level * 100)}%`)
          .setChecked(Math.abs(this.zoomLevel - level) < 0.01)
          .onClick(() => this.setZoom(level));
      });
    });
    
    menu.addSeparator();
    menu.addItem((item) => {
      item.setTitle(lang.resetZoom)
        .onClick(() => this.setZoom(1.0));
    });
    
    menu.showAtMouseEvent({ clientX: window.innerWidth / 2, clientY: window.innerHeight - 50 });
  }

  showContextMenu(e) {
    const lang = LANGUAGES[this.settings.language];
    
    const menu = new obsidian.Menu();
    menu.addItem((item) => {
      item.setTitle(lang.zoomLocked ? lang.zoomUnlockedNotice : lang.zoomLockedNotice)
        .setChecked(this.settings.zoomLocked)
        .onClick(() => {
          this.settings.zoomLocked = !this.settings.zoomLocked;
          if (this.settings.zoomLocked) {
            this.setZoom(this.settings.lockedZoomLevel);
          }
          this.saveSettings();
        });
    });
    
    menu.addSeparator();
    
    this.settings.presets.forEach((preset) => {
      menu.addItem((item) => {
        item.setTitle(`${lang.zoomTo} ${Math.round(preset * 100)}%`)
          .onClick(() => this.setZoom(preset));
      });
    });
    
    menu.showAtMouseEvent(e);
  }
}

class CtrlWheelZoomSettingTab extends obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display() {
    const { containerEl } = this;
    containerEl.empty();

    const lang = LANGUAGES[this.plugin.settings.language];

    containerEl.createEl('h2', { text: lang.settingsTitle });

    new obsidian.Setting(containerEl)
      .setName(lang.language)
      .setDesc(lang.languageDesc)
      .addDropdown(dropdown => dropdown
        .addOption('zh', lang.languageZh)
        .addOption('en', lang.languageEn)
        .setValue(this.plugin.settings.language)
        .onChange(async (value) => {
          this.plugin.settings.language = value;
          await this.plugin.saveSettings();
          this.display();
        }));

    containerEl.createEl('h3', { text: '---' });

    new obsidian.Setting(containerEl)
      .setName(lang.zoomLocked)
      .setDesc(lang.zoomLockedDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.zoomLocked)
        .onChange(async (value) => {
          this.plugin.settings.zoomLocked = value;
          if (value) {
            this.plugin.setZoom(this.plugin.settings.lockedZoomLevel);
          }
          await this.plugin.saveSettings();
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.lockedZoomLevel)
      .setDesc(lang.lockedZoomLevelDesc)
      .addText(text => text
        .setPlaceholder('1.0')
        .setValue(String(this.plugin.settings.lockedZoomLevel))
        .onChange(async (value) => {
          const num = parseFloat(value);
          if (!isNaN(num) && num >= this.plugin.settings.minZoom && num <= this.plugin.settings.maxZoom) {
            this.plugin.settings.lockedZoomLevel = num;
            if (this.plugin.settings.zoomLocked) {
              this.plugin.setZoom(num);
            }
            await this.plugin.saveSettings();
          }
        }));

    containerEl.createEl('h3', { text: '---' });

    new obsidian.Setting(containerEl)
      .setName(lang.step)
      .setDesc(lang.stepDesc)
      .addSlider(slider => slider
        .setLimits(0.05, 0.5, 0.05)
        .setValue(this.plugin.settings.step)
        .setDynamicTooltip()
        .onChange(async (value) => {
          this.plugin.settings.step = value;
          await this.plugin.saveSettings();
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.minZoom)
      .setDesc(lang.minZoomDesc)
      .addText(text => text
        .setPlaceholder('0.5')
        .setValue(String(this.plugin.settings.minZoom))
        .onChange(async (value) => {
          const num = parseFloat(value);
          if (!isNaN(num) && num > 0 && num < this.plugin.settings.maxZoom) {
            this.plugin.settings.minZoom = num;
            await this.plugin.saveSettings();
          }
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.maxZoom)
      .setDesc(lang.maxZoomDesc)
      .addText(text => text
        .setPlaceholder('2.0')
        .setValue(String(this.plugin.settings.maxZoom))
        .onChange(async (value) => {
          const num = parseFloat(value);
          if (!isNaN(num) && num > this.plugin.settings.minZoom) {
            this.plugin.settings.maxZoom = num;
            await this.plugin.saveSettings();
          }
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.presets)
      .setDesc(lang.presetsDesc)
      .addText(text => text
        .setPlaceholder('0.75,1.0,1.25,1.5')
        .setValue(this.plugin.settings.presets.join(','))
        .onChange(async (value) => {
          const presets = value.split(',').map(s => parseFloat(s.trim())).filter(n => !isNaN(n));
          if (presets.length > 0) {
            this.plugin.settings.presets = presets;
            await this.plugin.saveSettings();
          }
        }));

    containerEl.createEl('h3', { text: '---' });

    new obsidian.Setting(containerEl)
      .setName(lang.useFontSize)
      .setDesc(lang.useFontSizeDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.useFontSize)
        .onChange(async (value) => {
          this.plugin.settings.useFontSize = value;
          this.plugin.refreshZoomDisplay();
          await this.plugin.saveSettings();
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.baseFontSize)
      .setDesc(lang.baseFontSizeDesc)
      .addText(text => text
        .setPlaceholder('16')
        .setValue(String(this.plugin.settings.baseFontSize))
        .onChange(async (value) => {
          const num = parseInt(value);
          if (!isNaN(num) && num > 8 && num < 32) {
            this.plugin.settings.baseFontSize = num;
            this.plugin.refreshZoomDisplay();
            await this.plugin.saveSettings();
          }
        }));

    containerEl.createEl('h3', { text: '---' });

    new obsidian.Setting(containerEl)
      .setName(lang.showNotice)
      .setDesc(lang.showNoticeDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.showNotice)
        .onChange(async (value) => {
          this.plugin.settings.showNotice = value;
          await this.plugin.saveSettings();
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.showStatusBar)
      .setDesc(lang.showStatusBarDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.showStatusBar)
        .onChange(async (value) => {
          this.plugin.settings.showStatusBar = value;
          if (value) {
            this.plugin.createStatusBar();
          } else if (this.plugin.statusBarItem) {
            this.plugin.statusBarItem.remove();
            this.plugin.statusBarItem = null;
          }
          await this.plugin.saveSettings();
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.rememberZoom)
      .setDesc(lang.rememberZoomDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.rememberZoom)
        .onChange(async (value) => {
          this.plugin.settings.rememberZoom = value;
          await this.plugin.saveSettings();
        }));

    containerEl.createEl('h3', { text: '---' });

    new obsidian.Setting(containerEl)
      .setName(lang.enableAnimation)
      .setDesc(lang.enableAnimationDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.enableAnimation)
        .onChange(async (value) => {
          this.plugin.settings.enableAnimation = value;
          await this.plugin.saveSettings();
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.animationDuration)
      .setDesc(lang.animationDurationDesc)
      .addSlider(slider => slider
        .setLimits(50, 500, 10)
        .setValue(this.plugin.settings.animationDuration)
        .setDynamicTooltip()
        .onChange(async (value) => {
          this.plugin.settings.animationDuration = value;
          await this.plugin.saveSettings();
        }));

    containerEl.createEl('h3', { text: '---' });

    new obsidian.Setting(containerEl)
      .setName(lang.doubleClickReset)
      .setDesc(lang.doubleClickResetDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.doubleClickReset)
        .onChange(async (value) => {
          this.plugin.settings.doubleClickReset = value;
          await this.plugin.saveSettings();
        }));

    new obsidian.Setting(containerEl)
      .setName(lang.independentZoom)
      .setDesc(lang.independentZoomDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.independentZoom)
        .onChange(async (value) => {
          this.plugin.settings.independentZoom = value;
          this.plugin.refreshZoomDisplay();
          await this.plugin.saveSettings();
        }));

    containerEl.createEl('h3', { text: '---' });

    new obsidian.Setting(containerEl)
      .setName(lang.enableAutoZoom)
      .setDesc(lang.enableAutoZoomDesc)
      .addToggle(toggle => toggle
        .setValue(this.plugin.settings.enableAutoZoom)
        .onChange(async (value) => {
          this.plugin.settings.enableAutoZoom = value;
          await this.plugin.saveSettings();
        }));

    this.displayAutoZoomRules(containerEl, lang);
  }

  displayAutoZoomRules(containerEl, lang) {
    const rulesContainer = containerEl.createDiv({ cls: 'auto-zoom-rules' });
    
    new obsidian.Setting(rulesContainer)
      .setName(lang.autoZoomRules)
      .setDesc(lang.autoZoomRulesDesc)
      .addButton(btn => btn
        .setButtonText(lang.addRule)
        .onClick(() => {
          if (!this.plugin.settings.autoZoomRules) {
            this.plugin.settings.autoZoomRules = [];
          }
          this.plugin.settings.autoZoomRules.push({
            type: 'fileType',
            pattern: '',
            zoom: 1.0
          });
          this.plugin.saveSettings();
          this.display();
        }));

    if (this.plugin.settings.autoZoomRules && this.plugin.settings.autoZoomRules.length > 0) {
      this.plugin.settings.autoZoomRules.forEach((rule, index) => {
        const ruleEl = containerEl.createDiv({ cls: 'auto-zoom-rule' });
        
        new obsidian.Setting(ruleEl)
          .addDropdown(dropdown => dropdown
            .addOption('fileType', lang.fileType)
            .addOption('folder', lang.folder)
            .addOption('tag', lang.tag)
            .setValue(rule.type)
            .onChange(async (value) => {
              this.plugin.settings.autoZoomRules[index].type = value;
              await this.plugin.saveSettings();
            }))
          .addText(text => text
            .setPlaceholder(rule.type === 'fileType' ? 'md' : rule.type === 'folder' ? 'folder/' : 'tag')
            .setValue(rule.pattern)
            .onChange(async (value) => {
              this.plugin.settings.autoZoomRules[index].pattern = value;
              await this.plugin.saveSettings();
            }))
          .addText(text => text
            .setPlaceholder('1.0')
            .setValue(String(rule.zoom))
            .onChange(async (value) => {
              const num = parseFloat(value);
              if (!isNaN(num)) {
                this.plugin.settings.autoZoomRules[index].zoom = num;
                await this.plugin.saveSettings();
              }
            }))
          .addButton(btn => btn
            .setButtonText(lang.removeRule)
            .onClick(async () => {
              this.plugin.settings.autoZoomRules.splice(index, 1);
              await this.plugin.saveSettings();
              this.display();
            }));
      });
    }
  }
}

module.exports = CtrlWheelZoomPlugin;
