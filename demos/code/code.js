/**
 * @license
 * Copyright 2012 Google LLC
 * SPDX-License-Identifier: Apache-2.0
 */
'use strict';

var Code = {};

Code.LANGUAGE_NAME = {
  'ar': '塈?媢堭堥?堜',
  'be-tarask': 'Tara禳kievica',
  'br': 'Brezhoneg',
  'ca': 'Catal?',
  'cs': '?esky',
  'da': 'Dansk',
  'de': 'Deutsch',
  'el': '?弇弇庢彖庣庥峎',
  'en': 'English',
  'es': 'Espa簽ol',
  'et': 'Eesti',
  'fa': '?塈堭堻?',
  'fr': 'Fran癟ais',
  'he': '蛁?蚳?蛌',
  'hr': 'Hrvatski',
  'hrx': 'Hunsrik',
  'hu': 'Magyar',
  'ia': 'Interlingua',
  'is': '?slenska',
  'it': 'Italiano',
  'ja': '?交隤?,
  'kab': 'Kabyle',
  'ko': '?筏??,
  'mk': '?訄郕迮迡郋郇?郕邽',
  'ms': 'Bahasa Melayu',
  'nb': 'Norsk Bokm疇l',
  'nl': 'Nederlands, Vlaams',
  'oc': 'Lenga d\'簷c',
  'pl': 'Polski',
  'pms': 'Piemont癡is',
  'pt-br': 'Portugu礙s Brasileiro',
  'ro': 'Rom璽n?',
  'ru': '????郕邽邿',
  'sc': 'Sardu',
  'sk': 'Sloven?ina',
  'sr': '苤?郈?郕邽',
  'sv': 'Svenska',
  'ta': '鉈戈悅鉈賴捎鉒?,
  'th': '鉊葡鉊拈葡鉆?鉊?,
  'tlh': 'tlhIngan Hol',
  'tr': 'T羹rk癟e',
  'uk': '苺郕?訄?郇??郕訄',
  'vi': 'Ti廕積g Vi廙',
  'zh-hans': '蝞雿葉??,
  'zh-hant': '甇??銝剜?'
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
  Blockly.Msg['VARIABLES_SET'] = '撠?%1 閮剔 %2';
  Blockly.Msg['VARIABLES_CHANGE'] = '撠?%1 ?澆???%2';
  Blockly.Msg['MATH_CHANGE'] = '撠?%1 ?澆???%2';
  Blockly.Msg['MATH_CHANGE_TITLE'] = '撠?%1 ?澆???%2';
  Blockly.Msg['TEXT_LENGTH_TITLE'] = '%1 ?摨?;
  Blockly.Msg['TEXT_CHARAT_FROM_START'] = '??蝚???瘥?;
  Blockly.Msg['TEXT_GET_SUBSTRING_START_FROM_START'] = '??摮?銝脣?蝚???瘥?;
  Blockly.Msg['TEXT_GET_SUBSTRING_END_FROM_START'] = '??摮? #';

  // 撘瑕閬? math_change 蝛?＊蝷箸?摮??霈?澆???  if (Blockly.Blocks['math_change']) {
    Blockly.Blocks['math_change'].init = function() {
      this.jsonInit({
        "message0": "撠?%1 ?澆???%2",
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
// ?芾?蝡嗉魚撠蝛嚗岷?蒂蝑??岷??蝑??牧??// ==========================================
Blockly.defineBlocksWithJsonArray([
  {
    "type": "scratch_ask",
    "message0": "閰Ｗ? %1 銝衣?敺?,
    "args0": [
      {
        "type": "input_value",
        "name": "QUESTION"
      }
    ],
    "previousStatement": null,
    "nextStatement": null,
    "colour": "#5B80A5",
    "tooltip": "霈??銝蝑葫閰西撓?亥???,
    "helpUrl": ""
  },
  {
    "type": "scratch_answer",
    "message0": "閰Ｗ???獢?,
    "output": "Number",
    "colour": "#5B80A5",
    "tooltip": "???餈?甈∟岷???詨?頛詨?批捆嚗?閮剔 0嚗?,
    "helpUrl": ""
  },
  {
    "type": "scratch_say",
    "message0": "隤芸 %1",
    "args0": [
      {
        "type": "input_value",
        "name": "MESSAGE"
      }
    ],
    "previousStatement": null,
    "nextStatement": null,
    "colour": "#5BA58C",
    "tooltip": "頛詨蝯?嚗?潭?撠迤蝣箇?獢?",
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
    window.alert('頛詨蝯?嚗n' + msg);
  }
}

// ==========================================
// ??瑼??摮??冽?獢???(.m5)
// ==========================================
Code.saveBlocksToFile = function() {
  var xmlDom = Blockly.Xml.workspaceToDom(Code.workspace);
  var xmlText = Blockly.Xml.domToPrettyText(xmlDom);
  var blob = new Blob([xmlText], {type: 'application/octet-stream'});
  var url = URL.createObjectURL(blob);

  var filename = window.prompt('隢撓?亥??脣???獢?蝔梧?', 'filename');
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
      window.alert('瑼??澆??航炊嚗瘜????剁?\n' + err);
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
// ?芾?頛詨頛詨獢?蝞∠? & ?芸??寞皜祈岫撘?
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
    label.textContent = '獢? #' + (idx + 1) + '嚗撓??';
    label.style.cssText = 'font-size: 14px; padding-top: 6px; white-space: nowrap; font-weight: bold; color: #444;';

    var inputArea = document.createElement('textarea');
    inputArea.rows = 2;
    inputArea.placeholder = '靘?: 10 20\n(憭?隢?交?銵?';
    inputArea.value = item.input;
    inputArea.style.cssText = 'flex: 1; padding: 5px 8px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; resize: vertical;';
    inputArea.addEventListener('input', function(e) {
      Code.customTestCases[idx].input = e.target.value;
    });

    var expLabel = document.createElement('span');
    expLabel.textContent = '??頛詨:';
    expLabel.style.cssText = 'font-size: 14px; padding-top: 6px; white-space: nowrap; font-weight: bold; color: #444;';

    var expArea = document.createElement('textarea');
    expArea.rows = 2;
    expArea.placeholder = '靘?: 30';
    expArea.value = item.expected;
    expArea.style.cssText = 'flex: 1; padding: 5px 8px; border: 1px solid #ccc; border-radius: 4px; font-family: monospace; resize: vertical;';
    expArea.addEventListener('input', function(e) {
      Code.customTestCases[idx].expected = e.target.value;
    });

    var delBtn = document.createElement('button');
    delBtn.textContent = '?芷';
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

  var reportLines = ['=== ?芾?皜祈岫獢?撽?蝯? ===\n'];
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
        throw '?∠狙餈游??暹? (Timeout)';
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

    var statusText = isPass ? '??甇?Ⅱ' : '???航炊';
    var logText = errorMsg ? errorMsg : (_scratchOutputs.length > 0 ? actualOut : '(?∠???');

reportLines.push('獢? #' + (idx + 1) + ': ' + statusText);
  reportLines.push('  頛詨:\n' + tc.input);
  reportLines.push('  頛詨:\n' + actualOut);
  reportLines.push('  ??:\n' + expectedOut);
  reportLines.push('  閮: ' + logText + '\n');
  });

  reportLines.push('皜祈岫摰?嚗? ' + passCount + ' / ' + totalCount + ' ?葫閰艾?);

  var resultWin = window.open('', 'CustomTestResultWin', 'width=560,height=440,menubar=no,toolbar=no,location=no,status=no');
  if (resultWin) {
    resultWin.document.open();
    resultWin.document.write(
      '<!DOCTYPE html><html><head><meta charset="utf-8"><title>?芾?皜祈岫蝯?</title></head>' +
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
// 蝣箔???Blockly 憭隤頂瑼??亙???嚗撥?嗉????冽?摮?window.addEventListener('load', function() {
  Blockly.Msg['VARIABLES_SET'] = '撠?%1 閮剔 %2';
  Blockly.Msg['VARIABLES_CHANGE'] = '撠?%1 ?澆? %2';
  Blockly.Msg['MATH_CHANGE'] = '撠?%1 ?澆? %2';
});

window.addEventListener('load', Code.init);
window.addEventListener('load', Code.init);

// ==========================================
// 摰銋?憿澈???嚗洵 1 憿?~ 蝚?9 憿?
// ==========================================
Code.problems = {
  '1': {
    title: '蝚?1 憿??芸?鞎抵都璈?鋆疏?',
    desc: `摮豢韏啣?銝?銝?啣?甇∟???痔鞈???鈭Ⅱ靽ㄡ???頞喉?蝞∠??∪??舀?憭拇??亦? N ?ㄡ?雿??拚??賊??,
    spec: `隢?撟怠??臬神銝??撘?閮??游鞎抵都璈?蜇?梢??拙?撠憌脫???銝虫?閮??嗾?雿撩鞎具??拚??賊?雿 5 ??嚗?閬??臬鋆疏??隞餃?銝嚗???雿??拚???韏瑚?嚗??啁蜇?詻?隞餃?鈭?瑼Ｘ瘥雿?憒??拚?????5嚗?鋆疏甈⊥??1??
?撓?交撘?蝚?1 蝑撓?交??N嚗誨銵券ㄡ?雿???乩?靘?摨撓??N ??賂?隞?”?雿??拚??賊????撓?箸撘?頛詨蝮賢擗?貉??閬?鞎函??潔??詻,
    samples: [
      { input: '5\n10\n2\n8\n3\n20', output: '43\n2', note: '蝮賣 10+2+8+3+20 = 43嚗???5 ?嗥???2?? ??2 ?雿? },
      { input: '3\n0\n4\n0', output: '4\n3', note: '蝮賣 4嚗? ?雿?撠 5 ?? },
      { input: '3\n10\n10\n10', output: '30\n0', note: '' },
      { input: '4\n4\n4\n4\n4', output: '16\n4', note: '' },
      { input: '5\n1\n2\n3\n4\n5', output: '15\n4', note: '' },
      { input: '6\n0\n10\n0\n10\n0\n10', output: '30\n3', note: '' }
    ]
  },
  '2': {
    title: '蝚?2 憿?5 ?脖?閫?Ⅳ',
    desc: `蝔?閮剛?蝷曄??亦冗???臭?銝脩?蝘誨蝣潦誨蝣潛 A???? 鈭?瘥????撖行銝?? ?脖??摮頂蝯梧?A=0, B=1, C=2, D=3, E=4?,
    spec: `靘?撖Ⅳ B C 隞?” 5 ?脖???12嚗?蝞? 10 ?脖?撠望 1 ? 5 + 2 = 7??蝺典神蝔?撠?蝣潸圾蝣潛 10 ?脖??詨???甈?閮?嚗??喲?雿??5 ??0 甈⊥ (隞颱??貊? 0 甈⊥??1)嚗椰??雿 5 ??1 甈⊥嚗誑甇日??具?瘥?瘥??撠??詨澆?嚗?蝞蜇??
?撓?交撘?蝚?1 蝑撓?亙?蝣潔???N嚗銝?靘?頛詨 N ?之撖怠?瘥?A嚚嚗??撓?箸撘?頛詨??敺? 10 ?脖??湔?,
    samples: [
      { input: '2\nB\nC', output: '7', note: '1?5 + 2 = 7' },
      { input: '3\nB\nA\nE', output: '29', note: '1?25 + 0?5 + 4 = 29' },
      { input: '1\nA', output: '0', note: '0' },
      { input: '2\nE\nE', output: '24', note: '' },
      { input: '3\nB\nA\nA', output: '25', note: '' },
      { input: '4\nB\nA\nA\nA', output: '125', note: '' }
    ]
  },
  '3': {
    title: '蝚?3 憿??擗函????',
    desc: `摮豢?擗冽迤?券脰??蝢抵都嚗??航?鞎砍??鋆拳?,
    spec: `?箔?蝭?拳摮?撠瘙箏??∠銝???伐????豢?????頛?憟賬?甈⊥?箔??蝞勗????芸??岫?曉????賂?蝞勗??拐??征???敺?撠望?脣嚗銝?撠梯歲?嚗岫銝??祈?頛??賂??游???賣炎?仿?銝頛迎??拳摮停撠拳???啁拳摮?銴?餈唳郊撽??游???質?摰?瘜冽?嚗拳摮撠拳???梢??啗?嚗Ⅱ隤歇蝬?銝?隞颱?銝?祆鋆拳?鈭?
?撓?交撘?蝚?1 蝑撓?亦拳摮?憭扯?????W嚗洵 2 蝑撓?交?祆??N嚗??摨撓??N ?祆?????撓?箸撘?頛詨蝮賢?閬嗾?拳摮,
    samples: [
      { input: '10\n5\n8\n5\n4\n3\n2', output: '3', note: '蝞?鋆?8+2)嚗拳2鋆?5+4)嚗拳3鋆?3)嚗 3 蝞? },
      { input: '20\n3\n10\n10\n10', output: '2', note: '蝞?鋆?10+10)嚗拳2鋆?10)嚗 2 蝞? },
      { input: '5\n3\n2\n2\n2', output: '2', note: '' },
      { input: '10\n5\n9\n9\n5\n1\n1', output: '3', note: '' },
      { input: '100\n4\n60\n50\n40\n30', output: '2', note: '' },
      { input: '15\n6\n8\n7\n6\n5\n4\n3', output: '3', note: '' }
    ]
  },
  '4': {
    title: '蝚?4 憿??∟?撱?蝟餌絞?梯??蝯梯?',
    desc: `敹急??葉銝撟渡??憭?摮豢蝯?唬?嚗?剖?摮豢銝????????∟?????餌????頝舀?憭憛?鈭??飛????憪???嚗??單?鈭箇????頨怎摨瑟??⊿?????葉???隞賜銝?摮豢?蟡券?箇???甇皜?遢皜銝?瘥?擐??賣?銝?????銵????貉?擃?隞?”??甇??質?憭批振 High 韏瑚?嚗??????詨?賢?雿???航?航????,
    spec: `?∟??誨?剔頂蝯望?銝?畾??嚗?甈∟身摰?賡???剜 K 擐??脯???閬??遢甇銝哨???粹????K 擐?嚗蝙敺挾???抒??銵?蝮賢????唳?擃?雿神銝??撘鼠?拙????函策摰?甇??銝哨??曉???畾菟?? K 擐??銵蝮賢??憭扳憭???
?撓?交撘?蝚?1 蝑撓?仿???剜甇??K嚗洵 2 蝑撓?交??桃蜇甇??N嚗??摨撓??N 擐??銵????撓?箸撘?頛詨??? K 擐???憭抒銵?蝮賢??,
    samples: [
      { input: '3\n5\n10\n20\n30\n10\n50', output: '90', note: '?敺?擐?30+10+50 = 90 ?箸?憭? },
      { input: '2\n4\n5\n100\n100\n5', output: '200', note: '銝剝??拚? 100+100 = 200 ?箸?憭? },
      { input: '2\n4\n1\n2\n3\n4', output: '7', note: '' },
      { input: '3\n5\n5\n5\n5\n5\n5', output: '15', note: '' },
      { input: '2\n5\n100\n10\n10\n10\n100', output: '110', note: '' },
      { input: '4\n8\n1\n2\n100\n100\n100\n2\n1\n1', output: '302', note: '' }
    ]
  },
  '5': {
    title: '蝚?5 憿?憭折◢?寞雿?',
    desc: `?挪?脩?????瞏殷??剛?身閮?銝?瞈?摮?之憸典???脯??N 雿?摮詨?蝜??怠?????瘥犖頨思??賣?銝???祉??Ⅳ??敺?1 ? N ?????脤?憪?嚗?憿???餃??? 1 ??摮豢?銝剝?憪????喲??,
    spec: `???餃??身摰?喲? M 甈∠??賂?敺???鈭粹?憪?蝚?1 甈∴??喟策銝?雿?蝚?2 甈?..銝?湔?啁洵 M ?犖嚗?????犖撠梯◤瘛掠嚗????駁???◤瘛掠?犖?ａ?敺????葬撠??漱蝯虫?銝雿??典?摮ㄐ??摮賂????敺?1 ?詨 M???脫?蝥脰?嚗?啣???拐??敺?雿?摮詻?閮剛?銝??撘?蝞?敺?銝?????飛???蝣潭憭???
?撓?交撘?蝚?1 蝑撓?亦蜇鈭箸 N嚗洵 2 蝑撓?交?瘙啣??M???撓?箸撘?頛詨?敺?銝???摮詨??祉??Ⅳ?,
    samples: [
      { input: '5\n2', output: '3', note: '敺???憪?甈⊥?瘙?2?????? ???敺?摰嗆 3 ?? },
      { input: '4\n1', output: '4', note: '' },
      { input: '3\n1', output: '3', note: '' },
      { input: '4\n2', output: '1', note: '' },
      { input: '5\n3', output: '4', note: '' },
      { input: '7\n4', output: '2', note: '' }
    ]
  },
  '6': {
    title: '蝚?6 憿????雿摨血???,
    desc: `?????楝????粥???飛???喟??楝???鈭?憭?韏圈?嚗??梢?鈭斗?暺?嚗誑靘踹???撠犖?～,
    spec: `1. 蝯血?頝臬??N ?粥? E??2. 蝯梯?瘥楝????粥???3. 頛詨???豢?憭?頝臬蝺刻?嚗?賊??詨?嚗撓?箇楊??撠?嚗?
?撓?交撘???蝚?1 蝑??湔 N嚗楝??嚗???蝚?2 蝑??湔 E嚗粥?嚗????乩?靘?E 蝑?隞?”瘥?韏圈???蝡荔?韏琿??”嚗????銝? E 蝑?隞?”瘥?韏圈??銝蝡荔?蝯??”嚗?嚗絲暺洵 i ?摮?蝯?蝚?i ?摮誨銵其?璇??粥??憒?韏琿???1 2 3嚗?暺 2 3 4嚗誨銵券???1-2??-3??-4嚗??撓?箸撘?頛詨銝??賂???梢?頝臬蝺刻?嚗,
    samples: [
      { input: '3\n2\n1\n1\n2\n3', output: '1', note: '韏圈???1-2??-3嚗楝??1 ?? 2 璇?憭? },
      { input: '4\n3\n1\n2\n3\n2\n3\n4', output: '2', note: '頝臬 2 ??3 ?? 2 璇?蝺刻?頛???2' },
      { input: '3\n2\n1\n2\n2\n3', output: '2', note: '' },
      { input: '4\n3\n1\n1\n1\n2\n3\n4', output: '1', note: '' },
      { input: '5\n4\n1\n2\n3\n4\n2\n3\n4\n5', output: '2', note: '' },
      { input: '5\n5\n1\n2\n3\n4\n5\n2\n3\n4\n5\n1', output: '1', note: '' }
    ]
  },
  '7': {
    title: '蝚?7 憿??????曉兢???',
    desc: `???葉??梢??雿?兢?歲?澆????啗魚?銝鈭????N ?潛??澆?嚗楊?? 1 ??N嚗?鞈質?韏琿?嚗洵 0 ?潘??箇嚗?甈∟歲頨?賡?歲 1 ?潦??歲 2 ?潦,
    spec: `靘?嚗?頝喳蝚?3 ?潘??臭誑??蝔株歲瘜?(1, 1, 1)??1, 2)??2, 1)??摮貊???喟??憒?閬?憟賢??函洵 N ?潮??之??蝮賢??撠車銝??歲瘜????亙?憟賢??函洵 N ?澆?賜?韏唳??貊 F(N) 蝔殷??閫撖嚗?F(1) = 1 , F(2) = 2 , F(3) = F(2) + F(1) = 3 , F(4) = F(3) + F(2) = 5 , ...

?撓?交撘?銝???N嚗誨銵函璅摮??撓?箸撘?頛詨銝??賂?隞?”?圈?蝚?N ?潛?蝮質歲瘜?,
    samples: [
      { input: '3', output: '3', note: '(1,1,1)??1,2)??2,1) ??3 蝔? },
      { input: '4', output: '5', note: '' },
      { input: '1', output: '1', note: '' },
      { input: '5', output: '8', note: '' },
      { input: '7', output: '21', note: '' },
      { input: '10', output: '89', note: '' }
    ]
  },
  '8': {
    title: '蝚?8 憿????犖瞏桅?撜唳?',
    desc: `銝撟港?摨衣??⊥?????抵撟?嚗飛??瘙箏??冽??隤芾店????⊿?????雿?摰?鈭犖瘚?皜砍???葫?冽???畾菜??停????甈～犖瞏格楊瘚???
憒??舀迤??(靘? +50)嚗誨銵券脖??犖瘥?餌?鈭箏?嚗犖瞏格迤?函敞蝛?憒??航???(靘? -30)嚗誨銵券??鈭箸??脖??犖憭?鈭箸蔭甇?瘨?,
    spec: `摮貊??撠?唾??曉銝?琿?????????挾???抒??楊瘚?蝮賢???憭抒???瘜冽?嚗?????賜???蜇??航??賂?隢?亥撓??0??
?撓?交撘???蝚?1 蝑?銝???N嚗誨銵函蜇?梯??? N 蝑?畾萇??豢??????乩?靘?N 蝑?靘?隞?”蝚?1 ??畾萄蝚?N ??畾萇?鈭箸蔭瘛冽????迤??嚗??撓?箸撘?頛詨銝??賂??憭批?嚗?憒????賜???蜇??航??賂?隢撓??0?,
    samples: [
      { input: '3\n-1\n2\n-1', output: '2', note: '?洵 2 ?挾 2 ?箸?憭? },
      { input: '4\n-5\n-2\n-9\n-1', output: '0', note: '?函鞎嚗撓??0' },
      { input: '3\n1\n2\n3', output: '6', note: '' },
      { input: '4\n-1\n-2\n-3\n-4', output: '0', note: '' },
      { input: '5\n2\n-1\n2\n-1\n2', output: '4', note: '' },
      { input: '6\n-2\n5\n-1\n5\n-10\n2', output: '9', note: '' }
    ]
  },
  '9': {
    title: '蝚?9 憿?????啣儔?之雿',
    desc: `?梢洹????蝯?遛?賢?鈭??曉?舀?敺??游敺拙??????渡?頝??朣????N ??憿末???曉??鈭?毽鈭?瘥?敹極敹?鞎痊皜??????撟曉??嚗??質歲?嚗?憒?撠?銝?蹂?蝚?1 ??頝?輻洵 3 ??隞??蝚?1???? ?見?????畾蛛??,
    spec: `雿銵?蝯嚗???M 雿?撌亙隞亥矽摨艾??璅嚗?撌乩????????敹極嚗????頞?頞末???閰梯牧嚗?閬??????曉???M 畾蛛???蝯?M ?犖嚗?雿?蝞?冽?摰??????乩?嚗??憭???鈭箝?隞?撠?閬憭??祆嚗?
?撓?交撘???蝚?1 蝑??湔 M嚗?撌乩犖?賂?????蝚?2 蝑??湔 N嚗??曉??賂??????乩?靘?N 蝑?N ??賂??????嚗??撓?箸撘?頛詨銝??賂??撠???憭批極雿?嚗,
    samples: [
      { input: '2\n5\n2\n4\n3\n6\n5', output: '11', note: '?? (2,4,3)=9 ??(6,5)=11嚗?憭批極雿??撠 11' },
      { input: '3\n3\n10\n20\n30', output: '30', note: '瘥犖? 1 ???憭抒 30' },
      { input: '2\n3\n1\n1\n1', output: '2', note: '' },
      { input: '3\n3\n10\n20\n30', output: '30', note: '' },
      { input: '2\n4\n10\n20\n30\n40', output: '60', note: '' },
      { input: '3\n6\n1\n2\n3\n4\n5\n6', output: '9', note: '' }
    ]
  }
};

// ?寞?蝬脣?? ?value=1~9 皜脫??喳?桐?憿?Ｘ
Code.renderProblemPanel = function() {
  var panel = document.getElementById('problem_panel');
  if (!panel) return;

  var problemId = Code.getStringParamFromUrl('value', '1');
  var prob = Code.problems[problemId] || Code.problems['1'];

  // ?Ｙ?蝚?1 憿?~ 蝚?9 憿翰????
  var navHtml = '<div style="text-align: center; margin-bottom: 10px; padding-bottom: 8px; border-bottom: 1px solid #eee;">';
  for (var i = 1; i <= 9; i++) {
    var activeStyle = (String(i) === String(problemId))
      ? 'background: #1a5fb4; color: #fff; font-weight: bold;'
      : 'background: #f0f0f0; color: #333;';
    navHtml += '<a href="?value=' + i + '" style="display: inline-block; margin: 2px 3px; padding: 3px 7px; border-radius: 4px; text-decoration: none; font-size: 12px; ' + activeStyle + '">蝚? + i + '憿?/a>';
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
    '<h4 style="text-align: center; margin-bottom: 6px;">???膩</h4>' +
    '<p style="font-size: 14px; margin-top: 0; white-space: pre-line;">' + prob.desc + '</p>' +
    '<h4 style="text-align: center; margin-bottom: 6px;">憿隤芣?</h4>' +
    '<p style="font-size: 14px; margin-top: 0; white-space: pre-line;">' + prob.spec + '</p>' +
    '<h4 style="text-align: center; margin-bottom: 6px;">蝭??澆?</h4>' +
    '<table border="1" cellspacing="0" cellpadding="6" width="100%" style="border-collapse: collapse; font-size: 13px; border-color: #333;">' +
      '<tr style="background: #f2f2f2; text-align: left;">' +
        '<th width="28%">雿輻?撓??/th>' +
        '<th width="18%">頛詨</th>' +
        '<th width="54%">蝭?隤芣?</th>' +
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
