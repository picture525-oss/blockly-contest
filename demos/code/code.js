/**
 * @license
 * Copyright 2012 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
'use strict';

var Code = {};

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

Code.LANGUAGE_RTL = ['ar', 'fa', 'he', 'lki'];
Code.workspace = null;

Code.getStringParamFromUrl = function(name, defaultValue) {
  var val = location.search.match(new RegExp('[?&]' + name + '=([^&]+)'));
  return val ? decodeURIComponent(val[1].replace(/\+/g, '%20')) : defaultValue;
};

Code.getLang = function() {
  var lang = Code.getStringParamFromUrl('lang', '');
  if (Code.LANGUAGE_NAME[lang] === undefined) {
    lang = 'zh-hant';
  }
  return lang;
};

Code.isRtl = function() {
  return Code.LANGUAGE_RTL.indexOf(Code.LANG) !== -1;
};

Code.loadBlocks = function(defaultXml) {
  try {
    var loadOnce = window.sessionStorage.loadOnceBlocks;
  } catch(e) {
    var loadOnce = null;
  }
  if ('BlocklyStorage' in window && window.location.hash.length > 1) {
    BlocklyStorage.retrieveXml(window.location.hash.substring(1));
  } else if (loadOnce) {
    delete window.sessionStorage.loadOnceBlocks;
    var xml = Blockly.utils.xml.textToDom(loadOnce);
    Blockly.Xml.domToWorkspace(xml, Code.workspace);
  } else if (defaultXml) {
    var xml = Blockly.utils.xml.textToDom(defaultXml);
    Blockly.Xml.domToWorkspace(xml, Code.workspace);
  } else if ('BlocklyStorage' in window) {
    window.setTimeout(BlocklyStorage.restoreBlocks, 0);
  }
};

Code.changeLanguage = function() {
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

Code.changeCodingLanguage = function() {
  var codeMenu = document.getElementById('code_menu');
  Code.tabClick(codeMenu.options[codeMenu.selectedIndex].value);
};

Code.bindClick = function(el, func) {
  if (typeof el === 'string') {
    el = document.getElementById(el);
  }
  if (!el) return;
  el.addEventListener('click', func, true);
  function touchFunc(e) {
    e.preventDefault();
    func(e);
  }
  el.addEventListener('touchend', touchFunc, true);
};

Code.importPrettify = function() {
  var script = document.createElement('script');
  script.setAttribute('src', 'https://cdn.jsdelivr.net/gh/google/code-prettify@master/loader/run_prettify.js');
  document.head.appendChild(script);
};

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
  return { height: height, width: width, x: x, y: y };
};

Code.LANG = Code.getLang();

Code.TABS_ = [
  'blocks', 'javascript', 'php', 'python', 'dart', 'lua', 'xml', 'json'
];

Code.TABS_DISPLAY_ = [
  'Blocks', 'JavaScript', 'PHP', 'Python', 'Dart', 'Lua', 'XML', 'JSON'
];

Code.selected = 'blocks';

Code.tabClick = function(clickedName) {
  if (document.getElementById('tab_xml').classList.contains('tabon')) {
    var xmlTextarea = document.getElementById('content_xml');
    var xmlText = xmlTextarea.value;
    var xmlDom = null;
    try {
      xmlDom = Blockly.utils.xml.textToDom(xmlText);
    } catch (e) {
      var q = window.confirm(
          MSG['parseError'].replace(/%1/g, 'XML').replace('%2', e));
      if (!q) return;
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
      if (!q) return;
    }
    if (json) {
      Blockly.serialization.workspaces.load(json, Code.workspace);
    }
  }

  if (document.getElementById('tab_blocks').classList.contains('tabon')) {
    Code.workspace.setVisible(false);
  }
  for (var i = 0; i < Code.TABS_.length; i++) {
    var name = Code.TABS_[i];
    var tab = document.getElementById('tab_' + name);
    tab.classList.add('taboff');
    tab.classList.remove('tabon');
    document.getElementById('content_' + name).style.visibility = 'hidden';
  }

  Code.selected = clickedName;
  var selectedTab = document.getElementById('tab_' + clickedName);
  selectedTab.classList.remove('taboff');
  selectedTab.classList.add('tabon');
  document.getElementById('content_' + clickedName).style.visibility = 'visible';
  Code.renderContent();

  var codeMenuTab = document.getElementById('tab_code');
  if (clickedName === 'blocks') {
    Code.workspace.setVisible(true);
    codeMenuTab.className = 'taboff';
  } else {
    codeMenuTab.className = 'tabon';
  }
  var codeMenu = document.getElementById('code_menu');
  for (var i = 0; i < codeMenu.options.length; i++) {
    if (codeMenu.options[i].value === clickedName) {
      codeMenu.selectedIndex = i;
      break;
    }
  }
  Blockly.svgResize(Code.workspace);
};

Code.renderContent = function() {
  var content = document.getElementById('content_' + Code.selected);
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

Code.attemptCodeGeneration = function(generator) {
  var content = document.getElementById('content_' + Code.selected);
  content.textContent = '';
  if (Code.checkAllGeneratorFunctionsDefined(generator)) {
    var code = generator.workspaceToCode(Code.workspace);
    content.textContent = code;
    content.className = content.className.replace('prettyprinted', '');
  }
};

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
    Blockly.dialog.alert(msg);
  }
  return valid;
};

Code.init = function() {
  Code.initLanguage();
  Blockly.Msg['VARIABLES_SET'] = '將 %1 設為 %2';
  Blockly.Msg['VARIABLES_CHANGE'] = '將 %1 的值增加 %2';
  Blockly.Msg['MATH_CHANGE'] = '將 %1 的值增加 %2';
  Blockly.Msg['MATH_CHANGE_TITLE'] = '將 %1 的值增加 %2';
  Blockly.Msg['TEXT_LENGTH_TITLE'] = '%1 的長度';
  Blockly.Msg['TEXT_CHARAT_FROM_START'] = '取得第#個字母';
  Blockly.Msg['TEXT_GET_SUBSTRING_START_FROM_START'] = '取得子字串從第#個字母';
  Blockly.Msg['TEXT_GET_SUBSTRING_END_FROM_START'] = '到 字元 #';

  // 強制覆蓋 math_change 積木的顯示文字為「將變數的值增加」
  if (Blockly.Blocks['math_change']) {
    Blockly.Blocks['math_change'].init = function() {
      this.jsonInit({
        "message0": "將 %1 的值增加 %2",
        "args0": [
          {
            "type": "field_variable",
            "name": "VAR",
            "variable": "%{BKY_MATH_CHANGE_TITLE_ITEM}"
          },
          {
            "type": "input_value",
            "name": "DELTA",
            "check": "Number"
          }
        ],
        "previousStatement": null,
        "nextStatement": null,
        "style": "variable_blocks",
        "helpUrl": "%{BKY_MATH_CHANGE_HELPURL}",
        "tooltip": "%{BKY_MATH_CHANGE_TOOLTIP}",
        "extensions": ["math_change_tooltip"]
      });
    };
  }

  var rtl = Code.isRtl();
  var container = document.getElementById('content_area');
  var onresize = function(e) {
    var bBox = Code.getBBox_(container);
    for (var i = 0; i < Code.TABS_.length; i++) {
      var el = document.getElementById('content_' + Code.TABS_[i]);
      el.style.top = bBox.y + 'px';
      el.style.left = bBox.x + 'px';
      el.style.height = bBox.height + 'px';
      el.style.height = (2 * bBox.height - el.offsetHeight) + 'px';
      el.style.width = bBox.width + 'px';
      el.style.width = (2 * bBox.width - el.offsetWidth) + 'px';
    }
    if (Code.workspace && Code.workspace.getToolbox().width) {
      document.getElementById('tab_blocks').style.minWidth =
          (Code.workspace.getToolbox().width - 38) + 'px';
    }
  };
  window.addEventListener('resize', onresize, false);

  for (var messageKey in MSG) {
    if (messageKey.indexOf('cat') === 0) {
      Blockly.Msg[messageKey.toUpperCase()] = MSG[messageKey];
    }
  }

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

  Blockly.JavaScript.addReservedWords('code,timeouts,checkTimeout');
  Code.loadBlocks('');

  if ('BlocklyStorage' in window) {
    BlocklyStorage.backupOnUnload(Code.workspace);
  }

  Code.tabClick(Code.selected);

  Code.bindClick('trashButton',
      function() {Code.discard(); Code.renderContent();});
  Code.bindClick('runButton', Code.runJS);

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
    if (e.target !== document.getElementById('tab_code')) return;
    Code.changeCodingLanguage();
  });

  onresize();
  Blockly.svgResize(Code.workspace);
  window.setTimeout(Code.importPrettify, 1);
};

Code.initLanguage = function() {
  var rtl = Code.isRtl();
  document.dir = rtl ? 'rtl' : 'ltr';
  document.head.parentElement.setAttribute('lang', Code.LANG);

  var languages = [];
  for (var lang in Code.LANGUAGE_NAME) {
    languages.push([Code.LANGUAGE_NAME[lang], lang]);
  }
  languages.sort(function(a, b) {
    if (a[0] > b[0]) return 1;
    if (a[0] < b[0]) return -1;
    return 0;
  });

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

  var codeMenu = document.getElementById('code_menu');
  codeMenu.options.length = 0;
  for (var i = 1; i < Code.TABS_.length; i++) {
    codeMenu.options.add(new Option(Code.TABS_DISPLAY_[i], Code.TABS_[i]));
  }
  codeMenu.addEventListener('change', Code.changeCodingLanguage);

  document.title += ' ' + MSG['title'];
  document.getElementById('title').textContent = MSG['title'];
  document.getElementById('tab_blocks').textContent = MSG['blocks'];
  document.getElementById('linkButton').title = MSG['linkTooltip'];
  document.getElementById('runButton').title = MSG['runTooltip'];
  document.getElementById('trashButton').title = MSG['trashTooltip'];
};

Code.runJS = function(event) {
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

document.write('<script src="msg/' + Code.LANG + '.js"></script>\n');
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
    "colour": "#5B80A5",
    "tooltip": "讀取下一筆測試輸入資料",
    "helpUrl": ""
  },
  {
    "type": "scratch_answer",
    "message0": "詢問的答案",
    "output": "Number",
    "colour": "#5B80A5",
    "tooltip": "取得最近一次詢問的數字輸入內容（預設為 0）",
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
    "colour": "#5BA58C",
    "tooltip": "輸出結果（用於比對正確答案）",
    "helpUrl": ""
  }
]);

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

var _scratchLastAnswer = 0;
var _scratchOutputs = [];
var _scratchTestInputs = null;

function _scratchAsk(question) {
  var raw = '';
  if (Array.isArray(_scratchTestInputs)) {
    raw = _scratchTestInputs.length > 0 ? String(_scratchTestInputs.shift()) : '';
  } else {
    var ans = window.prompt(question || '', '');
    raw = (ans !== null) ? ans : '';
  }

  if (raw.trim() === '') {
    _scratchLastAnswer = 0;
  } else if (!isNaN(Number(raw))) {
    _scratchLastAnswer = Number(raw);
  } else {
    _scratchLastAnswer = raw;
  }
}

function _scratchSay(msg) {
  _scratchOutputs.push(String(msg));
  if (!Array.isArray(_scratchTestInputs)) {
    window.alert('輸出結果：\n' + msg);
  }
}

// ==========================================
// 開啟檔案與儲存積木檔案功能 (.m5)
// ==========================================
Code.saveBlocksToFile = function() {
  var xmlDom = Blockly.Xml.workspaceToDom(Code.workspace);
  var xmlText = Blockly.Xml.domToPrettyText(xmlDom);
  var blob = new Blob([xmlText], {type: 'application/octet-stream'});
  var url = URL.createObjectURL(blob);

  var filename = window.prompt('請輸入要儲存的檔案名稱：', 'filename');
  if (!filename) {
    return;
  }
  filename = filename.replace(/\.xml$/i, '');
  if (!filename.toLowerCase().endsWith('.m5')) {
    filename += '.m5';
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

Code.renderTestCasesModal = function() {
  var container = document.getElementById('testCasesContainer');
  container.innerHTML = '';

  Code.customTestCases.forEach(function(item, idx) {
    var row = document.createElement('div');
    row.style.cssText = 'display: flex; align-items: flex-start; gap: 8px; margin-bottom: 12px; padding-bottom: 12px; border-bottom: 1px dashed #ddd;';

    var label = document.createElement('span');
    label.textContent = '案例 #' + (idx + 1) + '：輸入:';
    label.style.cssText = 'font-size: 14px; padding-top: 6px; white-space: nowrap; font-weight: bold; color: #444;';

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

    var expArea = document.createElement('textarea');
    expArea.rows = 2;
    expArea.placeholder = '例如: 30';
    expArea.value = item.expected;
    expArea.style.cssText = 'flex: 1; padding: 5px 8px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; resize: vertical;';
    expArea.addEventListener('input', function(e) {
      Code.customTestCases[idx].expected = e.target.value;
    });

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

Code.runAllCustomTests = function() {
  var modal = document.getElementById('customTestModal');
  if (modal) {
    modal.style.display = 'none';
  }

  var reportLines = ['=== 自訂測試案例驗證結果 ===\n'];
  var passCount = 0;
  var totalCount = Code.customTestCases.length;

  Code.customTestCases.forEach(function(tc, idx) {
    var lines = tc.input === '' ? [] : tc.input.replace(/\r\n/g, '\n').split('\n');
    _scratchTestInputs = lines.slice();
    _scratchOutputs = [];
    _scratchLastAnswer = 0;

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
  reportLines.push('  輸入:\n' + tc.input);
  reportLines.push('  輸出:\n' + actualOut);
  reportLines.push('  預期:\n' + expectedOut);
  reportLines.push('  訊息: ' + logText + '\n');
  });

  reportLines.push('測試完成：通過 ' + passCount + ' / ' + totalCount + ' 個測試。');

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
    window.alert(reportLines.join('\n'));
  }
};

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
// 確保在 Blockly 外部語系檔載入完成後，強制覆蓋積木文字
window.addEventListener('load', function() {
  Blockly.Msg['VARIABLES_SET'] = '將 %1 設為 %2';
  Blockly.Msg['VARIABLES_CHANGE'] = '將 %1 的值加 %2';
  Blockly.Msg['MATH_CHANGE'] = '將 %1 的值加 %2';
});

window.addEventListener('load', Code.init);
window.addEventListener('load', Code.init);

// ==========================================
// 完整九題題庫陣列（第 1 題 ~ 第 9 題）
// ==========================================
Code.problems = {
  '1': {
    title: '第 1 題：自動販賣機的補貨通知',
    desc: `學校走廊上有一台受歡迎的自動販賣機。為了確保飲料隨時充足，管理員小華每天會查看 N 個飲料格位的剩餘數量。`,
    spec: `請你幫小華寫一個程式，計算整台販賣機目前「總共還剩多少瓶飲料」，並且計算有幾個格位「缺貨」(剩餘數量低於 5 瓶)，需要小華去補貨。
任務一：把所有格位的剩餘量加起來，得到總數。
任務二：檢查每個格位，如果剩餘量小於 5，則補貨次數加 1。

【輸入格式】
第 1 筆輸入整數 N，代表飲料格位數量；接下來依序輸入 N 個整數，代表各格位的剩餘數量。
【輸出格式】
輸出總剩餘瓶數與需要補貨的格位數。`,
    samples: [
      { input: '5\n10\n2\n8\n3\n20', output: '43\n2', note: '總數 10+2+8+3+20 = 43；小於 5 瓶的有 2、3 共 2 個格位' },
      { input: '3\n0\n4\n0', output: '4\n3', note: '總數 4；3 個格位皆小於 5 瓶' },
      { input: '3\n10\n10\n10', output: '30\n0', note: '' },
      { input: '4\n4\n4\n4\n4', output: '16\n4', note: '' },
      { input: '5\n1\n2\n3\n4\n5', output: '15\n4', note: '' },
      { input: '6\n0\n10\n0\n10\n0\n10', output: '30\n3', note: '' }
    ]
  },
  '2': {
    title: '第 2 題：5 進位解碼',
    desc: `程式設計社的入社考題是一串神秘代碼。代碼由 A、B、C、D、E 五個字母組成，這其實是一個「5 進位」數字系統：A=0, B=1, C=2, D=3, E=4。`,
    spec: `例如密碼 B C 代表 5 進位的 12，換算成 10 進位就是 1 × 5 + 2 = 7。請編寫程式將密碼解碼為 10 進位數字。
權重計算：最右邊位數是 5 的 0 次方 (任何數的 0 次方為 1)，左邊一位是 5 的 1 次方，以此類推。將每個字母轉換為對應數值後，計算總和。

【輸入格式】
第 1 筆輸入密碼位數 N；接下來依序輸入 N 個大寫字母（A～E）。
【輸出格式】
輸出換算後的 10 進位整數。`,
    samples: [
      { input: '2\nB\nC', output: '7', note: '1×5 + 2 = 7' },
      { input: '3\nB\nA\nE', output: '29', note: '1×25 + 0×5 + 4 = 29' },
      { input: '1\nA', output: '0', note: '0' },
      { input: '2\nE\nE', output: '24', note: '' },
      { input: '3\nB\nA\nA', output: '25', note: '' },
      { input: '4\nB\nA\nA\nA', output: '125', note: '' }
    ]
  },
  '3': {
    title: '第 3 題：圖書館的舊書打包',
    desc: `學校圖書館正在進行舊書義賣，小華負責將舊書裝箱。`,
    spec: `為了節省箱子，小華決定採用一個策略：先把書按重量「由重到輕」排好。每次拿出一個新箱子時，優先嘗試放入最重的書，箱子剩下的空間如果放得下就放進去，放不下就跳過這本，試下一本較輕的書，直到所有書都檢查過一輪，這個箱子就封箱。接著拿新箱子重複上述步驟，直到所有書都裝完。
注意：箱子在封箱前要由重到輕，確認已經裝不下任何一本未裝箱的書了。

【輸入格式】
第 1 筆輸入箱子最大載重上限 W，第 2 筆輸入書本數量 N，接著依序輸入 N 本書的重量。
【輸出格式】
輸出總共需要幾個箱子。`,
    samples: [
      { input: '10\n5\n8\n5\n4\n3\n2', output: '3', note: '箱1裝(8+2)，箱2裝(5+4)，箱3裝(3)，共 3 箱' },
      { input: '20\n3\n10\n10\n10', output: '2', note: '箱1裝(10+10)，箱2裝(10)，共 2 箱' },
      { input: '5\n3\n2\n2\n2', output: '2', note: '' },
      { input: '10\n5\n9\n9\n5\n1\n1', output: '3', note: '' },
      { input: '100\n4\n60\n50\n40\n30', output: '2', note: '' },
      { input: '15\n6\n8\n7\n6\n5\n4\n3', output: '3', note: '' }
    ]
  },
  '4': {
    title: '第 4 題：校車廣播系統熱血指數統計',
    desc: `快樂國中一年級的戶外教學日終於到了！全班同學搭上了前往遊樂園的校車。然而，去程的高速公路意外地塞車了，同學們一個個開始打哈欠，甚至有人睡著了。
身為康樂股長的小明，手中掌握著一份班上同學投票選出的「熱門歌曲清單」。這份清單上的每一首歌都有一個對應的「熱血指數」。指數越高，代表這首歌越能讓大家 High 起來（抒情歌的指數可能很低，甚至可能是負的）。`,
    spec: `校車的廣播系統有一個特殊的限制：一次設定只能連續播放 K 首歌曲。小明需要從這份歌單中，挑選出連續的 K 首歌，使得這段時間內的「熱血指數總和」達到最高。請你寫一個程式幫助小明，在給定的歌單順序中，找出那一段連續 K 首歌的熱血總和最大是多少。

【輸入格式】
第 1 筆輸入連續播放歌曲數 K，第 2 筆輸入歌單總歌曲數 N，接著依序輸入 N 首歌的熱血指數。
【輸出格式】
輸出連續 K 首歌的最大熱血指數總和。`,
    samples: [
      { input: '3\n5\n10\n20\n30\n10\n50', output: '90', note: '最後三首 30+10+50 = 90 為最大' },
      { input: '2\n4\n5\n100\n100\n5', output: '200', note: '中間兩首 100+100 = 200 為最大' },
      { input: '2\n4\n1\n2\n3\n4', output: '7', note: '' },
      { input: '3\n5\n5\n5\n5\n5\n5', output: '15', note: '' },
      { input: '2\n5\n100\n10\n10\n10\n100', output: '110', note: '' },
      { input: '4\n8\n1\n2\n100\n100\n100\n2\n1\n1', output: '302', note: '' }
    ]
  },
  '5': {
    title: '第 5 題：大風吹搶位子',
    desc: `隔宿露營的晚會高潮，班聯會設計了一個刺激的「電子傳球大風吹」遊戲。全班 N 位同學圍繞營火坐成一圈，每個人身上都有一個原本的號碼牌（從 1 號到 N 號）。遊戲開始時，一顆發光的電子球從 1 號同學手中開始順時針傳遞。`,
    spec: `這顆電子球設定為傳遞 M 次爆炸：從目前拿球的人開始算第 1 次，傳給下一位算第 2 次...一直數到第 M 個人，持有球的那個人就被淘汰，必須立刻離開圓圈。被淘汰的人離開後，圓圈會縮小，球交給下一位還在圈子裡的同學，重新開始從 1 數到 M。遊戲持續進行，直到圓圈只剩下最後一位同學。請設計一個程式，算出最後留下的那位同學原本的號碼是多少。

【輸入格式】
第 1 筆輸入總人數 N，第 2 筆輸入淘汰報數 M。
【輸出格式】
輸出最後留下來的同學原本的號碼。`,
    samples: [
      { input: '5\n2', output: '3', note: '從1號開始依次淘汰 2、4、1、5 號，最後贏家是 3 號' },
      { input: '4\n1', output: '4', note: '' },
      { input: '3\n1', output: '3', note: '' },
      { input: '4\n2', output: '1', note: '' },
      { input: '5\n3', output: '4', note: '' },
      { input: '7\n4', output: '2', note: '' }
    ]
  },
  '6': {
    title: '第 6 題：園遊會攤位熱度分析',
    desc: `園遊會地圖由「路口」和「走道」組成。學生會想知道哪個路口連接了最多條走道（最熱門交會點），以便安排引導人員。`,
    spec: `1. 給定路口數 N 與走道數 E。
2. 統計每個路口連接的走道數量。
3. 輸出連接數最多的路口編號（若數量相同，輸出編號較小的）。

【輸入格式】
• 第 1 筆：整數 N（路口數）。
• 第 2 筆：整數 E（走道數）。
• 接下來 E 筆：代表每條走道的一端（起點列表）。
• 再接下來 E 筆：代表每條走道的另一端（終點列表）。
（起點第 i 個數字與終點第 i 個數字代表一條連接的走道。例如：起點為 1 2 3，終點為 2 3 4，代表連接為 1-2、2-3、3-4）
【輸出格式】
輸出一個整數（最熱門路口編號）。`,
    samples: [
      { input: '3\n2\n1\n1\n2\n3', output: '1', note: '走道為 1-2、1-3，路口 1 連接 2 條為最多' },
      { input: '4\n3\n1\n2\n3\n2\n3\n4', output: '2', note: '路口 2 與 3 各連接 2 條，編號較小為 2' },
      { input: '3\n2\n1\n2\n2\n3', output: '2', note: '' },
      { input: '4\n3\n1\n1\n1\n2\n3\n4', output: '1', note: '' },
      { input: '5\n4\n1\n2\n3\n4\n2\n3\n4\n5', output: '2', note: '' },
      { input: '5\n5\n1\n2\n3\n4\n5\n2\n3\n4\n5\n1', output: '1', note: '' }
    ]
  },
  '7': {
    title: '第 7 題：園遊會尋找幸運抽獎號',
    desc: `園遊會中最熱門的攤位是「幸運跳格子」挑戰賽。地上畫了一排共有 N 格的格子（編號從 1 到 N）。參賽者從起點（第 0 格）出發，每次跳躍只能選擇「跳 1 格」或「跳 2 格」。`,
    spec: `例如：要跳到第 3 格，可以有三種跳法：(1, 1, 1)、(1, 2)、(2, 1)。
學生會長想知道，如果要剛好停在第 N 格領取大獎，總共有多少種不同的跳法組合？若剛好停在第 N 格可能的走法數為 F(N) 種，我們可觀察到：
F(1) = 1 , F(2) = 2 , F(3) = F(2) + F(1) = 3 , F(4) = F(3) + F(2) = 5 , ...

【輸入格式】
一個整數 N，代表目標格子。
【輸出格式】
輸出一個整數，代表到達第 N 格的總跳法數。`,
    samples: [
      { input: '3', output: '3', note: '(1,1,1)、(1,2)、(2,1) 共 3 種' },
      { input: '4', output: '5', note: '' },
      { input: '1', output: '1', note: '' },
      { input: '5', output: '8', note: '' },
      { input: '7', output: '21', note: '' },
      { input: '10', output: '89', note: '' }
    ]
  },
  '8': {
    title: '第 8 題：園遊會人潮高峰期',
    desc: `一年一度的校慶園遊會順利落幕了！學生會決定用數據來說話。他們在校門口和各個攤位區安裝了「人流感測器」，感測器每隔一段時間就會記錄一次「人潮淨流量」：
如果是正數 (例如 +50)：代表進來的人比出去的人多，人潮正在累積。
如果是負數 (例如 -30)：代表離開的人比進來的人多，人潮正在消散。`,
    spec: `學生會長小華想要找出一斷連續的時間區間，這段時間內的「淨流量總和」是最大的。請注意，如果所有可能的區間總和都是負數，請直接輸出 0。

【輸入格式】
• 第 1 筆：一個整數 N，代表總共記錄了 N 筆時段的數據。
• 接下來 N 筆：依序代表第 1 個時段到第 N 個時段的人潮淨流量（有正有負）。
【輸出格式】
輸出一個整數（最大和）；如果所有可能的區間總和都是負數，請輸出 0。`,
    samples: [
      { input: '3\n-1\n2\n-1', output: '2', note: '取第 2 時段 2 為最大' },
      { input: '4\n-5\n-2\n-9\n-1', output: '0', note: '全為負數，輸出 0' },
      { input: '3\n1\n2\n3', output: '6', note: '' },
      { input: '4\n-1\n-2\n-3\n-4', output: '0', note: '' },
      { input: '5\n2\n-1\n2\n-1\n2', output: '4', note: '' },
      { input: '6\n-2\n5\n-1\n5\n-10\n2', output: '9', note: '' }
    ]
  },
  '9': {
    title: '第 9 題：園遊會場地復原大作戰',
    desc: `熱鬧的園遊會終於圓滿落幕了！現在是最後的場地復原時間。操場的跑道旁整齊地排列著 N 堆分類好的垃圾包。為了避免混亂，每位志工必須負責清理「連續」的幾堆垃圾，不能跳著拿（例如：小明不能拿了第 1 堆又跑去拿第 3 堆，他必須拿第 1、2、3 堆這樣連續的一段）。`,
    spec: `你是衛生組長，你有 M 位志工可以調度。你的目標是：「讓工作量最重的那位志工，搬運的重量越輕越好」。
換句話說，你要把這一列垃圾切成 M 段，分配給 M 個人，請你計算出在最完美的分配策略下，那個「搬最多重量的人」，他最少只需要搬多少公斤？

【輸入格式】
• 第 1 筆：整數 M（志工人數）。
• 第 2 筆：整數 N（垃圾堆數）。
• 接下來 N 筆：N 個整數（各堆垃圾重量）。
【輸出格式】
輸出一個整數（最小化的最大工作量）。`,
    samples: [
      { input: '2\n5\n2\n4\n3\n6\n5', output: '11', note: '切成 (2,4,3)=9 與 (6,5)=11，最大工作量最小為 11' },
      { input: '3\n3\n10\n20\n30', output: '30', note: '每人各搬 1 堆，最大為 30' },
      { input: '2\n3\n1\n1\n1', output: '2', note: '' },
      { input: '3\n3\n10\n20\n30', output: '30', note: '' },
      { input: '2\n4\n10\n20\n30\n40', output: '60', note: '' },
      { input: '3\n6\n1\n2\n3\n4\n5\n6', output: '9', note: '' }
    ]
  }
};

// 根據網址參數 ?value=1~9 渲染右側單一題目面板
Code.renderProblemPanel = function() {
  var panel = document.getElementById('problem_panel');
  if (!panel) return;

  var problemId = Code.getStringParamFromUrl('value', '1');
  var prob = Code.problems[problemId] || Code.problems['1'];

  // 產生第 1 題 ~ 第 9 題快速切換列
  var navHtml = '<div style="text-align: center; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #eee;">';
  for (var i = 1; i <= 9; i++) {
    var activeStyle = (String(i) === String(problemId))
      ? 'background: #1a5fb4; color: #fff; font-weight: bold;'
      : 'background: #f0f0f0; color: #333;';
    navHtml += '<a href="?value=' + i + '" style="display: inline-block; margin: 2px 3px; padding: 3px 7px; border-radius: 4px; text-decoration: none; font-size: 12px; ' + activeStyle + '">第' + i + '題</a>';
  }
  navHtml += '</div>';

  var rowsHtml = '';
  prob.samples.forEach(function(s) {
    var safeIn = s.input.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    var safeOut = s.output.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    var safeNote = (s.note || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    rowsHtml +=
      '<tr valign="top">' +
        '<td style="font-family: monospace; white-space: pre-line;">' + safeIn + '</td>' +
        '<td style="font-family: monospace; white-space: pre-line;">' + safeOut + '</td>' +
        '<td>' + safeNote + '</td>' +
      '</tr>';
  });

  panel.innerHTML =
    navHtml +
    '<h2 style="text-align: center; color: #1a5fb4; margin-top: 8px;">' + prob.title + '</h2>' +
    '<h4 style="text-align: center; margin-bottom: 6px;">問題描述</h4>' +
    '<p style="font-size: 14px; margin-top: 0; white-space: pre-line;">' + prob.desc + '</p>' +
    '<h4 style="text-align: center; margin-bottom: 6px;">題目說明</h4>' +
    '<p style="font-size: 14px; margin-top: 0; white-space: pre-line;">' + prob.spec + '</p>' +
    '<h4 style="text-align: center; margin-bottom: 6px;">範例格式</h4>' +
    '<table border="1" cellspacing="0" cellpadding="6" width="100%" style="border-collapse: collapse; font-size: 13px; border-color: #333;">' +
      '<tr style="background: #f2f2f2; text-align: left;">' +
        '<th width="28%">使用者輸入</th>' +
        '<th width="18%">輸出</th>' +
        '<th width="54%">範例說明</th>' +
      '</tr>' +
      rowsHtml +
    '</table>';

  if (prob.samples && prob.samples.length > 0) {
    Code.customTestCases = prob.samples.map(function(s) {
      return { input: s.input, expected: s.output };
    });
  }
};

window.addEventListener('load', Code.renderProblemPanel);