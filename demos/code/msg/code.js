/**
 * @license
 * Copyright 2012 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @fileoverview JavaScript for Blockly's Code demo.
 */
'use strict';

/**
 * Create a namespace for the application.
 */
var Code = {};

/**
 * Lookup for names of supported languages.  Keys should be in ISO 639 format.
 */
Code.LANGUAGE_NAME = {
  'ar': 'العربية',
  'be-tarask': 'Taraškievica',
  'br': 'Brezhoneg',
  'ca': 'Català',
  'cs': 'Česky',
  'da': 'Dansk',
  'de': 'Deutsch',
  'el': 'Ελληνικά',
  'en': 'English',
  'es': 'Español',
  'et': 'Eesti',
  'fa': 'فارسی',
  'fr': 'Français',
  'he': 'עברית',
  'hr': 'Hrvatski',
  'hrx': 'Hunsrik',
  'hu': 'Magyar',
  'ia': 'Interlingua',
  'is': 'Íslenska',
  'it': 'Italiano',
  'ja': '日本語',
  'kab': 'Kabyle',
  'ko': '한국어',
  'mk': 'Македонски',
  'ms': 'Bahasa Melayu',
  'nb': 'Norsk Bokmål',
  'nl': 'Nederlands, Vlaams',
  'oc': 'Lenga d\'òc',
  'pl': 'Polski',
  'pms': 'Piemontèis',
  'pt-br': 'Português Brasileiro',
  'ro': 'Română',
  'ru': 'Русский',
  'sc': 'Sardu',
  'sk': 'Slovenčina',
  'sr': 'Српски',
  'sv': 'Svenska',
  'ta': 'தமிழ்',
  'th': 'ภาษาไทย',
  'tlh': 'tlhIngan Hol',
  'tr': 'Türkçe',
  'uk': 'Українська',
  'vi': 'Tiếng Việt',
  'zh-hans': '简体中文',
  'zh-hant': '正體中文'
};

/**
 * List of RTL languages.
 */
Code.LANGUAGE_RTL = ['ar', 'fa', 'he', 'lki'];

/**
 * Blockly's main workspace.
 * @type {Blockly.WorkspaceSvg}
 */
Code.workspace = null;

/**
 * Extracts a parameter from the URL.
 * If the parameter is absent default_value is returned.
 * @param {string} name The name of the parameter.
 * @param {string} defaultValue Value to return if parameter not found.
 * @return {string} The parameter value or the default value if not found.
 */
Code.getStringParamFromUrl = function(name, defaultValue) {
  var val = location.search.match(new RegExp('[?&]' + name + '=([^&]+)'));
  return val ? decodeURIComponent(val[1].replace(/\+/g, '%20')) : defaultValue;
};

/**
 * Get the language of this user from the URL.
 * @return {string} User's language.
 */
Code.getLang = function() {
  var lang = Code.getStringParamFromUrl('lang', '');
  if (Code.LANGUAGE_NAME[lang] === undefined) {
    // Default to English.
    lang = 'zh-hant';
  }
  return lang;
};

/**
 * Is the current language (Code.LANG) an RTL language?
 * @return {boolean} True if RTL, false if LTR.
 */
Code.isRtl = function() {
  return Code.LANGUAGE_RTL.indexOf(Code.LANG) !== -1;
};

/**
 * Load blocks saved on App Engine Storage or in session/local storage.
 * @param {string} defaultXml Text representation of default blocks.
 */
Code.loadBlocks = function(defaultXml) {
  try {
    var loadOnce = window.sessionStorage.loadOnceBlocks;
  } catch(e) {
    // Firefox sometimes throws a SecurityError when accessing sessionStorage.
    // Restarting Firefox fixes this, so it looks like a bug.
    var loadOnce = null;
  }
  if ('BlocklyStorage' in window && window.location.hash.length > 1) {
    // An href with #key trigers an AJAX call to retrieve saved blocks.
    BlocklyStorage.retrieveXml(window.location.hash.substring(1));
  } else if (loadOnce) {
    // Language switching stores the blocks during the reload.
    delete window.sessionStorage.loadOnceBlocks;
    var xml = Blockly.utils.xml.textToDom(loadOnce);
    Blockly.Xml.domToWorkspace(xml, Code.workspace);
  } else if (defaultXml) {
    // Load the editor with default starting blocks.
    var xml = Blockly.utils.xml.textToDom(defaultXml);
    Blockly.Xml.domToWorkspace(xml, Code.workspace);
  } else if ('BlocklyStorage' in window) {
    // Restore saved blocks in a separate thread so that subsequent
    // initialization is not affected from a failed load.
    window.setTimeout(BlocklyStorage.restoreBlocks, 0);
  }
};

/**
 * Save the blocks and reload with a different language.
 */
Code.changeLanguage = function() {
  // Store the blocks for the duration of the reload.
  // MSIE 11 does not support sessionStorage on file:// URLs.
  if (window.sessionStorage) {
    var xml = Blockly.Xml.workspaceToDom(Code.workspace);
    var text = Blockly.Xml.domToText(xml);
    window.sessionStorage.loadOnceBlocks = text;
  }

  var languageMenu = document.getElementById('languageMenu');
  var newLang = encodeURIComponent(
      languageMenu.options[languageMenu.selectedIndex].value);
  var search = window.location.search;
  if (search.length <= 1) {
    search = '?lang=' + newLang;
  } else if (search.match(/[?&]lang=[^&]*/)) {
    search = search.replace(/([?&]lang=)[^&]*/, '$1' + newLang);
  } else {
    search = search.replace(/\?/, '?lang=' + newLang + '&');
  }

  window.location = window.location.protocol + '//' +
      window.location.host + window.location.pathname + search;
};

/**
 * Changes the output language by clicking the tab matching
 * the selected language in the codeMenu.
 */
Code.changeCodingLanguage = function() {
  var codeMenu = document.getElementById('code_menu');
  Code.tabClick(codeMenu.options[codeMenu.selectedIndex].value);
}

/**
 * Bind a function to a button's click event.
 * On touch enabled browsers, ontouchend is treated as equivalent to onclick.
 * @param {!Element|string} el Button element or ID thereof.
 * @param {!Function} func Event handler to bind.
 */
Code.bindClick = function(el, func) {
  if (typeof el === 'string') {
    el = document.getElementById(el);
  }
  el.addEventListener('click', func, true);
  function touchFunc(e) {
    // Prevent code from being executed twice on touchscreens.
    e.preventDefault();
    func(e);
  }
  el.addEventListener('touchend', touchFunc, true);
};

/**
 * Load the Prettify CSS and JavaScript.
 */
Code.importPrettify = function() {
  var script = document.createElement('script');
  script.setAttribute('src', 'https://cdn.jsdelivr.net/gh/google/code-prettify@master/loader/run_prettify.js');
  document.head.appendChild(script);
};

/**
 * Compute the absolute coordinates and dimensions of an HTML element.
 * @param {!Element} element Element to match.
 * @return {!Object} Contains height, width, x, and y properties.
 * @private
 */
Code.getBBox_ = function(element) {
  var height = element.offsetHeight;
  var width = element.offsetWidth;
  var x = 0;
  var y = 0;
  do {
    x += element.offsetLeft;
    y += element.offsetTop;
    element = element.offsetParent;
  } while (element);
  return {
    height: height,
    width: width,
    x: x,
    y: y
  };
};

/**
 * User's language (e.g. "en").
 * @type {string}
 */
Code.LANG = Code.getLang();

/**
 * List of tab names.
 * @private
 */
Code.TABS_ = [
  'blocks', 'javascript', 'php', 'python', 'dart', 'lua', 'xml', 'json'
];

/**
 * List of tab names with casing, for display in the UI.
 * @private
 */
Code.TABS_DISPLAY_ = [
  'Blocks', 'JavaScript', 'PHP', 'Python', 'Dart', 'Lua', 'XML', 'JSON'
];

Code.selected = 'blocks';

/**
 * Switch the visible pane when a tab is clicked.
 * @param {string} clickedName Name of tab clicked.
 */
Code.tabClick = function(clickedName) {
  // If the XML tab was open, save and render the content.
  if (document.getElementById('tab_xml').classList.contains('tabon')) {
    var xmlTextarea = document.getElementById('content_xml');
    var xmlText = xmlTextarea.value;
    var xmlDom = null;
    try {
      xmlDom = Blockly.utils.xml.textToDom(xmlText);
    } catch (e) {
      var q = window.confirm(
          MSG['parseError'].replace(/%1/g, 'XML').replace('%2', e));
      if (!q) {
        // Leave the user on the XML tab.
        return;
      }
    }
    if (xmlDom) {
      Code.workspace.clear();
      Blockly.Xml.domToWorkspace(xmlDom, Code.workspace);
    }
  }

  if (document.getElementById('tab_json').classList.contains('tabon')) {
    var jsonTextarea = document.getElementById('content_json');
    var jsonText = jsonTextarea.value;
    var json = null;
    try {
      json = JSON.parse(jsonText);
    } catch (e) {
      var q = window.confirm(
          MSG['parseError'].replace(/%1/g, 'JSON').replace('%2', e));
      if (!q) {
        // Leave the user on the JSON tab.
        return;
      }
    }
    if (json) {
      Blockly.serialization.workspaces.load(json, Code.workspace);
    }
  }

  if (document.getElementById('tab_blocks').classList.contains('tabon')) {
    Code.workspace.setVisible(false);
  }
  // Deselect all tabs and hide all panes.
  for (var i = 0; i < Code.TABS_.length; i++) {
    var name = Code.TABS_[i];
    var tab = document.getElementById('tab_' + name);
    tab.classList.add('taboff');
    tab.classList.remove('tabon');
    document.getElementById('content_' + name).style.visibility = 'hidden';
  }

  // Select the active tab.
  Code.selected = clickedName;
  var selectedTab = document.getElementById('tab_' + clickedName);
  selectedTab.classList.remove('taboff');
  selectedTab.classList.add('tabon');
  // Show the selected pane.
  document.getElementById('content_' + clickedName).style.visibility =
      'visible';
  Code.renderContent();
  // The code menu tab is on if the blocks tab is off.
  var codeMenuTab = document.getElementById('tab_code');
  if (clickedName === 'blocks') {
    Code.workspace.setVisible(true);
    codeMenuTab.className = 'taboff';
  } else {
    codeMenuTab.className = 'tabon';
  }
  // Sync the menu's value with the clicked tab value if needed.
  var codeMenu = document.getElementById('code_menu');
  for (var i = 0; i < codeMenu.options.length; i++) {
    if (codeMenu.options[i].value === clickedName) {
      codeMenu.selectedIndex = i;
      break;
    }
  }
  Blockly.svgResize(Code.workspace);
};

/**
 * Populate the currently selected pane with content generated from the blocks.
 */
Code.renderContent = function() {
  var content = document.getElementById('content_' + Code.selected);
  // Initialize the pane.
  if (content.id === 'content_xml') {
    var xmlTextarea = document.getElementById('content_xml');
    var xmlDom = Blockly.Xml.workspaceToDom(Code.workspace);
    var xmlText = Blockly.Xml.domToPrettyText(xmlDom);
    xmlTextarea.value = xmlText;
    xmlTextarea.focus();
  } else if (content.id === 'content_json') {
    var jsonTextarea = document.getElementById('content_json');
    jsonTextarea.value = JSON.stringify(
        Blockly.serialization.workspaces.save(Code.workspace), null, 2);
    jsonTextarea.focus();
  } else if (content.id === 'content_javascript') {
    Code.attemptCodeGeneration(Blockly.JavaScript);
  } else if (content.id === 'content_python') {
    Code.attemptCodeGeneration(Blockly.Python);
  } else if (content.id === 'content_php') {
    Code.attemptCodeGeneration(Blockly.PHP);
  } else if (content.id === 'content_dart') {
    Code.attemptCodeGeneration(Blockly.Dart);
  } else if (content.id === 'content_lua') {
    Code.attemptCodeGeneration(Blockly.Lua);
  }
  if (typeof PR === 'object') {
    PR.prettyPrint();
  }
};

/**
 * Attempt to generate the code and display it in the UI, pretty printed.
 * @param generator {!Blockly.CodeGenerator} The generator to use.
 */
Code.attemptCodeGeneration = function(generator) {
  var content = document.getElementById('content_' + Code.selected);
  content.textContent = '';
  if (Code.checkAllGeneratorFunctionsDefined(generator)) {
    var code = generator.workspaceToCode(Code.workspace);
    content.textContent = code;
    // Remove the 'prettyprinted' class, so that Prettify will recalculate.
    content.className = content.className.replace('prettyprinted', '');
  }
};

/**
 * Check whether all blocks in use have generator functions.
 * @param generator {!Blockly.CodeGenerator} The generator to use.
 */
Code.checkAllGeneratorFunctionsDefined = function(generator) {
  var blocks = Code.workspace.getAllBlocks(false);
  var missingBlockGenerators = [];
  for (var i = 0; i < blocks.length; i++) {
    var blockType = blocks[i].type;
    if (!generator[blockType]) {
      if (missingBlockGenerators.indexOf(blockType) === -1) {
        missingBlockGenerators.push(blockType);
      }
    }
  }

  var valid = missingBlockGenerators.length === 0;
  if (!valid) {
    var msg = 'The generator code for the following blocks not specified for ' +
        generator.name_ + ':\n - ' + missingBlockGenerators.join('\n - ');
    Blockly.dialog.alert(msg);  // Assuming synchronous. No callback.
  }
  return valid;
};

/**
 * Initialize Blockly.  Called on page load.
 */
Code.init = function() {
  Code.initLanguage();
  // 修改變數積木文字為「將 x 設為」與「將 x 的值加」
  Blockly.Msg['VARIABLES_SET'] = '將 %1 設為 %2';
  Blockly.Msg['VARIABLES_CHANGE'] = '將 %1 的值加 %2';
  Blockly.Msg['MATH_CHANGE'] = '將 %1 的值加 %2';
  var rtl = Code.isRtl();
  var container = document.getElementById('content_area');
  var onresize = function(e) {
    var bBox = Code.getBBox_(container);
    for (var i = 0; i < Code.TABS_.length; i++) {
      var el = document.getElementById('content_' + Code.TABS_[i]);
      el.style.top = bBox.y + 'px';
      el.style.left = bBox.x + 'px';
      // Height and width need to be set, read back, then set again to
      // compensate for scrollbars.
      el.style.height = bBox.height + 'px';
      el.style.height = (2 * bBox.height - el.offsetHeight) + 'px';
      el.style.width = bBox.width + 'px';
      el.style.width = (2 * bBox.width - el.offsetWidth) + 'px';
    }
    // Make the 'Blocks' tab line up with the toolbox.
    if (Code.workspace && Code.workspace.getToolbox().width) {
      document.getElementById('tab_blocks').style.minWidth =
          (Code.workspace.getToolbox().width - 38) + 'px';
          // Account for the 19 pixel margin and on each side.
    }
  };
  window.addEventListener('resize', onresize, false);

  // The toolbox XML specifies each category name using Blockly's messaging
  // format (eg. `<category name="%{BKY_CATLOGIC}">`).
  // These message keys need to be defined in `Blockly.Msg` in order to
  // be decoded by the library. Therefore, we'll use the `MSG` dictionary that's
  // been defined for each language to import each category name message
  // into `Blockly.Msg`.
  // TODO: Clean up the message files so this is done explicitly instead of
  // through this for-loop.
  for (var messageKey in MSG) {
    if (messageKey.indexOf('cat') === 0) {
      Blockly.Msg[messageKey.toUpperCase()] = MSG[messageKey];
    }
  }

  // Construct the toolbox XML, replacing translated variable names.
  var toolboxText = document.getElementById('toolbox').outerHTML;
  toolboxText = toolboxText.replace(/(^|[^%]){(\w+)}/g,
      function(m, p1, p2) {return p1 + MSG[p2];});
  var toolboxXml = Blockly.utils.xml.textToDom(toolboxText);

  Code.workspace = Blockly.inject('content_blocks',
      {grid:
          {spacing: 25,
           length: 3,
           colour: '#ccc',
           snap: true},
       media: '../../media/',
       rtl: rtl,
       toolbox: toolboxXml,
       zoom:
           {controls: true,
            wheel: true}
      });

  // Add to reserved word list: Local variables in execution environment (runJS)
  // and the infinite loop detection function.
  Blockly.JavaScript.addReservedWords('code,timeouts,checkTimeout');

  Code.loadBlocks('');

  if ('BlocklyStorage' in window) {
    // Hook a save function onto unload.
    BlocklyStorage.backupOnUnload(Code.workspace);
  }

  Code.tabClick(Code.selected);

  Code.bindClick('trashButton',
      function() {Code.discard(); Code.renderContent();});
  Code.bindClick('runButton', Code.runJS);
  // Disable the link button if page isn't backed by App Engine storage.
  var linkButton = document.getElementById('linkButton');
  if ('BlocklyStorage' in window) {
    BlocklyStorage['HTTPREQUEST_ERROR'] = MSG['httpRequestError'];
    BlocklyStorage['LINK_ALERT'] = MSG['linkAlert'];
    BlocklyStorage['HASH_ERROR'] = MSG['hashError'];
    BlocklyStorage['XML_ERROR'] = MSG['loadError'];
    Code.bindClick(linkButton,
        function() {BlocklyStorage.link(Code.workspace);});
  } else if (linkButton) {
    linkButton.className = 'disabled';
  }

  for (var i = 0; i < Code.TABS_.length; i++) {
    var name = Code.TABS_[i];
    Code.bindClick('tab_' + name,
        function(name_) {return function() {Code.tabClick(name_);};}(name));
  }
  Code.bindClick('tab_code', function(e) {
    if (e.target !== document.getElementById('tab_code')) {
      // Prevent clicks on child codeMenu from triggering a tab click.
      return;
    }
    Code.changeCodingLanguage();
  });

  onresize();
  Blockly.svgResize(Code.workspace);

  // Lazy-load the syntax-highlighting.
  window.setTimeout(Code.importPrettify, 1);
};

/**
 * Initialize the page language.
 */
Code.initLanguage = function() {
  // Set the HTML's language and direction.
  var rtl = Code.isRtl();
  document.dir = rtl ? 'rtl' : 'ltr';
  document.head.parentElement.setAttribute('lang', Code.LANG);

  // Sort languages alphabetically.
  var languages = [];
  for (var lang in Code.LANGUAGE_NAME) {
    languages.push([Code.LANGUAGE_NAME[lang], lang]);
  }
  var comp = function(a, b) {
    // Sort based on first argument ('English', 'Русский', '简体字', etc).
    if (a[0] > b[0]) return 1;
    if (a[0] < b[0]) return -1;
    return 0;
  };
  languages.sort(comp);
  // Populate the language selection menu.
  var languageMenu = document.getElementById('languageMenu');
  languageMenu.options.length = 0;
  for (var i = 0; i < languages.length; i++) {
    var tuple = languages[i];
    var lang = tuple[tuple.length - 1];
    var option = new Option(tuple[0], lang);
    if (lang === Code.LANG) {
      option.selected = true;
    }
    languageMenu.options.add(option);
  }
  languageMenu.addEventListener('change', Code.changeLanguage, true);

  // Populate the coding language selection menu.
  var codeMenu = document.getElementById('code_menu');
  codeMenu.options.length = 0;
  for (var i = 1; i < Code.TABS_.length; i++) {
    codeMenu.options.add(new Option(Code.TABS_DISPLAY_[i], Code.TABS_[i]));
  }
  codeMenu.addEventListener('change', Code.changeCodingLanguage);

  // Inject language strings.
  document.title += ' ' + MSG['title'];
  document.getElementById('title').textContent = MSG['title'];
  document.getElementById('tab_blocks').textContent = MSG['blocks'];

  document.getElementById('linkButton').title = MSG['linkTooltip'];
  document.getElementById('runButton').title = MSG['runTooltip'];
  document.getElementById('trashButton').title = MSG['trashTooltip'];
};

/**
 * Execute the user's code.
 * Just a quick and dirty eval.  Catch infinite loops.
 * @param {Event} event Event created from listener bound to the function.
 */
Code.runJS = function(event) {
  // Prevent code from being executed twice on touchscreens.
  if (event.type === 'touchend') {
    event.preventDefault();
  }

  Blockly.JavaScript.INFINITE_LOOP_TRAP = 'checkTimeout();\n';
  var timeouts = 0;
  var checkTimeout = function() {
    if (timeouts++ > 1000000) {
      throw MSG['timeout'];
    }
  };
  var code = Blockly.JavaScript.workspaceToCode(Code.workspace);
  Blockly.JavaScript.INFINITE_LOOP_TRAP = null;
  try {
    eval(code);
  } catch (e) {
    alert(MSG['badCode'].replace('%1', e));
  }
};

/**
 * Discard all blocks from the workspace.
 */
Code.discard = function() {
  var count = Code.workspace.getAllBlocks(false).length;
  if (count < 2 ||
      window.confirm(Blockly.Msg['DELETE_ALL_BLOCKS'].replace('%1', count))) {
    Code.workspace.clear();
    if (window.location.hash) {
      window.location.hash = '';
    }
  }
};

// Load the Code demo's language strings.
document.write('<script src="msg/' + Code.LANG + '.js"></script>\n');
// Load Blockly's language strings.
document.write('<script src="https://unpkg.com/blockly@9.3.3/msg/' + Code.LANG + '.js"></script>\n');
// ==========================================
// 自訂競賽專用積木：詢問並等待、詢問的答案、說出
// ==========================================
Blockly.defineBlocksWithJsonArray([
  {
    "type": "scratch_ask",
    "message0": "詢問 %1 並等待",
    "args0": [
      {
        "type": "input_value",
        "name": "QUESTION"
      }
    ],
    "previousStatement": null,
    "nextStatement": null,
    "colour": "#4C97FF",
    "tooltip": "讀取下一筆測試輸入資料",
    "helpUrl": ""
  },
  {
    "type": "scratch_answer",
    "message0": "詢問的答案",
    "output": null,
    "colour": "#4C97FF",
    "tooltip": "取得最近一次詢問的輸入內容",
    "helpUrl": ""
  },
  {
    "type": "scratch_say",
    "message0": "說出 %1",
    "args0": [
      {
        "type": "input_value",
        "name": "MESSAGE"
      }
    ],
    "previousStatement": null,
    "nextStatement": null,
    "colour": "#40BF4A",
    "tooltip": "輸出結果（用於比對正確答案）",
    "helpUrl": ""
  }
]);

// 定義積木轉譯成的 JavaScript 程式碼
Blockly.JavaScript['scratch_ask'] = function(block) {
  var question = Blockly.JavaScript.valueToCode(block, 'QUESTION', Blockly.JavaScript.ORDER_NONE) || "''";
  return '_scratchAsk(' + question + ');\n';
};

Blockly.JavaScript['scratch_answer'] = function(block) {
  return ['_scratchLastAnswer', Blockly.JavaScript.ORDER_ATOMIC];
};

Blockly.JavaScript['scratch_say'] = function(block) {
  var msg = Blockly.JavaScript.valueToCode(block, 'MESSAGE', Blockly.JavaScript.ORDER_NONE) || "''";
  return '_scratchSay(' + msg + ');\n';
};

// 預設測試執行引擎（尚未建立測資面板時，先用彈窗與結果視窗測試積木）
var _scratchLastAnswer = '';
var _scratchOutputs = [];
var _scratchTestInputs = null; // 未來測資系統會將陣列塞入此變數

function _scratchAsk(question) {
  var raw = '';
  if (Array.isArray(_scratchTestInputs)) {
    // 自動批改模式：依序從測資陣列取值，不跳出彈窗
    raw = _scratchTestInputs.length > 0 ? String(_scratchTestInputs.shift()) : '';
  } else {
    // 單次手動執行模式：跳出輸入框模擬使用者輸入
    var ans = window.prompt(question, '');
    raw = (ans !== null) ? ans : '';
  }

  // 模擬 Scratch / bDesigner 特性：若輸入為純數字（且非空字串），自動轉為數字型態，避免 10 + 1 變成 101
  if (raw.trim() !== '' && !isNaN(Number(raw))) {
    _scratchLastAnswer = Number(raw);
  } else {
    _scratchLastAnswer = raw;
  }
}

function _scratchSay(msg) {
  _scratchOutputs.push(String(msg));
  // 若非自動批改模式，直接跳出視窗顯示輸出結果
  if (!Array.isArray(_scratchTestInputs)) {
    window.alert('輸出結果：\n' + msg);
  }
}
// ==========================================
// 開啟檔案與儲存積木檔案功能 (.xml)
// ==========================================
Code.saveBlocksToFile = function() {
  var xmlDom = Blockly.Xml.workspaceToDom(Code.workspace);
  var xmlText = Blockly.Xml.domToPrettyText(xmlDom);
  var blob = new Blob([xmlText], {type: 'text/xml;charset=utf-8'});
  var url = URL.createObjectURL(blob);

  var filename = window.prompt('請輸入要儲存的檔案名稱：', 'blocks');
  if (!filename) {
    return; // 使用者按取消則不下載
  }
  if (!filename.toLowerCase().endsWith('.xml')) {
    filename += '.xml';
  }

  var a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

Code.loadBlocksFromFile = function(event) {
  var file = event.target.files[0];
  if (!file) {
    return;
  }
  var reader = new FileReader();
  reader.onload = function(e) {
    var xmlText = e.target.result;
    try {
      var xmlDom = Blockly.utils.xml.textToDom(xmlText);
      Code.workspace.clear();
      Blockly.Xml.domToWorkspace(xmlDom, Code.workspace);
      Code.tabClick('blocks');
    } catch (err) {
      window.alert('檔案格式錯誤，無法讀取積木：\n' + err);
    }
    // 清空 input 值，確保下次選取同一個檔案時仍會觸發 change 事件
    event.target.value = '';
  };
  reader.readAsText(file, 'UTF-8');
};

window.addEventListener('load', function() {
  var openBtn = document.getElementById('openFileButton');
  var saveBtn = document.getElementById('saveFileButton');
  var fileInput = document.getElementById('fileInput');

  if (saveBtn) {
    saveBtn.addEventListener('click', Code.saveBlocksToFile);
  }
  if (openBtn && fileInput) {
    openBtn.addEventListener('click', function() {
      fileInput.click();
    });
    fileInput.addEventListener('change', Code.loadBlocksFromFile);
  }
});
// ==========================================
// 自訂輸入輸出案例管理 & 自動批改測試引擎
// ==========================================
Code.customTestCases = [
  { input: '', expected: '' }
];

// 渲染彈窗內的測資列表
Code.renderTestCasesModal = function() {
  var container = document.getElementById('testCasesContainer');
  container.innerHTML = '';

  Code.customTestCases.forEach(function(item, idx) {
    var row = document.createElement('div');
    row.style.cssText = 'display: flex; align-items: flex-start; gap: 8px; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #ddd;';

    // 案例標題
    var label = document.createElement('span');
    label.textContent = '案例 #' + (idx + 1) + '：輸入:';
    label.style.cssText = 'font-size: 14px; padding-top: 6px; white-space: nowrap; font-weight: bold; color: #444;';

    // 輸入框（使用 textarea 支援多行測資，如 50 / 4 / 30 20 15 55）
    var inputArea = document.createElement('textarea');
    inputArea.rows = 2;
    inputArea.placeholder = '例如: 10 20\n(多行請直接換行)';
    inputArea.value = item.input;
    inputArea.style.cssText = 'flex: 1; padding: 5px 8px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; resize: vertical;';
    inputArea.addEventListener('input', function(e) {
      Code.customTestCases[idx].input = e.target.value;
    });

    var expLabel = document.createElement('span');
    expLabel.textContent = '預期輸出:';
    expLabel.style.cssText = 'font-size: 14px; padding-top: 6px; white-space: nowrap; font-weight: bold; color: #444;';

    // 預期輸出框
    var expArea = document.createElement('textarea');
    expArea.rows = 2;
    expArea.placeholder = '例如: 30';
    expArea.value = item.expected;
    expArea.style.cssText = 'flex: 1; padding: 5px 8px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; resize: vertical;';
    expArea.addEventListener('input', function(e) {
      Code.customTestCases[idx].expected = e.target.value;
    });

    // 刪除按鈕
    var delBtn = document.createElement('button');
    delBtn.textContent = '刪除';
    delBtn.style.cssText = 'background: #e53935; color: #fff; border: none; border-radius: 4px; padding: 6px 12px; cursor: pointer; margin-top: 2px; white-space: nowrap;';
    delBtn.addEventListener('click', function() {
      if (Code.customTestCases.length > 1) {
        Code.customTestCases.splice(idx, 1);
      } else {
        Code.customTestCases[0] = { input: '', expected: '' };
      }
      Code.renderTestCasesModal();
    });

    row.appendChild(label);
    row.appendChild(inputArea);
    row.appendChild(expLabel);
    row.appendChild(expArea);
    row.appendChild(delBtn);
    container.appendChild(row);
  });
};

// 執行所有自訂測資並彈出結果視窗
Code.runAllCustomTests = function() {
  var modal = document.getElementById('customTestModal');
  if (modal) {
    modal.style.display = 'none';
  }

  var code = Blockly.JavaScript.workspaceToCode(Code.workspace);
  var reportLines = ['=== 自訂測試案例驗證結果 ===\n'];
  var passCount = 0;
  var totalCount = Code.customTestCases.length;

  Code.customTestCases.forEach(function(tc, idx) {
    // 依換行拆解輸入資料，每次「詢問並等待」會依序讀取下一行
    var lines = tc.input === '' ? [] : tc.input.replace(/\r\n/g, '\n').split('\n');
    _scratchTestInputs = lines.slice();
    _scratchOutputs = [];
    _scratchLastAnswer = '';

    var errorMsg = null;
    var timeouts = 0;
    var checkTimeout = function() {
      if (timeouts++ > 1000000) {
        throw '無窮迴圈逾時 (Timeout)';
      }
    };

    try {
      Blockly.JavaScript.INFINITE_LOOP_TRAP = 'checkTimeout();\n';
      var execCode = Blockly.JavaScript.workspaceToCode(Code.workspace);
      Blockly.JavaScript.INFINITE_LOOP_TRAP = null;
      eval(execCode);
    } catch (e) {
      Blockly.JavaScript.INFINITE_LOOP_TRAP = null;
      errorMsg = String(e);
    }

    // 還原手動執行模式
    _scratchTestInputs = null;

    var actualOut = _scratchOutputs.join('\n').trim();
    var expectedOut = tc.expected.replace(/\r\n/g, '\n').trim();
    var isPass = (!errorMsg) && (actualOut === expectedOut);
    if (isPass) {
      passCount++;
    }

    var statusText = isPass ? '✓ 正確' : '✗ 錯誤';
    var logText = errorMsg ? errorMsg : (_scratchOutputs.length > 0 ? actualOut : '(無紀錄)');

    reportLines.push('案例 #' + (idx + 1) + ': ' + statusText);
    reportLines.push('  輸入: ' + JSON.stringify(tc.input));
    reportLines.push('  輸出: ' + JSON.stringify(actualOut));
    reportLines.push('  預期: ' + JSON.stringify(expectedOut));
    reportLines.push('  訊息: ' + logText + '\n');
  });

  reportLines.push('測試完成：通過 ' + passCount + ' / ' + totalCount + ' 個測試。');

  // 開啟與截圖相同的獨立結果視窗
  var resultWin = window.open('', 'CustomTestResultWin', 'width=560,height=440,menubar=no,toolbar=no,location=no,status=no');
  if (resultWin) {
    resultWin.document.open();
    resultWin.document.write(
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>自訂測試結果</title></head>' +
      '<body style="font-family: monospace; padding: 18px; background: #fff; color: #222; line-height: 1.6; white-space: pre-wrap;">' +
      reportLines.join('\n').replace(/</g, '&lt;').replace(/>/g, '&gt;') +
      '</body></html>'
    );
    resultWin.document.close();
    resultWin.focus();
  } else {
    // 若瀏覽器阻擋彈出視窗，改用 alert 顯示
    window.alert(reportLines.join('\n'));
  }
};

// 綁定彈窗與按鈕事件
window.addEventListener('load', function() {
  var addTestBtn = document.getElementById('addTestCaseBtn');
  var runTestsBtn = document.getElementById('runCustomTestsBtn');
  var modal = document.getElementById('customTestModal');
  var closeBtn = document.getElementById('closeTestModalBtn');
  var addMoreBtn = document.getElementById('addMoreCaseBtn');
  var modalRunBtn = document.getElementById('modalRunTestBtn');

  if (addTestBtn && modal) {
    addTestBtn.addEventListener('click', function() {
      Code.renderTestCasesModal();
      modal.style.display = 'flex';
    });
  }
  if (closeBtn && modal) {
    closeBtn.addEventListener('click', function() {
      modal.style.display = 'none';
    });
  }
  if (addMoreBtn) {
    addMoreBtn.addEventListener('click', function() {
      Code.customTestCases.push({ input: '', expected: '' });
      Code.renderTestCasesModal();
    });
  }
  if (modalRunBtn) {
    modalRunBtn.addEventListener('click', Code.runAllCustomTests);
  }
  if (runTestsBtn) {
    runTestsBtn.addEventListener('click', Code.runAllCustomTests);
  }
});


window.addEventListener('load', Code.init);
