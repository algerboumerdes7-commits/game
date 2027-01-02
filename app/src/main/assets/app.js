(function(){
'use strict';

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(e, i) { return _iterableToArrayLimit(e, i) || _unsupportedIterableToArray(e, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }
function _callSpread(a, e, l) { return a.apply(e, l); }
function _createForOfIteratorHelper(e, t) { var _n7 = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!_n7) { if (Array.isArray(e) || (_n7 = _unsupportedIterableToArray(e)) || t && e && "number" == typeof e.length) { _n7 && (e = _n7); var o = 0, F = function F() {}; return { s: F, n: function n() { return o >= e.length ? { done: !0 } : { done: !1, value: e[o++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, i, u = !0; return { s: function s() { _n7 = _n7.call(e); }, n: function n() { u = !0; var r = _n7.next(); return r.done ? { done: !0 } : { value: r.value, done: u = !1 }; }, e: function e(r) { a = !0, i = r; }, f: function f() { try { if (!u) { var r = _n7.return; if (null != r && (r = r.call(_n7), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (a) throw i; } } }; }
function ownKeys(e, r) { var t = Object.keys(e); if (Object.getOwnPropertySymbols) { var o = Object.getOwnPropertySymbols(e); r && (o = o.filter(function (r) { return Object.getOwnPropertyDescriptor(e, r).enumerable; })), t.push.apply(t, o); } return t; }
function _objectSpread(r) { for (var t = 1; t < arguments.length; t++) { var o = null != arguments[t] ? arguments[t] : {}; t % 2 ? ownKeys(Object(o), !0).forEach(function (t) { _defineProperty(r, t, o[t]); }) : Object.getOwnPropertyDescriptors ? Object.defineProperties(r, Object.getOwnPropertyDescriptors(o)) : ownKeys(Object(o)).forEach(function (e) { Object.defineProperty(r, e, Object.getOwnPropertyDescriptor(o, e)); }); } return r; }
function _defineProperty(r, t, o) { return (t = _toPropertyKey(t)) in r ? Object.defineProperty(r, t, { value: o, enumerable: !0, configurable: !0, writable: !0 }) : r[t] = o, r; }
function _toPropertyKey(r) { var o = _toPrimitive(r, "string"); return "symbol" == _typeof(o) ? o : o + ""; }
function _toPrimitive(t, e) { if ("object" != _typeof(t) && "function" != typeof t || !t) return t; for (var i, o, r = _toPrimitive.call, n = "undefined" != typeof Symbol && null != (i = t[Symbol.toPrimitive]), f = n ? 1 : 2; f--;) if ((n || "function" == typeof (i = "string" === e == !f ? t.valueOf : t.toString)) && ("object" != _typeof(o = n ? r.call(i, t, e || "default") : r.call(i, t)) && "function" != typeof o || !o)) return o; throw new TypeError(n ? "@@toPrimitive must return a primitive value." : "Cannot convert object to primitive value"); }
function _toConsumableArray(t) { var m = _iterableToArray(t); return m === t ? _arrayLikeToArray(t) : m || _unsupportedIterableToArray(t) || _nonIterableSpread(); }
function _nonIterableSpread() { throw new TypeError("Invalid attempt to spread non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(t, e) { if (t) { if ("string" == typeof t) return _arrayLikeToArray(t, e); var o = {}.toString.call(t).slice(8, -1); return "Object" === o && t.constructor && (o = t.constructor.name), "Map" === o || "Set" === o ? Array.from(t) : "Arguments" === o || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(o) ? _arrayLikeToArray(t, e) : void 0; } }
function _iterableToArray(r) { var e = "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == e || e === ("undefined" != typeof Symbol && [][Symbol.iterator]) || e === []["@@iterator"])) return r; if (null != e) { for (var t, o = [], a = e.call(r); !(t = a.next()).done;) o.push(t.value); return o; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
var $ = function $(id) {
  return document.getElementById(id);
};
// true in designer.html (layout editor in the browser), false inside the Android app
var DESIGNER = !!window.DESIGNER;
var h = function h(tag) {
  var props = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {};
  var e = Object.assign(document.createElement(tag), props);
  for (var _len = arguments.length, kids = new Array(_len > 2 ? _len - 2 : 0), _key = 2; _key < _len; _key++) {
    kids[_key - 2] = arguments[_key];
  }
  e.append.apply(e, kids);
  return e;
};
var store = {
  get: function get(k, d) {
    try {
      var v = JSON.parse(localStorage.getItem(k));
      return v === null ? d : v;
    } catch (e) {
      return d;
    }
  },
  set: function set(k, v) {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {}
  }
};
var BOARDS = {
  esp32cam: {
    label: 'ESP32-CAM',
    // the free pins when no SD card is used; none of them can read analog values with WiFi on
    // D4 is the on-board flash
    out: ['D13', 'D14', 'D15', 'D2', 'D12', 'D4'],
    pwm: ['P13', 'P14', 'P15', 'P2', 'P12', 'P4'],
    in: ['NONE'],
    pwmMax: 255,
    adcMax: 4095,
    port: 82
  },
  esp32: {
    label: 'ESP32',
    out: [5, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33].map(function (n) {
      return 'D' + n;
    }),
    pwm: [5, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33].map(function (n) {
      return 'P' + n;
    }),
    in: ['TEMP', 'HUM'].concat(_toConsumableArray([32, 33, 34, 35, 36, 39].map(function (n) {
      return 'A' + n;
    }))),
    pwmMax: 255,
    adcMax: 4095
  },
  esp8266: {
    label: 'ESP8266',
    // D4 is also the built-in LED and the DHT11; D0 has no PWM
    out: ['D1', 'D2', 'D5', 'D6', 'D7', 'D0', 'D3', 'D4', 'D8'],
    pwm: ['P1', 'P2', 'P5', 'P6', 'P7', 'P3', 'P4', 'P8'],
    in: ['TEMP', 'HUM', 'A0', 'RPM', 'SPEED'],
    pwmMax: 1023,
    adcMax: 1023
  }
};
/* the phone's hotspot is the network (Android 6: 192.168.43.1). The first board keeps the layout. */
// addresses saved by earlier versions, when the main board created the network
var moved = function moved(a) {
  return a.replace(/192\.168\.4\.(\d+)/, function (m, n) {
    return '192.168.43.' + (n === '1' ? 10 : n === '50' ? 50 : +n + 1);
  });
};
// the camera board serves its video on port 81, so its control socket is on 82
var wsAddress = function wsAddress(host, board) {
  return /:\d+$/.test(host) ? 'ws://' + host + '/' : 'ws://' + host + ':' + (BOARDS[board] && BOARDS[board].port || 81) + '/';
};
var DEFAULT_DEVICES = [{
  id: 'dev1',
  name: 'لوحة 1',
  ip: '192.168.43.10',
  board: 'esp32'
}];
function cleanDevices(list) {
  if (!Array.isArray(list) || !list.length) return DEFAULT_DEVICES.map(function (d) {
    return _objectSpread({}, d);
  });
  var out = [];
  var _iterator = _createForOfIteratorHelper(list.slice(0, 8)),
    _step;
  try {
    var _loop = function _loop() {
      var d = _step.value;
      if (!d) return 1; // continue
      var b = d.board && BOARDS[d.board] ? d.board : 'esp32';
      var ip = moved(String(d.ip || '192.168.43.10').replace(/[^0-9a-zA-Z.:-]/g, '').slice(0, 40)) || '192.168.43.10';
      var name = String(d.name || 'لوحة').slice(0, 24) || 'لوحة';
      var id = String(d.id || 'dev_' + (out.length + 1)).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 16) || 'dev_' + (out.length + 1);
      if (out.some(function (x) {
        return x.id === id;
      })) id = id + '_' + (out.length + 1);
      out.push({
        id: id,
        name: name,
        ip: ip,
        board: b
      });
    };
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      if (_loop()) continue;
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  return out.length ? out : DEFAULT_DEVICES.map(function (d) {
    return _objectSpread({}, d);
  });
}
var devices = cleanDevices(store.get('devices', DEFAULT_DEVICES));
var activeDevId = devices[0].id;
var getDev = function getDev(id) {
  return devices.find(function (d) {
    return d.id === id;
  }) || devices[0];
};
var activeDev = function activeDev() {
  return getDev(activeDevId);
};
var boardSpecFor = function boardSpecFor(b) {
  return BOARDS[b] || BOARDS.esp32;
};
var boardOutFor = function boardOutFor(b) {
  return boardSpecFor(b).out;
};
var boardPwmFor = function boardPwmFor(b) {
  return boardSpecFor(b).pwm;
};
var boardInFor = function boardInFor(b) {
  return boardSpecFor(b).in;
};
/* channels that a widget type can use on a board */
function chList(b, type) {
  var s = boardSpecFor(b);
  if (type === 'switch' || type === 'push' || type === 'schedule') return s.out;
  if (type === 'slider' || type === 'fan') return s.pwm;
  if (type === 'servo') return s.out.filter(function (c) {
    return !(b === 'esp32cam' && c === 'D4') && !(b === 'esp8266' && c === 'D0');
  }).map(function (c) {
    return 'S' + c.slice(1);
  });
  if (type === 'knob') return b === 'esp32cam' ? s.pwm : ['HSET'].concat(_toConsumableArray(s.pwm));
  if (type === 'joystick') return ['JOY'];
  if (type === 'dpad') return ['DIR'];
  if (type === 'rgb') return ['RGB'];
  if (type === 'timer') return s.out;
  if (type === 'entry') return ['T1', 'T2', 'T3', 'T4'];
  if (type === 'msg') return ['MSG1', 'MSG2', 'MSG3', 'MSG4'];
  if (['gauge', 'bar', 'tank', 'value', 'led', 'alarm', 'data', 'chart'].includes(type)) return s.in;
  return null;
}
var boardChFor = function boardChFor(b, type, ch) {
  var l = chList(b, type);
  return !l || l.includes(ch) ? ch : l[0];
};
var ICONS = ['', '💡', '🌀', '🔥', '❄️', '💧', '🚪', '🔒', '🔔', '⚡', '🏠', '🛏️', '🌱', '📺', '🚗', '🌡️', '☀️', '🌙'];
var STYLES = {
  switch: [['مفتاح منزلق', ''], ['زر دائري', 'round'], ['مربع اختيار', 'box']],
  push: [['مستطيل', ''], ['دائري', 'round']],
  entry: [['رقم', ''], ['نص', 'text']],
  gauge: [['قوس', ''], ['مؤشر بإبرة', 'needle'], ['رقم فقط', 'number']]
};
var DEFAULT_LEVELS = 'إيقاف,0\nمنخفض,33\nمتوسط,66\nعالٍ,100',
  DEFAULT_ROWS = 'الرطوبة,HUM,%\nالحرارة,TEMP,°C';
var DEFAULT_SERIES = 'الحرارة,TEMP\nالرطوبة,HUM';
/* every channel a widget reads */
var chansOf = function chansOf(i) {
  return i.type === 'multi' ? parts(i.opts, DEFAULT_SERIES).slice(0, 3).map(function (p) {
    return p[1];
  }) : i.type === 'list' ? parts(i.opts, DEFAULT_ROWS).map(function (p) {
    return p[1];
  }) : [i.ch];
};
var parts = function parts(text, fallback) {
  return String(text || fallback).split('\n').map(function (l) {
    return l.split(',').map(function (x) {
      return x.trim();
    });
  }).filter(function (p) {
    return p[0];
  }).slice(0, 6);
};
var saveDevices = function saveDevices() {
  return store.set('devices', devices);
};
// type: [palette name, width, height, default channel, channel list, colour]
var TYPES = {
  panel: ['إطار قسم', 390, 320, '', null, '#fbbf24'],
  switch: ['مفتاح', 360, 75, 'D23', boardOutFor('esp32'), '#22d3ee'],
  push: ['زر ضغط', 180, 100, 'D22', boardOutFor('esp32'), '#22d3ee'],
  slider: ['منزلق PWM', 300, 100, 'P21', boardPwmFor('esp32'), '#22d3ee'],
  fan: ['مستويات (مروحة...)', 180, 260, 'P5', boardPwmFor('esp32'), '#a855f7'],
  gauge: ['عداد دائري', 210, 260, 'TEMP', boardInFor('esp32'), '#fbbf24'],
  knob: ['مقبض ضبط', 210, 260, 'HSET', function () {
    return chList('esp32', 'knob');
  }, '#a855f7'],
  bar: ['مقياس عمودي', 170, 260, 'HUM', boardInFor('esp32'), '#fb923c'],
  value: ['بطاقة قيمة', 285, 110, 'TEMP', boardInFor('esp32'), '#3b82f6'],
  led: ['لمبة مؤشر', 150, 110, 'A34', boardInFor('esp32'), '#4ade80'],
  alarm: ['إنذار', 285, 110, 'TEMP', boardInFor('esp32'), '#ff4d5e'],
  data: ['سجل البيانات', 285, 110, 'TEMP', boardInFor('esp32'), '#fb923c'],
  chart: ['رسم بياني', 690, 310, 'TEMP', boardInFor('esp32'), '#3b82f6'],
  list: ['قائمة قراءات', 480, 160, '', null, '#4ade80'],
  schedule: ['جدولة', 240, 140, 'D26', boardOutFor('esp32'), '#a855f7'],
  label: ['عنوان', 300, 50, '', null, '#e8eefc'],
  camera: ['كاميرا (بث مباشر)', 400, 320, '', null, '#ff4d5e'],
  joystick: ['عصا تحكم', 300, 320, 'JOY', function () {
    return ['JOY'];
  }, '#22d3ee'],
  dpad: ['أزرار الاتجاه', 300, 320, 'DIR', function () {
    return ['DIR'];
  }, '#22d3ee'],
  rgb: ['ألوان RGB', 300, 240, 'RGB', function () {
    return ['RGB'];
  }, '#a855f7'],
  servo: ['محرك سيرفو', 210, 260, 'S13', function () {
    return chList('esp32', 'servo');
  }, '#4ade80'],
  tank: ['خزان مستوى', 170, 260, 'A34', function () {
    return chList('esp32', 'tank');
  }, '#3b82f6'],
  entry: ['إدخال رقم أو نص', 300, 130, 'T1', function () {
    return chList('esp32', 'entry');
  }, '#22d3ee'],
  msg: ['رسائل اللوحة', 360, 260, 'MSG1', function () {
    return chList('esp32', 'msg');
  }, '#4ade80'],
  timer: ['مؤقت عد تنازلي', 240, 230, 'D23', boardOutFor('esp32'), '#fbbf24'],
  multi: ['رسم بياني متعدد', 690, 330, '', null, '#3b82f6'],
  camset: ['إعدادات الكاميرا', 340, 520, '', null, '#ff4d5e']
};
var nextId = 1;
var mk = function mk(type, x, y) {
  var extra = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
  var devId = extra.devId || activeDevId,
    b = (getDev(devId) || activeDev()).board,
    t = TYPES[type],
    ch = boardChFor(b, type, t[3]);
  return _objectSpread(_objectSpread({
    id: Date.now() + nextId++,
    devId: devId,
    type: type,
    x: x,
    y: y,
    w: t[1],
    h: t[2],
    ch: ch,
    color: t[5],
    name: t[0],
    min: 0,
    max: type === 'slider' ? boardSpecFor(b).pwmMax : type === 'servo' ? 180 : 100,
    unit: '',
    limit: 25,
    secs: 60,
    sound: false,
    on: '18:00',
    off: '23:00',
    active: false
  }, type === 'camera' ? {
    url: 'http://192.168.43.50:81/stream'
  } : {}), extra);
};
var mkPage = function mkPage(name) {
  var items = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : [];
  return {
    id: 'p_' + (Date.now() + nextId++),
    name: String(name || 'صفحة').slice(0, 24),
    items: items
  };
};
function preset() {
  return [mkPage('الرئيسية', [mk('panel', 810, 10, {
    name: 'التحكم في المنزل',
    h: 330
  }), mk('switch', 825, 55, {
    name: 'غرفة المعيشة',
    ch: 'D23'
  }), mk('switch', 825, 145, {
    name: 'غرفة النوم',
    ch: 'D22'
  }), mk('switch', 825, 235, {
    name: 'الغرفة 1',
    ch: 'D19'
  }), mk('panel', 410, 10, {
    name: 'التحكم في الحرارة',
    h: 330
  }), mk('gauge', 590, 60, {
    name: 'الحرارة',
    unit: '°C'
  }), mk('bar', 420, 60, {
    name: 'الرطوبة',
    unit: '%'
  }), mk('panel', 10, 10, {
    name: 'التحكم الخارجي',
    h: 330,
    color: '#a855f7'
  }), mk('fan', 210, 60, {
    name: 'المروحة'
  }), mk('knob', 20, 60, {
    name: 'الرطوبة المطلوبة',
    unit: '%',
    w: 180
  }), mk('value', 905, 355, {
    name: 'الحرارة',
    unit: '°C'
  }), mk('alarm', 610, 355, {
    name: 'إنذار الحرارة',
    unit: '°C'
  }), mk('data', 315, 355, {
    name: 'بيانات الحرارة'
  }), mk('value', 10, 355, {
    name: 'الرطوبة',
    ch: 'HUM',
    unit: '%',
    color: '#a855f7'
  }), mk('chart', 500, 480, {
    name: 'سجل الحرارة'
  }), mk('list', 10, 480, {
    name: 'مراقبة الحديقة'
  }), mk('switch', 250, 650, {
    name: 'الإنارة الخارجية',
    ch: 'D26',
    w: 240,
    h: 140,
    color: '#ff4d5e'
  }), mk('schedule', 10, 650, {
    name: 'جدولة الإنارة',
    w: 230
  })]), mkPage('الكاميرات', [mk('camera', 330, 30, {
    name: 'كاميرا المدخل',
    w: 540,
    h: 400
  })])];
}

/* a layout comes from the network or a pasted code, so check every field */
function cleanItems(list) {
  if (!Array.isArray(list) || list.length > 100) return null;
  var out = [];
  var _iterator2 = _createForOfIteratorHelper(list),
    _step2;
  try {
    for (_iterator2.s(); !(_step2 = _iterator2.n()).done;) {
      var x = _step2.value;
      if (!x || !Object.prototype.hasOwnProperty.call(TYPES, x.type)) return null;
      var i = mk(x.type, 0, 0);
      for (var _i = 0, _arr = ['id', 'x', 'y', 'w', 'h', 'min', 'max', 'limit', 'secs', 'wheel', 'magnets']; _i < _arr.length; _i++) {
        var k = _arr[_i];
        if (typeof x[k] === 'number' && isFinite(x[k])) i[k] = x[k];
      }
      if (typeof x.devId === 'string' && x.devId) i.devId = x.devId.slice(0, 16);
      for (var _i2 = 0, _arr2 = ['ch', 'name', 'unit', 'on', 'off', 'url', 'icon', 'style', 'opts', 'cam']; _i2 < _arr2.length; _i2++) {
        var _k = _arr2[_i2];
        if (typeof x[_k] === 'string') i[_k] = x[_k].slice(0, _k === 'url' ? 200 : _k === 'opts' ? 300 : 60);
      }
      if (/^#[0-9a-fA-F]{6}$/.test(x.color)) i.color = x.color;
      if (i.url) i.url = moved(i.url);
      i.active = x.active === true;
      i.sound = x.sound === true;
      i.locked = x.locked === true;
      out.push(i);
    }
  } catch (err) {
    _iterator2.e(err);
  } finally {
    _iterator2.f();
  }
  return out;
}
function parseLayout(data) {
  if (!data) return null;
  var boards = Array.isArray(data.devices) && data.devices.length ? cleanDevices(data.devices) : null;
  var list = boards || devices;
  var items = function items(source) {
    var its = cleanItems(source);
    if (its) its.forEach(function (i) {
      if (!list.some(function (d) {
        return d.id === i.devId;
      })) i.devId = list[0].id;
    });
    return its;
  };
  var one = function one(its) {
    return its ? {
      devices: boards,
      pages: [mkPage('الرئيسية', its)]
    } : null;
  };
  if (Array.isArray(data)) return one(items(data));
  if (Array.isArray(data.pages) && data.pages.length && data.pages.length <= 12) {
    var out = [];
    var _iterator3 = _createForOfIteratorHelper(data.pages),
      _step3;
    try {
      for (_iterator3.s(); !(_step3 = _iterator3.n()).done;) {
        var p = _step3.value;
        if (!p || !Array.isArray(p.items)) return null;
        var its = items(p.items);
        if (!its) return null;
        out.push({
          id: typeof p.id === 'string' && p.id ? p.id.slice(0, 24) : 'p_' + (Date.now() + nextId++),
          name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 24) : 'صفحة',
          items: its
        });
      }
    } catch (err) {
      _iterator3.e(err);
    } finally {
      _iterator3.f();
    }
    return {
      devices: boards,
      pages: out
    };
  }
  return Array.isArray(data.items) ? one(items(data.items)) : null;
}
var packed = function packed() {
  return {
    v: 3,
    devices: devices,
    pages: pages
  };
};
var allItems = function allItems() {
  return pages.flatMap(function (p) {
    return p.items;
  });
};
var curPage = function curPage() {
  return pages.find(function (p) {
    return p.id === activePageId;
  }) || pages[0];
};
var toCode = function toCode() {
  return 'SH1:' + btoa(unescape(encodeURIComponent(JSON.stringify(packed()))));
};
function fromCode(code) {
  try {
    var t = code.replace(/\s+/g, '');
    if (t.slice(0, 4) !== 'SH1:') return null;
    return parseLayout(JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))));
  } catch (e) {
    return null;
  }
}
/* drop every connection, then connect to the current list of boards */
function reconnect() {
  for (var _i3 = 0, _Object$keys = Object.keys(sockets); _i3 < _Object$keys.length; _i3++) {
    var id = _Object$keys[_i3];
    sockets[id].onclose = null;
    sockets[id].close();
    delete sockets[id];
  }
  for (var _i4 = 0, _Object$keys2 = Object.keys(retries); _i4 < _Object$keys2.length; _i4++) {
    var _id = _Object$keys2[_i4];
    clearTimeout(retries[_id]);
  }
  for (var _i5 = 0, _Object$keys3 = Object.keys(devStatus); _i5 < _Object$keys3.length; _i5++) {
    var _id2 = _Object$keys3[_i5];
    delete devStatus[_id2];
  }
  if (!DESIGNER) connect();
}
function apply(data) {
  if (!data || !data.pages || !data.pages.length) return;
  var changed = !!data.devices && JSON.stringify(data.devices) !== JSON.stringify(devices);
  if (changed) {
    devices = data.devices;
    if (!devices.some(function (d) {
      return d.id === activeDevId;
    })) activeDevId = devices[0].id;
    saveDevices();
  }
  pages = data.pages;
  if (!pages.some(function (p) {
    return p.id === activePageId;
  })) activePageId = pages[0].id;
  saveLayout();
  render();
  if (!DESIGNER) devices.forEach(function (d) {
    return syncOutputs(d.id, false);
  });
  if (changed) reconnect();else subscribe();
}

// an earlier designer kept a separate portrait design; prefer the landscape one
var saved = store.get('layout', null);
if (saved && saved.o === 'p') saved = store.get('layout_l', saved);
var initial = parseLayout(saved);
if (initial && initial.devices) {
  devices = initial.devices;
  activeDevId = devices[0].id;
}
var pages = initial && initial.pages || preset(),
  activePageId = pages[0].id,
  editing = DESIGNER,
  demo = DESIGNER || store.get('demo', true);
var view = 'l'; // designer preview frame only
var values = {},
  outputs = store.get('outputs', {});
var hist = demo ? {} : store.get('history', {}),
  lastSave = 0,
  updaters = [];
var saveLayout = function saveLayout() {
  return store.set('layout', packed());
};

/* touch and mouse fallback for WebViews without pointer events */
function gesture(el, down, move, up) {
  var active = false;
  var start = function start(e) {
      active = down(e) !== false;
      return active;
    },
    go = function go(e) {
      if (active) move(e);
    },
    end = function end() {
      if (active) {
        active = false;
        up();
      }
    };
  if (window.PointerEvent) {
    el.onpointerdown = function (e) {
      if (start(e) && el.setPointerCapture) el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = go;
    el.onpointerup = end;
    el.onpointercancel = end;
    return;
  }
  var point = function point(e, f) {
    var t = e.changedTouches[0];
    f({
      clientX: t.clientX,
      clientY: t.clientY,
      target: e.target
    });
    if (active) e.preventDefault();
  };
  el.ontouchstart = function (e) {
    return point(e, start);
  };
  el.ontouchmove = function (e) {
    return point(e, go);
  };
  el.ontouchend = el.ontouchcancel = function (e) {
    if (active) e.preventDefault();
    end();
  };
}
/* one set of style rules per widget colour */
var painted = {};
function paint(c) {
  var k = 'c' + c.slice(1);
  if (painted[k]) return k;
  painted[k] = 1;
  var rgb = [1, 3, 5].map(function (n) {
      return parseInt(c.substr(n, 2), 16);
    }).join(','),
    a = function a(x) {
      return "rgba(".concat(rgb, ",").concat(x, ")");
    };
  document.head.appendChild(h('style', {
    textContent: ".w.".concat(k, "{border-color:").concat(a(.45), ";background:linear-gradient(160deg,").concat(a(.1), ",").concat(a(.03), "),#080d1c;box-shadow:0 0 14px ").concat(a(.18), "}\n.w.panel.").concat(k, "{background:rgba(10,16,34,.4)}\n.").concat(k, " .t,.").concat(k, " .big,.").concat(k, " .rg .on{color:").concat(c, "}\n.").concat(k, " .rg .on{border-color:").concat(c, "}\n.").concat(k, " .push:active,.").concat(k, " .led.on,.editing .w.").concat(k, ">.grip{background:").concat(c, "}\n.").concat(k, " .led.on{box-shadow:0 0 24px ").concat(c, "}")
  }));
  return k;
}
/* ---------- multi-board connection ---------- */
var sockets = {},
  retries = {},
  devStatus = {},
  devLastSeen = {},
  devFails = {};
var keyOf = function keyOf(devId, ch) {
  return (devId || activeDevId) + '::' + ch;
};
function renderDevs() {
  var box = $('devs');
  if (!box) return;
  _callSpread(box.replaceChildren, box, _toConsumableArray(devices.map(function (d) {
    var st = demo ? 'تجريبي' : devStatus[d.id] || 'غير متصل';
    var ok = demo || st === 'متصل';
    var bLabel = d.board.toUpperCase();
    var pill = h('button', {
      className: 'dev-pill ' + (ok ? 'ok' : 'bad') + (d.id === activeDevId ? ' on' : ''),
      textContent: "".concat(d.name, " \xB7 ").concat(bLabel, " (").concat(st, ")"),
      title: "".concat(d.ip, " - ").concat(bLabel)
    });
    pill.onclick = function () {
      activeDevId = d.id;
      renderDevs();
      if (DESIGNER) render();
    };
    return pill;
  })));
}
function status(text, ok) {
  renderDevs();
}
function sendTo(devId, msg) {
  var s = sockets[devId];
  if (s && s.readyState === 1) s.send(msg);
}
function send(msg) {
  sendTo(activeDevId, msg);
}
/* Wheel size and magnets of a board's speed sensor. The design sets them; a value typed on the
   phone replaces them until the design's own values change. */
var isSpeed = function isSpeed(i) {
  return i.ch === 'RPM' || i.ch === 'SPEED';
};
var speedItems = function speedItems(did) {
  return allItems().filter(function (i) {
    return (i.devId || activeDevId) === did && isSpeed(i);
  });
};
function speedCfg(did) {
  var first = speedItems(did)[0] || {},
    wheel = +first.wheel || 20,
    magnets = +first.magnets || 1,
    base = wheel + '/' + magnets,
    own = store.get('spd_' + did, null);
  return own && own.base === base ? own : {
    wheel: wheel,
    magnets: magnets,
    base: base
  };
}
function sendSpeed(did) {
  if (DESIGNER || !speedItems(did).length) return;
  var c = speedCfg(did);
  sendTo(did, 'WHEEL=' + c.wheel);
  sendTo(did, 'MAG=' + c.magnets);
}
var between = function between(v, min, max, other) {
  var n = parseFloat(v);
  return isFinite(n) ? Math.max(min, Math.min(max, n)) : other;
};
function speedDialog(did) {
  var c = speedCfg(did),
    wheel = h('input', {
      type: 'number',
      min: 1,
      max: 1000,
      step: 'any',
      value: c.wheel
    }),
    mags = h('input', {
      type: 'number',
      min: 1,
      max: 100,
      step: 1,
      value: c.magnets
    }),
    ok = h('button', {
      textContent: 'حفظ'
    });
  ok.onclick = function () {
    store.set('spd_' + did, {
      wheel: between(wheel.value, 1, 1000, c.wheel),
      magnets: Math.round(between(mags.value, 1, 100, c.magnets)),
      base: c.base
    });
    sendSpeed(did);
    $('dlg').close();
  };
  open_(h('h3', {
    textContent: 'حساس السرعة'
  }), field('قطر العجلة (سم)', wheel), field('عدد المغناطيسات', mags), ok);
}
function subscribe() {
  if (DESIGNER) return;
  devices.forEach(function (d) {
    return sendSpeed(d.id);
  });
  allItems().forEach(function (i) {
    var did = i.devId || activeDevId;
    chansOf(i).forEach(function (c) {
      if (/^(A\d+|RPM|SPEED)$/.test(c)) sendTo(did, 'R ' + c);
    });
  });
}
function connectDev(d) {
  clearTimeout(retries[d.id]);
  if (sockets[d.id]) {
    sockets[d.id].onclose = null;
    sockets[d.id].close();
    delete sockets[d.id];
  }
  if (demo) {
    devStatus[d.id] = 'تجريبي';
    renderDevs();
    return;
  }
  devStatus[d.id] = 'جارٍ الاتصال…';
  renderDevs();
  var sock;
  try {
    sock = new WebSocket(wsAddress(d.ip, d.board));
  } catch (e) {
    devStatus[d.id] = 'عنوان غير صحيح';
    renderDevs();
    return;
  }
  sockets[d.id] = sock;
  sock.onopen = function () {
    devFails[d.id] = 0;
    devLastSeen[d.id] = Date.now();
    devStatus[d.id] = 'متصل';
    renderDevs();
    if (d.id === devices[0].id) sock.send('GET_LAYOUT');
    allItems().filter(function (i) {
      return (i.devId || activeDevId) === d.id;
    }).forEach(function (i) {
      return chansOf(i).forEach(function (c) {
        if (/^(A\d+|RPM|SPEED)$/.test(c)) sendTo(d.id, 'R ' + c);
      });
    });
    sendSpeed(d.id);
    syncOutputs(d.id, true);
  };
  sock.onmessage = function (e) {
    var text = String(e.data);
    if (text.slice(0, 7) === 'LAYOUT=') {
      if (d.id !== devices[0].id) return;
      var obj = null;
      try {
        obj = parseLayout(JSON.parse(text.slice(7)));
      } catch (err) {}
      if (obj) apply(obj);
      return;
    }
    var msg = text.match(/^(MSG\d)=([\s\S]*)$/);
    if (msg) {
      receiveText(msg[1], msg[2], d.id);
      return;
    }
    var m = text.match(/^(\w+)=(-?[\d.]+)$/);
    if (m) receive(m[1], +m[2], d.id);
  };
  sock.onclose = function () {
    devStatus[d.id] = 'غير متصل';
    renderDevs();
    for (var k in values) {
      if (k.startsWith(d.id + '::') && !(k in outputs)) delete values[k];
    }
    refresh();
    devFails[d.id] = (devFails[d.id] || 0) + 1;
    var delay = Math.min(30000, 3000 * Math.pow(2, Math.min(4, devFails[d.id] - 1)));
    retries[d.id] = setTimeout(function () {
      return connectDev(d);
    }, delay);
  };
}
function connect() {
  devices.forEach(connectDev);
  renderDevs();
}
var online = function online(did) {
  return demo || !!(sockets[did] && sockets[did].readyState === 1);
};
/* Sends the remembered outputs of a board. A channel whose widget was removed is switched
   off and forgotten, so that no pin stays on without a button to control it. */
function syncOutputs(did, resend) {
  var used = {};
  allItems().forEach(function (i) {
    if ((i.devId || activeDevId) !== did) return;
    if (['switch', 'push', 'slider', 'fan', 'schedule', 'timer', 'servo', 'knob'].indexOf(i.type) >= 0) used[i.ch] = 1;
    if (i.type === 'rgb') used.RGB = 1;
  });
  for (var k in outputs) {
    var at = k.indexOf('::');
    if (at < 1 || k.slice(0, at) !== did) continue;
    var ch = k.slice(at + 2);
    if (used[ch]) {
      if (resend) sendTo(did, ch + '=' + outputs[k]);
      continue;
    }
    var off = /^([DP]\d+|RGB)$/.test(ch) ? 0 : ch === 'HSET' ? -1 : null;
    if (off === null) {
      delete outputs[k];
      continue;
    }
    if (online(did)) {
      sendTo(did, ch + '=' + off);
      delete outputs[k];
    } else outputs[k] = off; // sent on reconnect
  }
  store.set('outputs', outputs);
}
function output(ch, v, devId) {
  if (DESIGNER) {
    if (!editing) {
      if (/^D\d+$/.test(ch)) delete values[keyOf(devId, ch)];
      outputs[keyOf(devId, ch)] = v;
      refresh();
    }
    return;
  }
  var did = devId || activeDevId;
  devLastSeen[did] = Date.now();
  var k = keyOf(did, ch);
  if (/^D\d+$/.test(ch)) delete values[k]; // the user's choice replaces a timer's state
  // text and motion are one-time commands and are not resent after a reconnect
  if (!/^(JX|JY|DIR|T\d)$/.test(ch)) {
    outputs[k] = v;
    store.set('outputs', outputs);
  }
  sendTo(did, ch + '=' + v);
  refresh();
}
var forget = function forget(k) {
  if (k in outputs) {
    delete outputs[k];
    store.set('outputs', outputs);
  }
};
var messages = store.get('messages', {});
function receiveText(ch, text, devId) {
  var k = keyOf(devId, ch),
    list = messages[k] || (messages[k] = []);
  list.unshift([Date.now(), text.slice(0, 200)]);
  if (list.length > 20) list.pop();
  if (!demo) store.set('messages', messages);
  refresh();
}
function startTimer(i, did, secs) {
  var w = 'W' + i.ch.slice(1);
  if (DESIGNER && editing) return;
  if (!DESIGNER && !online(did)) return false;
  forget(keyOf(did, 'D' + i.ch.slice(1)));
  values[keyOf(did, 'D' + i.ch.slice(1))] = secs > 0 ? 1 : 0;
  values[keyOf(did, w)] = secs; // shown at once; the board then reports what is left
  if (!demo) sendTo(did, w + '=' + secs);
  refresh();
}
/* without a board (demo and designer) the countdown runs here */
function demoTimers() {
  for (var k in values) {
    var m = k.match(/^(.*)::W(\d+)$/);
    if (m && values[k] > 0 && ! --values[k]) values[m[1] + '::D' + m[2]] = 0;
  }
}
var muted = {};
var audio = null;
function beep() {
  var A = window.AudioContext || window.webkitAudioContext;
  if (!A) return;
  if (!audio) audio = new A();
  if (audio.state === 'suspended' && audio.resume) audio.resume();
  var o = audio.createOscillator(),
    g = audio.createGain();
  o.type = 'square';
  o.frequency.value = 880;
  g.gain.value = .25;
  o.connect(g);
  g.connect(audio.destination);
  o.start(0);
  o.stop(audio.currentTime + .4);
}
/* alarms sound whichever page is open; touching the alarm silences it until the value drops */
function soundAlarms() {
  if (DESIGNER && editing) return;
  var loud = false;
  allItems().forEach(function (i) {
    if (i.type !== 'alarm' || !i.sound) return;
    var v = valFor(i.devId || activeDevId, i.ch);
    if (v === null || v <= i.limit) delete muted[i.id];else if (!muted[i.id]) loud = true;
  });
  if (loud) beep();
}
function receive(ch, v, devId) {
  var did = devId || activeDevId;
  var k = keyOf(did, ch);
  // the board reports an output only when it changed it itself (a timer ended)
  if (/^D\d+$/.test(ch)) {
    forget(k);
    values[k] = v;
    refresh();
    return;
  }
  if (/^W\d+$/.test(ch)) {
    values[k] = v;
    refresh();
    return;
  }
  values[k] = v;
  var a = hist[k] || (hist[k] = []),
    now = Date.now();
  if (!a.length || now - a[a.length - 1][0] >= (demo ? 1000 : 30000)) {
    a.push([now, v]);
    if (a.length > 1440) a.shift();
  }
  if (!demo && now - lastSave > 30000) {
    lastSave = now;
    store.set('history', hist);
  }
  refresh();
}
var valFor = function valFor(devId, ch) {
  var k = keyOf(devId, ch);
  return k in values ? values[k] : k in outputs ? outputs[k] : null;
};
var val = function val(ch) {
  return valFor(activeDevId, ch);
};
var fmt = function fmt(v) {
  return v === null ? '—' : Number.isInteger(v) ? String(v) : v.toFixed(1);
};
function refresh() {
  updaters.forEach(function (f) {
    return f();
  });
}

/* ---------- widgets ---------- */
var playing = {}; // camera widgets that the user started, by id
var CAM_DEFAULTS = {
  framesize: 'vga',
  quality: 'med',
  led: 0,
  rotate: 0,
  hmirror: 0,
  vflip: 0,
  brightness: 0,
  contrast: 0,
  saturation: 0
};
var camSettings = function camSettings(i) {
  return Object.assign({}, CAM_DEFAULTS, store.get('cam_' + i.id, {}));
};
/* the camera takes settings on port 80 of the same address as the stream */
var camBase = function camBase(url) {
  var m = String(url).match(/^http:\/\/[^\/:?#]+/i);
  return m ? m[0] : null;
};
function camSend(i, name, value, done) {
  var x = new XMLHttpRequest();
  x.timeout = 4000;
  x.onload = function () {
    return done(x.status === 200);
  };
  x.onerror = x.ontimeout = function () {
    return done(false);
  };
  x.open('GET', camBase(i.url) + '/control?var=' + name + '&val=' + value);
  x.send();
}
function camApply(i, done) {
  var s = camSettings(i),
    names = Object.keys(s).filter(function (n) {
      return n !== 'rotate' && (n !== 'led' || s.led > 0);
    });
  var _next = function next(k) {
    if (k === names.length) {
      done(true);
      return;
    }
    camSend(i, names[k], s[names[k]], function (ok) {
      return ok ? _next(k + 1) : done(false);
    });
  };
  _next(0);
}
function camDialog(i, refreshView) {
  var reopen = function reopen() {
    $('dlg').close();
    camDialog(i, refreshView);
  };
  _callSpread(open_, void 0, [h('h3', {
    textContent: 'إعدادات ' + i.name
  })].concat(_toConsumableArray(camControls(i, refreshView, reopen))));
}
/* the camera a settings widget controls: the chosen one, else one on the same page */
var camTarget = function camTarget(i) {
  var cams = allItems().filter(function (c) {
    return c.type === 'camera';
  });
  return cams.filter(function (c) {
    return c.id === +i.cam;
  })[0] || curPage().items.filter(function (c) {
    return c.type === 'camera';
  })[0] || cams[0];
};
var camViews = {};
/* the settings of one camera, used by its dialog and by the settings widget */
function camControls(i, refreshView, redraw) {
  var s = camSettings(i),
    note = h('div', {
      className: 'camwarn'
    });
  var change = function change(name, value) {
    s[name] = value;
    store.set('cam_' + i.id, s);
    if (name === 'rotate') refreshView();else if (!DESIGNER) camSend(i, name, value, function (ok) {
      return note.textContent = ok ? '' : 'لم تستجب الكاميرا. تأكد من اتصالها ومن رفع كودها الجديد';
    });
  };
  var pick = function pick(label, name, options) {
    var el = _callSpread(h, void 0, ['select', {}].concat(_toConsumableArray(options.map(function (o) {
      return h('option', {
        value: o[1],
        textContent: o[0]
      });
    }))));
    el.value = s[name];
    el.onchange = function () {
      return change(name, isNaN(el.value) ? el.value : +el.value);
    };
    return field(label, el);
  };
  var slide = function slide(label, name, min, max) {
    var el = h('input', {
      type: 'range',
      min: min,
      max: max,
      value: s[name]
    });
    el.onchange = function () {
      return change(name, +el.value);
    };
    return field(label, el);
  };
  var check = function check(label, name) {
    var el = h('input', {
      type: 'checkbox',
      checked: !!s[name]
    });
    el.onchange = function () {
      return change(name, el.checked ? 1 : 0);
    };
    return field(label, el);
  };
  var reset = h('button', {
    textContent: 'الإعدادات الافتراضية'
  });
  reset.onclick = function () {
    store.set('cam_' + i.id, Object.assign({}, CAM_DEFAULTS));
    refreshView();
    if (!DESIGNER) {
      camSend(i, 'led', 0, function () {});
      camApply(i, function () {});
    }
    redraw();
  };
  return [pick('الدقة', 'framesize', [['QVGA 320×240', 'qvga'], ['VGA 640×480', 'vga'], ['SVGA 800×600', 'svga'], ['XGA 1024×768', 'xga']]), pick('جودة الصورة', 'quality', [['منخفضة (أسرع)', 'low'], ['متوسطة', 'med'], ['عالية', 'high']]), slide('الإضاءة (الفلاش)', 'led', 0, 255), pick('تدوير الصورة', 'rotate', [['0°', 0], ['90°', 90], ['180°', 180], ['270°', 270]]), check('عكس أفقي', 'hmirror'), check('عكس رأسي', 'vflip'), slide('السطوع', 'brightness', -2, 2), slide('التباين', 'contrast', -2, 2), slide('تشبع الألوان', 'saturation', -2, 2), note, reset];
}
/* MJPEG stream from an ESP32-CAM. The designer only shows a placeholder. */
/* Full screen: the video alone, outside the scaled layout, which an old phone draws with difficulty. */
var _closeFull = null;
function openFull(i, img, restore) {
  if (_closeFull) return;
  var box = h('div', {
      id: 'camfull'
    }),
    st = $('stage'),
    y = window.pageYOffset;
  var place = function place() {
    var r = camSettings(i).rotate,
      side = r === 90 || r === 270,
      W = innerWidth,
      H = innerHeight,
      w = side ? H : W,
      ht = side ? W : H,
      t = "rotate(".concat(r, "deg)");
    Object.assign(img.style, {
      width: w + 'px',
      height: ht + 'px',
      left: (W - w) / 2 + 'px',
      top: (H - ht) / 2 + 'px',
      webkitTransform: t,
      transform: t
    });
  };
  box.append(img);
  document.body.append(box);
  st.style.display = 'none';
  place();
  addEventListener('resize', place);
  _closeFull = function closeFull() {
    _closeFull = null;
    removeEventListener('resize', place);
    restore();
    box.remove();
    st.style.display = '';
    fit();
    refresh();
    scrollTo(0, y);
  };
  box.onclick = function () {
    return _closeFull();
  };
}
/* Recording: the app becomes the camera's only viewer and sends the pictures back for display. */
var recording = null;
window.recFrame = function (data) {
  if (recording) recording.frame(data);
};
window.recEnded = function () {
  if (recording) recording.ended();
};
function camera(i, b) {
  var img = h('img', {
      alt: ''
    }),
    note = h('div', {
      className: 'camnote'
    }),
    btn = h('button'),
    view = h('div', {
      className: 'cam'
    }, img, note);
  var set = h('button', {
      textContent: '⚙'
    }),
    shot = h('button', {
      textContent: '📷'
    }),
    rec = h('button', {
      className: 'camrec',
      textContent: '●',
      title: 'تسجيل فيديو'
    }),
    bar = h('div', {
      className: 'cambar'
    }, btn, rec, set, shot);
  var vw = Math.max(60, i.w - 26),
    vh = Math.max(60, i.h - 105);
  view.style.height = vh + 'px';
  var rotate = function rotate() {
    var r = camSettings(i).rotate,
      side = r === 90 || r === 270,
      w = side ? vh : vw,
      ht = side ? vw : vh,
      t = "rotate(".concat(r, "deg)");
    Object.assign(img.style, {
      width: w + 'px',
      height: ht + 'px',
      left: (vw - w) / 2 + 'px',
      top: (vh - ht) / 2 + 'px',
      webkitTransform: t,
      transform: t
    });
  };
  camViews[i.id] = rotate;
  var restore = function restore() {
    view.insertBefore(img, note);
    rotate();
  };
  view.onclick = function () {
    if (!DESIGNER && playing[i.id] && img.style.display !== 'none') openFull(i, img, restore);
  };
  var timer,
    run = 0;
  var stop = function stop() {
    run++;
    clearTimeout(timer);
    img.onload = img.onerror = null;
    img.removeAttribute('src');
    img.src = '';
    img.style.display = 'none';
  };
  var _start = function start() {
    stop();
    if (!camBase(i.url)) {
      note.textContent = 'العنوان يجب أن يبدأ بـ http://';
      return;
    }
    var mine = run;
    note.textContent = 'جارٍ الاتصال بالكاميرا…';
    camApply(i, function (ok) {
      if (mine !== run) return;
      img.onload = function () {
        note.textContent = ok ? '' : 'تعذر ضبط الإعدادات (حدّث كود الكاميرا)';
      };
      img.onerror = function () {
        if (_closeFull) _closeFull();
        img.style.display = 'none';
        note.textContent = 'تعذر الاتصال. إعادة المحاولة…';
        timer = setTimeout(_start, 3000);
      };
      rotate();
      img.style.display = '';
      img.src = i.url + (i.url.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now();
    });
  };
  var show = function show() {
    var dObj = getDev(i.devId || activeDevId);
    var ext = dObj && i.url && !i.url.includes(dObj.ip) ? ' (بث خارجي)' : '';
    btn.textContent = playing[i.id] ? '■ إيقاف' : '▶ تشغيل البث';
    if (!playing[i.id]) note.textContent = (DESIGNER ? 'يظهر البث داخل التطبيق' : 'البث متوقف') + ext;
  };
  var clock;
  var recIdle = function recIdle() {
    clearInterval(clock);
    rec.textContent = '●';
    rec.classList.remove('on');
  };
  var stopRec = function stopRec() {
    if (recording && recording.id === i.id) {
      recording = null;
      window.Android.stopRecording();
      recIdle();
    }
  };
  var record = function record() {
    if (recording) return;
    stop();
    if (!window.Android.startRecording(i.url)) {
      if (playing[i.id]) _start();
      return;
    }
    playing[i.id] = true;
    show();
    img.style.display = '';
    rotate();
    note.textContent = 'جارٍ الاتصال بالكاميرا…';
    var began = Date.now(),
      time = function time() {
        var s = Math.floor((Date.now() - began) / 1000);
        rec.textContent = '■ ' + Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2);
      };
    recording = {
      id: i.id,
      frame: function frame(data) {
        note.textContent = '';
        img.src = 'data:image/jpeg;base64,' + data;
      },
      ended: function ended() {
        recording = null;
        recIdle();
        if (playing[i.id]) _start();
      }
    };
    rec.classList.add('on');
    time();
    clock = setInterval(time, 1000);
  };
  rec.onclick = function () {
    if (DESIGNER || !camBase(i.url) || !window.Android || !window.Android.startRecording) return;
    if (!recording) {
      camApply(i, record);
      return;
    }
    /* the stream comes back when the app reports that the file is closed */
    if (recording.id === i.id) window.Android.stopRecording();
  };
  btn.onclick = function () {
    if (DESIGNER) return;
    playing[i.id] = !playing[i.id];
    if (playing[i.id]) _start();else {
      stopRec();
      stop();
    }
    show();
  };
  set.onclick = function () {
    if (!DESIGNER && camBase(i.url)) camDialog(i, rotate);
  };
  shot.onclick = function () {
    if (!DESIGNER && camBase(i.url) && window.Android) window.Android.savePhoto(camBase(i.url) + '/capture', camSettings(i).rotate);
  };
  img.style.display = 'none';
  rotate();
  show();
  if (playing[i.id]) _start();
  cameraStops.push(function () {
    stopRec();
    stop();
  });
  b.append(view, bar);
}
var cameraStops = [];
function arc(i, setter) {
  var box = h('div', {
      className: 'body'
    }),
    NS = 'http://www.w3.org/2000/svg';
  var s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 200 200');
  var path = 'M 43 157 A 80 80 0 1 1 157 157';
  s.innerHTML = "<path d=\"".concat(path, "\" fill=\"none\" stroke=\"#ffffff18\" stroke-width=\"15\" stroke-linecap=\"round\"/><path class=\"v\" d=\"").concat(path, "\" fill=\"none\" stroke=\"").concat(i.color, "\" stroke-width=\"15\" stroke-linecap=\"round\"/><text x=\"100\" y=\"110\" text-anchor=\"middle\" fill=\"").concat(i.color, "\" font-size=\"40\" font-weight=\"bold\"></text><text x=\"100\" y=\"138\" text-anchor=\"middle\" fill=\"#cbd5f5\" font-size=\"18\"></text><text x=\"40\" y=\"188\" text-anchor=\"middle\" fill=\"#8b98bd\" font-size=\"14\">").concat(+i.min, "</text><text x=\"160\" y=\"188\" text-anchor=\"middle\" fill=\"#8b98bd\" font-size=\"14\">").concat(+i.max, "</text>");
  box.append(s);
  var bar = s.querySelector('.v'),
    txt = s.querySelectorAll('text');
  txt[1].textContent = i.unit;
  var needle = null;
  if (i.style === 'needle' && !setter) {
    needle = document.createElementNS(NS, 'line');
    for (var _i6 = 0, _arr3 = [['x1', 100], ['y1', 100], ['x2', 100], ['y2', 38], ['stroke', '#fff'], ['stroke-width', 4], ['stroke-linecap', 'round']]; _i6 < _arr3.length; _i6++) {
      var _arr3$_i = _slicedToArray(_arr3[_i6], 2),
        a = _arr3$_i[0],
        v = _arr3$_i[1];
      needle.setAttribute(a, v);
    }
    s.appendChild(needle);
    txt[0].setAttribute('y', '152');
    txt[0].setAttribute('font-size', '28');
    txt[1].setAttribute('y', '172');
  }
  var draw = function draw(v) {
    var f = v === null ? 0 : Math.max(0, Math.min(1, (v - i.min) / (i.max - i.min || 1)));
    bar.style.strokeDasharray = "".concat(f * 377, " 800");
    bar.style.opacity = f ? 1 : 0;
    txt[0].textContent = fmt(v);
    if (needle) needle.setAttribute('transform', "rotate(".concat(f * 270 - 135, " 100 100)"));
  };
  if (setter) {
    var _v = null;
    var at = function at(e) {
      var r = s.getBoundingClientRect();
      var a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
      a = (a - 135 + 360) % 360;
      if (a > 270) a = a > 315 ? 0 : 270;
      _v = Math.round(+i.min + a / 270 * (i.max - i.min));
      draw(_v);
    };
    s.style.touchAction = 'none';
    gesture(s, function (e) {
      if (editing) return false;
      at(e);
    }, at, function () {
      if (_v !== null) {
        // a PWM knob shows the user's range and sends the board's range
        var did = i.devId || activeDevId,
          pwm = /^P\d/.test(i.ch);
        output(i.ch, pwm ? Math.round((_v - i.min) / (i.max - i.min || 1) * boardSpecFor(getDev(did).board).pwmMax) : _v, did);
        _v = null;
      }
    });
  }
  updaters.push(function () {
    var did = i.devId || activeDevId,
      x = valFor(did, i.ch);
    draw(x !== null && setter && /^P\d/.test(i.ch) ? Math.round(+i.min + x / boardSpecFor(getDev(did).board).pwmMax * (i.max - i.min)) : x);
  });
  return box;
}
function drawMulti(cv, i, series, colors, range) {
  var _ref;
  var W = cv.width = cv.clientWidth,
    H = cv.height = cv.clientHeight,
    g = cv.getContext('2d');
  if (!W || !H) return;
  var now = Date.now(),
    did = i.devId || activeDevId;
  var lines = series.map(function (p) {
    return (hist[keyOf(did, p[1])] || hist[p[1]] || []).filter(function (q) {
      return q[0] >= now - range;
    });
  });
  var all = (_ref = []).concat.apply(_ref, _toConsumableArray(lines)).map(function (q) {
      return q[1];
    }),
    lo = _callSpread(Math.min, Math, [+i.min].concat(_toConsumableArray(all))),
    hi = _callSpread(Math.max, Math, [+i.max].concat(_toConsumableArray(all)));
  var X = function X(t) {
      return 30 + (t - (now - range)) / range * (W - 40);
    },
    Y = function Y(v) {
      return H - 18 - (v - lo) / (hi - lo || 1) * (H - 26);
    };
  g.font = '11px sans-serif';
  g.strokeStyle = '#ffffff15';
  g.fillStyle = '#8b98bd';
  for (var k = 0; k <= 4; k++) {
    var v = lo + (hi - lo) * k / 4;
    g.beginPath();
    g.moveTo(30, Y(v));
    g.lineTo(W - 10, Y(v));
    g.stroke();
    g.fillText(Math.round(v), 4, Y(v) + 4);
  }
  for (var _k2 = 0; _k2 <= 4; _k2++) {
    var t = now - range + range * _k2 / 4;
    g.fillText(new Date(t).toLocaleTimeString('en-GB').slice(0, 5), Math.min(X(t), W - 32), H - 4);
  }
  lines.forEach(function (data, n) {
    if (!data.length) return;
    g.beginPath();
    data.forEach(function (q, k) {
      return g[k ? 'lineTo' : 'moveTo'](X(q[0]), Y(q[1]));
    });
    g.strokeStyle = colors[n];
    g.lineWidth = 2.5;
    g.stroke();
    var last = data[data.length - 1];
    g.beginPath();
    g.arc(X(last[0]), Y(last[1]), 4, 0, 7);
    g.fillStyle = colors[n];
    g.fill();
  });
}
function drawChart(cv, i, range) {
  var W = cv.width = cv.clientWidth,
    H = cv.height = cv.clientHeight,
    g = cv.getContext('2d');
  if (!W || !H) return;
  var now = Date.now(),
    hk = keyOf(i.devId || activeDevId, i.ch),
    data = (hist[hk] || hist[i.ch] || []).filter(function (p) {
      return p[0] >= now - range;
    });
  var lo = _callSpread(Math.min, Math, [+i.min].concat(_toConsumableArray(data.map(function (p) {
      return p[1];
    })))),
    hi = _callSpread(Math.max, Math, [+i.max].concat(_toConsumableArray(data.map(function (p) {
      return p[1];
    }))));
  var X = function X(t) {
      return 30 + (t - (now - range)) / range * (W - 40);
    },
    Y = function Y(v) {
      return H - 18 - (v - lo) / (hi - lo || 1) * (H - 26);
    };
  g.font = '11px sans-serif';
  g.strokeStyle = '#ffffff15';
  g.fillStyle = '#8b98bd';
  for (var k = 0; k <= 4; k++) {
    var v = lo + (hi - lo) * k / 4;
    g.beginPath();
    g.moveTo(30, Y(v));
    g.lineTo(W - 10, Y(v));
    g.stroke();
    g.fillText(Math.round(v), 4, Y(v) + 4);
  }
  for (var _k3 = 0; _k3 <= 4; _k3++) {
    var t = now - range + range * _k3 / 4;
    g.fillText(new Date(t).toLocaleTimeString('en-GB').slice(0, 5), Math.min(X(t), W - 32), H - 4);
  }
  if (!data.length) return;
  g.beginPath();
  data.forEach(function (p, k) {
    return g[k ? 'lineTo' : 'moveTo'](X(p[0]), Y(p[1]));
  });
  g.strokeStyle = i.color;
  g.lineWidth = 2.5;
  g.shadowColor = i.color;
  g.shadowBlur = 8;
  g.stroke();
  g.lineTo(X(data[data.length - 1][0]), H - 18);
  g.lineTo(X(data[0][0]), H - 18);
  g.globalAlpha = .15;
  g.fillStyle = i.color;
  g.fill();
}
function showData(i) {
  var hk = keyOf(i.devId || activeDevId, i.ch),
    rows = (hist[hk] || hist[i.ch] || []).slice(-100).reverse();
  open_(h('h3', {
    textContent: i.name
  }), _callSpread(h, void 0, ['table', {}, h('tr', {}, h('th', {
    textContent: 'الوقت'
  }), h('th', {
    textContent: 'القيمة'
  }))].concat(_toConsumableArray(rows.map(function (p) {
    return h('tr', {}, h('td', {
      textContent: new Date(p[0]).toLocaleString('en-GB')
    }), h('td', {
      textContent: fmt(p[1])
    }));
  })))));
}
/* repeats a command every 0.3s until told to stop; stops if the widget leaves the screen */
function beater(el, stop) {
  var timer = 0;
  return function (say) {
    clearInterval(timer);
    if (say) timer = setInterval(function () {
      if (document.contains(el)) say();else {
        clearInterval(timer);
        stop();
      }
    }, 300);
  };
}
function body(i) {
  var did = i.devId || activeDevId,
    vOf = function vOf(c) {
      return valFor(did, c);
    },
    b = h('div', {
      className: 'body'
    }),
    on = function on() {
      return vOf(i.ch) > 0;
    };
  switch (i.type) {
    case 'camera':
      camera(i, b);
      break;
    case 'switch':
      {
        var t = h('button', {
          className: 'tg' + (i.style ? ' ' + i.style : '')
        }, h('i'), h('span'));
        t.onclick = function () {
          return output(i.ch, on() ? 0 : 1, did);
        };
        updaters.push(function () {
          t.classList.toggle('on', on());
          t.lastChild.textContent = on() ? 'ON' : 'OFF';
        });
        b.append(t);
        break;
      }
    case 'push':
      {
        var _t = h('button', {
            className: 'push',
            textContent: 'اضغط'
          }),
          ph = Math.max(36, i.h - 55);
        _t.style.height = ph + 'px';
        if (i.style === 'round') {
          _t.style.width = ph + 'px';
          _t.style.borderRadius = '50%';
        }
        gesture(_t, function () {
          output(i.ch, 1, did);
        }, function () {}, function () {
          var ok = keyOf(did, i.ch);
          if (outputs[ok]) output(i.ch, 0, did);
        });
        b.append(_t);
        break;
      }
    case 'slider':
      {
        var r = h('input', {
            type: 'range',
            min: i.min,
            max: i.max
          }),
          n = h('span');
        r.oninput = function () {
          return n.textContent = r.value;
        };
        r.onchange = function () {
          return output(i.ch, +r.value, did);
        };
        updaters.push(function () {
          if (document.activeElement !== r) r.value = vOf(i.ch) === null ? i.min : vOf(i.ch);
          n.textContent = r.value;
        });
        b.append(r, n);
        break;
      }
    case 'fan':
      {
        var dObj = getDev(did) || activeDev(),
          pwmMax = boardSpecFor(dObj.board).pwmMax;
        var _iterator4 = _createForOfIteratorHelper(parts(i.opts, DEFAULT_LEVELS)),
          _step4;
        try {
          var _loop2 = function _loop2() {
            var _step4$value = _slicedToArray(_step4.value, 2),
              n = _step4$value[0],
              p = _step4$value[1];
            var v = Math.round(Math.max(0, Math.min(100, +p || 0)) / 100 * pwmMax),
              t = h('button', {
                className: 'lv'
              }, h('span', {
                textContent: n
              }), h('span', {
                textContent: +p || 0
              }));
            t.onclick = function () {
              return output(i.ch, v, did);
            };
            updaters.push(function () {
              return t.classList.toggle('on', vOf(i.ch) === v);
            });
            b.append(t);
          };
          for (_iterator4.s(); !(_step4 = _iterator4.n()).done;) {
            _loop2();
          }
        } catch (err) {
          _iterator4.e(err);
        } finally {
          _iterator4.f();
        }
        break;
      }
    case 'gauge':
      if (i.style === 'number') {
        var _n = h('div', {
          className: 'big huge'
        });
        updaters.push(function () {
          return _n.textContent = fmt(vOf(i.ch)) + ' ' + i.unit;
        });
        b.append(_n);
        break;
      }
      return arc(i, false);
    case 'servo':
      return arc(i, true);
    case 'tank':
      {
        var th = Math.max(40, i.h - 100),
          tank = h('div', {
            className: 'vessel'
          }),
          water = h('i'),
          _n2 = h('div', {
            className: 'big'
          });
        tank.style.height = th + 'px';
        water.style.background = i.color;
        tank.append(water);
        updaters.push(function () {
          var v = vOf(i.ch),
            f = v === null ? 0 : Math.max(0, Math.min(1, (v - i.min) / (i.max - i.min || 1)));
          water.style.height = f * (th - 6) + 'px';
          _n2.textContent = v === null ? '—' : Math.round(f * 100) + '%';
        });
        b.append(tank, _n2);
        break;
      }
    case 'joystick':
      {
        var size = Math.max(80, Math.min(i.w - 30, i.h - 60)),
          pad = h('div', {
            className: 'joy'
          }),
          stick = h('i');
        pad.style.width = pad.style.height = size + 'px';
        pad.append(stick);
        var last = 0,
          sent = '',
          later = 0;
        var hold = beater(pad, function () {
          output('JX', 0, did);
          output('JY', 0, did);
        });
        var _move = function move(x, y, force) {
          stick.style.left = 50 + x * 32 + '%';
          stick.style.top = 50 + y * 32 + '%';
          clearTimeout(later);
          var msg = Math.round(x * 100) + ',' + Math.round(-y * 100),
            now = Date.now();
          if (msg === sent) return;
          // at most ten messages a second, but the final position is always delivered
          if (!force && now - last < 100) {
            later = setTimeout(function () {
              return _move(x, y, true);
            }, 100 - (now - last));
            return;
          }
          sent = msg;
          last = now;
          var jx = Math.round(x * 100),
            jy = Math.round(-y * 100),
            say = function say() {
              output('JX', jx, did);
              output('JY', jy, did);
            };
          say();
          hold(jx || jy ? say : null);
        };
        var at = function at(e) {
          var r = pad.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width * 2 - 1,
            y = (e.clientY - r.top) / r.height * 2 - 1;
          var d = Math.sqrt(x * x + y * y);
          if (d > 1) {
            x /= d;
            y /= d;
          }
          _move(x, y);
        };
        gesture(pad, function (e) {
          if (editing) return false;
          at(e);
        }, at, function () {
          return _move(0, 0, true);
        });
        b.append(pad);
        break;
      }
    case 'dpad':
      {
        var _size = Math.max(90, Math.min(i.w - 30, i.h - 60)),
          _pad = h('div', {
            className: 'arrows'
          });
        _pad.style.width = _pad.style.height = _size + 'px';
        var _hold = beater(_pad, function () {
          return output('DIR', 0, did);
        });
        var _loop3 = function _loop3() {
          var _arr4$_i = _slicedToArray(_arr4[_i7], 3),
            label = _arr4$_i[0],
            code = _arr4$_i[1],
            cls = _arr4$_i[2];
          var t = h('button', {
              className: cls,
              textContent: label
            }),
            say = function say() {
              return output('DIR', code, did);
            };
          gesture(t, function () {
            if (editing) return false;
            say();
            _hold(say);
          }, function () {}, function () {
            _hold(null);
            output('DIR', 0, did);
          });
          _pad.append(t);
        };
        for (var _i7 = 0, _arr4 = [['▲', 1, 'u'], ['◀', 3, 'l'], ['▶', 4, 'r'], ['▼', 2, 'd']]; _i7 < _arr4.length; _i7++) {
          _loop3();
        }
        b.append(_pad);
        break;
      }
    case 'rgb':
      {
        var box = h('div', {
            className: 'swatches'
          }),
          level = h('input', {
            type: 'range',
            min: 5,
            max: 100,
            value: store.get('rgbl_' + i.id, 100)
          });
        var push = function push() {
          var c = store.get('rgb_' + i.id, 0),
            f = level.value / 100;
          output('RGB', (Math.round((c >> 16 & 255) * f) << 16) + (Math.round((c >> 8 & 255) * f) << 8) + Math.round((c & 255) * f), did);
        };
        var _loop4 = function _loop4() {
          var c = _arr5[_i8];
          var t = h('button', {
            textContent: c ? '' : '✕',
            ariaLabel: c ? 'لون' : 'إطفاء'
          });
          t.style.background = '#' + ('00000' + c.toString(16)).slice(-6);
          t.onclick = function () {
            store.set('rgb_' + i.id, c);
            push();
          };
          box.append(t);
        };
        for (var _i8 = 0, _arr5 = [0xff0000, 0xff8000, 0xffff00, 0x00ff00, 0x00ffff, 0x0000ff, 0x8000ff, 0xff00ff, 0xffffff, 0]; _i8 < _arr5.length; _i8++) {
          _loop4();
        }
        level.onchange = function () {
          store.set('rgbl_' + i.id, +level.value);
          push();
        };
        b.append(box, level);
        break;
      }
    case 'knob':
      return arc(i, true);
    case 'bar':
      {
        var _n3 = h('div', {
            className: 'big'
          }),
          _t2 = h('div'),
          f = h('div');
        var _th = Math.max(20, i.h - 100);
        _t2.style.cssText = "position:relative;width:16px;height:".concat(_th, "px;border-radius:9px;background:rgba(255,255,255,.12)");
        f.style.cssText = "position:absolute;bottom:0;left:0;width:100%;border-radius:9px;background:".concat(i.color, ";box-shadow:0 0 12px ").concat(i.color);
        _t2.append(f);
        updaters.push(function () {
          var v = vOf(i.ch);
          f.style.height = Math.max(0, Math.min(1, (v - i.min) / (i.max - i.min || 1))) * _th + 'px';
          _n3.textContent = fmt(v) + i.unit;
        });
        b.append(_t2, _n3);
        break;
      }
    case 'value':
      {
        var _n4 = h('div', {
          className: 'big'
        });
        updaters.push(function () {
          return _n4.textContent = fmt(vOf(i.ch)) + ' ' + i.unit;
        });
        b.append(_n4);
        break;
      }
    case 'entry':
      {
        var text = i.style === 'text',
          _r = h('input', {
            type: text ? 'text' : 'number',
            maxLength: 100,
            value: store.get('in_' + i.id, ''),
            placeholder: text ? 'اكتب نصاً' : 'اكتب رقماً'
          }),
          ok = h('button', {
            textContent: 'إرسال'
          });
        var go = function go() {
          var v = _r.value.trim();
          if (!v || DESIGNER && editing) return;
          store.set('in_' + i.id, v);
          var sent = DESIGNER || online(did);
          if (sent) output(i.ch, v, did);
          _r.blur();
          ok.textContent = sent ? '✓' : 'غير متصل';
          setTimeout(function () {
            return ok.textContent = 'إرسال';
          }, 1500);
        };
        ok.onclick = go;
        _r.onkeydown = function (e) {
          if (e.keyCode === 13) go();
        };
        b.append(h('div', {
          className: 'entrybox'
        }, _r, ok));
        break;
      }
    case 'msg':
      {
        var list = h('div', {
          className: 'msglist'
        });
        list.style.height = Math.max(40, i.h - 55) + 'px';
        var shown = null;
        updaters.push(function () {
          var m = messages[keyOf(did, i.ch)] || [],
            mark = m.length ? m.length + ' ' + m[0][0] + m[0][1] : '';
          if (mark === shown) return;
          shown = mark;
          _callSpread(list.replaceChildren, list, _toConsumableArray(m.length ? m.map(function (x) {
            return h('div', {}, h('small', {
              textContent: new Date(x[0]).toLocaleTimeString('en-GB')
            }), h('span', {
              dir: 'auto',
              textContent: x[1]
            }));
          }) : [h('div', {
            textContent: 'لا توجد رسائل بعد'
          })]));
        });
        b.append(list);
        break;
      }
    case 'timer':
      {
        var _saved = store.get('tm_' + i.id, i.secs),
          _n5 = h('div', {
            className: 'big'
          }),
          min = h('input', {
            type: 'number',
            min: 0,
            max: 1440,
            value: Math.floor(_saved / 60)
          }),
          sec = h('input', {
            type: 'number',
            min: 0,
            max: 59,
            value: _saved % 60
          }),
          _t3 = h('button');
        var left = function left() {
            return vOf('W' + i.ch.slice(1)) || 0;
          },
          two = function two(x) {
            return ('0' + x).slice(-2);
          };
        var run = function run(s) {
          if (startTimer(i, did, s) === false) {
            _t3.textContent = 'غير متصل';
            setTimeout(refresh, 1500);
          }
        };
        _t3.onclick = function () {
          if (left() > 0) {
            run(0);
            return;
          }
          var s = Math.max(0, Math.min(86400, Math.round((+min.value || 0) * 60 + (+sec.value || 0))));
          if (!s) return;
          store.set('tm_' + i.id, s);
          run(s);
        };
        updaters.push(function () {
          var s = left();
          _n5.textContent = two(Math.floor(s / 60)) + ':' + two(s % 60);
          _t3.textContent = s > 0 ? 'إيقاف' : 'ابدأ';
        });
        b.append(_n5, h('div', {
          className: 'timebox'
        }, min, h('span', {
          textContent: 'د'
        }), sec, h('span', {
          textContent: 'ث'
        })), _t3);
        break;
      }
    case 'multi':
      {
        var range = 36e5;
        var series = parts(i.opts, DEFAULT_SERIES).slice(0, 3),
          colors = [i.color, '#4ade80', '#fbbf24'],
          cv = h('canvas'),
          bar = h('div', {
            className: 'rg'
          }),
          legend = h('div', {
            className: 'legend'
          });
        var values_ = series.map(function (p, n) {
          var v = h('b'),
            e = h('span', {}, h('i'), h('span', {
              textContent: p[0]
            }), v);
          e.firstChild.style.background = colors[n];
          legend.append(e);
          return v;
        });
        [['5m', 3e5], ['15m', 9e5], ['1h', 36e5], ['6h', 216e5], ['24h', 864e5]].forEach(function (_ref2) {
          var _ref3 = _slicedToArray(_ref2, 2),
            name = _ref3[0],
            r = _ref3[1];
          var t = h('button', {
            textContent: name,
            className: r === range ? 'on' : ''
          });
          t.onclick = function () {
            range = r;
            _toConsumableArray(bar.children).forEach(function (c) {
              return c.classList.toggle('on', c === t);
            });
            refresh();
          };
          bar.append(t);
        });
        cv.style.height = Math.max(60, i.h - 120) + 'px';
        updaters.push(function () {
          values_.forEach(function (v, n) {
            return v.textContent = fmt(vOf(series[n][1]));
          });
          drawMulti(cv, i, series, colors, range);
        });
        b.append(legend, cv, bar);
        break;
      }
    case 'camset':
      {
        var cam = camTarget(i),
          _box = h('div', {
            className: 'camsettings'
          });
        _box.style.height = Math.max(60, i.h - 55) + 'px';
        var _draw = function draw() {
          return _callSpread(_box.replaceChildren, _box, _toConsumableArray(cam ? [h('div', {
            className: 'camname',
            textContent: cam.name
          })].concat(_toConsumableArray(camControls(cam, function () {
            if (camViews[cam.id]) camViews[cam.id]();
          }, _draw))) : [h('div', {
            textContent: 'أضف عنصر كاميرا أولاً'
          })]));
        };
        _draw();
        b.append(_box);
        break;
      }
    case 'led':
      {
        var l = h('div', {
          className: 'led'
        });
        updaters.push(function () {
          return l.classList.toggle('on', on());
        });
        b.append(l);
        break;
      }
    case 'alarm':
      {
        var _n6 = h('div', {
          className: 'big',
          textContent: "> ".concat(i.limit, " ").concat(i.unit)
        });
        updaters.push(function () {
          var r = vOf(i.ch) !== null && vOf(i.ch) > i.limit;
          if (b.parentElement) b.parentElement.classList.toggle('ringing', r);
          if (r && !b.dataset.r) if (navigator.vibrate) navigator.vibrate(400);
          b.dataset.r = r ? '1' : '';
        });
        _n6.onclick = function () {
          muted[i.id] = true;
        };
        b.append(_n6);
        break;
      }
    case 'data':
      {
        var _t4 = h('button', {
          textContent: 'عرض السجل ‹'
        });
        _t4.onclick = function () {
          return showData(i);
        };
        b.append(_t4);
        break;
      }
    case 'chart':
      {
        var _range = 36e5;
        var _cv = h('canvas'),
          _bar = h('div', {
            className: 'rg'
          });
        [['5m', 3e5], ['15m', 9e5], ['1h', 36e5], ['6h', 216e5], ['24h', 864e5]].forEach(function (_ref4) {
          var _ref5 = _slicedToArray(_ref4, 2),
            n = _ref5[0],
            r = _ref5[1];
          var t = h('button', {
            textContent: n,
            className: r === _range ? 'on' : ''
          });
          t.onclick = function () {
            _range = r;
            _toConsumableArray(_bar.children).forEach(function (c) {
              return c.classList.toggle('on', c === t);
            });
            refresh();
          };
          _bar.append(t);
        });
        _cv.style.height = Math.max(60, i.h - 90) + 'px';
        updaters.push(function () {
          return drawChart(_cv, i, _range);
        });
        b.append(_cv, _bar);
        break;
      }
    case 'list':
      var _iterator5 = _createForOfIteratorHelper(parts(i.opts, DEFAULT_ROWS)),
        _step5;
      try {
        var _loop5 = function _loop5() {
          var _step5$value = _slicedToArray(_step5.value, 3),
            n = _step5$value[0],
            c = _step5$value[1],
            u = _step5$value[2];
          var v = h('b');
          updaters.push(function () {
            return v.textContent = fmt(vOf(c)) + ' ' + (u || '');
          });
          b.append(h('div', {
            className: 'row'
          }, h('span', {
            textContent: n
          }), v));
        };
        for (_iterator5.s(); !(_step5 = _iterator5.n()).done;) {
          _loop5();
        }
      } catch (err) {
        _iterator5.e(err);
      } finally {
        _iterator5.f();
      }
      break;
    case 'schedule':
      {
        var _t5 = h('button');
        var show = function show() {
          return _t5.textContent = i.active ? "".concat(i.on, " \u2190 ").concat(i.off) : 'غير مفعّلة';
        };
        _t5.onclick = function () {
          if (DESIGNER && editing) props(i);
        };
        show();
        b.append(_t5);
        break;
      }
  }
  return b;
}

/* Widgets made of fixed-size parts grow and shrink as a whole: [width, height] at which they
   are shown at their natural size. The others already size their drawing from the widget. */
var NATURAL = {
  led: [150, 110],
  value: [190, 110],
  slider: [240, 100],
  label: [250, 50],
  alarm: [190, 110],
  data: [190, 110],
  schedule: [200, 140],
  entry: [300, 130],
  timer: [240, 230],
  rgb: [300, 240],
  fan: [180, 260],
  list: [300, 160]
};
var isRow = function isRow(i) {
  return i.w >= i.h * 2.4;
};
function natural(i) {
  if (i.type === 'switch') return isRow(i) ? [200, 75] : [130, 90];
  if (i.type === 'gauge' && i.style === 'number') return [210, 130];
  return NATURAL[i.type] || null;
}
var clamp = function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
};

/* ---------- pages / tabs ---------- */
function editPage(p) {
  var name = h('input', {
    value: p.name
  });
  var ok = h('button', {
      textContent: 'حفظ'
    }),
    del = h('button', {
      textContent: 'حذف الصفحة'
    });
  ok.onclick = function () {
    var v = name.value.trim();
    if (v) p.name = v.slice(0, 24);
    saveLayout();
    $('dlg').close();
    renderTabs();
  };
  del.disabled = pages.length <= 1;
  del.onclick = function () {
    if (pages.length <= 1) return;
    pages = pages.filter(function (x) {
      return x.id !== p.id;
    });
    if (activePageId === p.id) activePageId = pages[0].id;
    saveLayout();
    $('dlg').close();
    render();
  };
  open_(h('h3', {
    textContent: 'إعدادات الصفحة'
  }), field('اسم الصفحة', name), ok, del);
}
function addPage() {
  if (pages.length >= 12) return;
  var p = mkPage('صفحة ' + (pages.length + 1));
  pages.push(p);
  activePageId = p.id;
  saveLayout();
  render();
}
function renderTabs() {
  var tb = $('tabs');
  tb.replaceChildren();
  tb.hidden = !DESIGNER && pages.length < 2;
  var _iterator6 = _createForOfIteratorHelper(pages),
    _step6;
  try {
    var _loop6 = function _loop6() {
      var p = _step6.value;
      var b = h('button', {
        className: 'tab' + (p.id === activePageId ? ' on' : ''),
        textContent: p.name
      });
      b.onclick = function () {
        if (p.id === activePageId) return;
        activePageId = p.id;
        if (DESIGNER) $('screen').scrollTop = 0;else window.scrollTo(0, 0);
        render();
      };
      if (DESIGNER) {
        var ed = h('span', {
          className: 'tedit',
          title: 'تعديل الصفحة',
          textContent: '✎'
        });
        ed.onclick = function (ev) {
          ev.stopPropagation();
          editPage(p);
        };
        b.append(ed);
        b.oncontextmenu = function (ev) {
          ev.preventDefault();
          editPage(p);
        };
      }
      tb.append(b);
    };
    for (_iterator6.s(); !(_step6 = _iterator6.n()).done;) {
      _loop6();
    }
  } catch (err) {
    _iterator6.e(err);
  } finally {
    _iterator6.f();
  }
  if (DESIGNER && pages.length < 12) {
    var add = h('button', {
      className: 'tab add',
      title: 'إضافة صفحة',
      textContent: '＋'
    });
    add.onclick = addPage;
    tb.append(add);
  }
}

/* ---------- layout and editor ---------- */
var zoom = null; // designer zoom; null means "fit the window"
// header height in screen units, and how much the 1200-wide design shrinks in the preview
var BAR = 122,
  previewScale = function previewScale() {
    return view === 'p' ? 675 / 1200 : 1;
  };
function fit() {
  var items = curPage().items;
  var st = $('stage'),
    p = view === 'p',
    W = p ? 675 : 1200,
    H = p ? 1200 : 675,
    s = DESIGNER ? previewScale() : Math.min(innerWidth / 1200, 1.6);
  var hgt = _callSpread(Math.max, Math, [DESIGNER ? (H - BAR) / s : 800].concat(_toConsumableArray(items.map(function (i) {
    return i.y + i.h + 20;
  }))));
  st.style.height = hgt + 'px';
  st.style.transform = "scale(".concat(s, ")");
  st.style.marginBottom = hgt * (s - 1) + 'px';
  if (!DESIGNER) return;
  var pw = W + (p ? 44 : 130),
    ph = H + (p ? 130 : 44),
    work = $('work'),
    phone = $('phone');
  $('screen').style.width = W + 'px';
  $('screen').style.height = H + 'px';
  phone.className = p ? 'portrait' : 'landscape';
  phone.style.width = pw + 'px';
  phone.style.height = ph + 'px';
  var z = zoom || Math.max(.2, Math.min((work.clientWidth - 32) / pw, (work.clientHeight - 32) / ph));
  phone.style.transform = "scale(".concat(z, ")");
  $('zoombox').style.width = pw * z + 'px';
  $('zoombox').style.height = ph * z + 'px';
  $('zval').textContent = Math.round(z * 100) + '%';
  $('land').className = p ? '' : 'on';
  $('port').className = p ? 'on' : '';
}
function setZoom(z) {
  zoom = z === null ? null : Math.max(.2, Math.min(2.5, z));
  fit();
  refresh();
}
var zoomNow = function zoomNow() {
  return $('phone').getBoundingClientRect().width / $('phone').offsetWidth;
};
/* put a new widget in the middle of what is visible now, whatever was scrolled or zoomed */
function addItem(type) {
  var page = curPage();
  var item = mk(type, 0, 0),
    stage = $('stage').getBoundingClientRect(),
    screen = $('screen').getBoundingClientRect(),
    work = $('work').getBoundingClientRect();
  var k = stage.width / 1200,
    bar = $('tabs').getBoundingClientRect().bottom;
  var left = Math.max(screen.left, work.left, 0),
    right = Math.min(screen.right, work.right, innerWidth);
  var top = Math.max(bar, work.top, 0),
    bottom = Math.min(screen.bottom, work.bottom, innerHeight);
  item.x = Math.max(0, Math.min(1200 - item.w, snapGrid(((left + right) / 2 - stage.left) / k - item.w / 2)));
  item.y = Math.max(0, snapGrid(((top + bottom) / 2 - stage.top) / k - item.h / 2));
  Object.assign(item, freeSpot(item, page.items));
  page.items.push(item);
  saveLayout();
  subscribe();
  render();
  var el = $('stage').lastChild;
  el.classList.add('fresh');
  setTimeout(function () {
    return el.classList.remove('fresh');
  }, 3000);
}
function setView(v) {
  view = v;
  zoom = null;
  $('screen').scrollTop = 0;
  fit();
  refresh();
}
/* physical pins a widget drives or reads, with the kind of use */
function pinsOf(i, board) {
  var _ref6;
  var cam = board === 'esp32cam',
    esp32 = board !== 'esp8266',
    use = function use(kind, list) {
      return list.map(function (p) {
        return [esp32 ? 'GPIO' + p : p, kind];
      });
    };
  var label = function label(c) {
      return esp32 ? c.slice(1) : 'D' + c.slice(1);
    },
    one = function one(c, kind) {
      return /^[DPS]\d+$/.test(c) ? use(kind, [label(c)]) : [];
    };
  var reads = function reads(c) {
    return /^A\d+$/.test(c) ? use('input', [esp32 ? c.slice(1) : c]) : !esp32 && (c === 'TEMP' || c === 'HUM') ? use('dht', ['D4']) : !esp32 && (c === 'RPM' || c === 'SPEED') ? use('speed', ['D7']) : [];
  };
  if (i.type === 'joystick' || i.type === 'dpad') return use('motor', cam ? [13, 15, 14, 2] : esp32 ? [16, 17, 18, 19] : ['D1', 'D2', 'D5', 'D6']);
  if (i.type === 'rgb') return use('rgb', cam ? [14, 15, 13] : esp32 ? [25, 32, 33] : ['D7', 'D6', 'D8']);
  if (i.ch === 'HSET' && i.type === 'knob') return use('humid', [esp32 ? 27 : 'D0']);
  if (i.type === 'servo') return one(i.ch, 'servo');
  if (['switch', 'push', 'slider', 'fan', 'schedule', 'timer', 'knob'].indexOf(i.type) >= 0) return one(i.ch, 'out');
  if (['gauge', 'bar', 'tank', 'value', 'led', 'alarm', 'data', 'chart', 'list', 'multi'].indexOf(i.type) >= 0) return _callSpread((_ref6 = []).concat, _ref6, _toConsumableArray(chansOf(i).map(reads)));
  return [];
}
function pinConflicts() {
  var seen = {},
    found = [];
  allItems().forEach(function (i) {
    var d = getDev(i.devId || activeDevId);
    pinsOf(i, d.board).forEach(function (p) {
      var key = d.id + ' ' + p[0],
        list = seen[key] || (seen[key] = {
          pin: p[0],
          dev: d.name,
          uses: []
        });
      list.uses.push({
        kind: p[1],
        name: i.name
      });
    });
  });
  var _loop7 = function _loop7() {
    var s = seen[key];
    if (s.uses.some(function (u) {
      return u.kind !== s.uses[0].kind;
    })) found.push("".concat(s.dev, " \xB7 ").concat(s.pin, ": ").concat(s.uses.map(function (u) {
      return '«' + u.name + '»';
    }).filter(function (n, k, a) {
      return a.indexOf(n) === k;
    }).join(' و ')).concat(s.uses.some(function (u) {
      return u.kind === 'dht';
    }) ? ' (حساس DHT11)' : ''));
  };
  for (var key in seen) {
    _loop7();
  }
  /* pins of the ESP8266 that can stop it from starting */
  for (var _key2 in seen) {
    var s = seen[_key2],
      risk = {
        D3: 'منخفضاً',
        D4: 'منخفضاً',
        D8: 'عالياً'
      }[s.pin];
    if (risk && s.uses.some(function (u) {
      return u.kind !== 'dht';
    })) found.push("".concat(s.dev, " \xB7 ").concat(s.pin, ": \u064A\u062C\u0628 \u0623\u0644\u0627 \u064A\u0643\u0648\u0646 ").concat(risk, " \u0639\u0646\u062F \u0627\u0644\u0625\u0642\u0644\u0627\u0639"));
  }
  return found;
}
var dismissed = '';
function showConflicts() {
  if (!DESIGNER) return;
  var bar = $('conflicts');
  if (!bar) {
    bar = h('div', {
      id: 'conflicts',
      title: 'اضغط للإخفاء'
    });
    bar.onclick = function () {
      dismissed = bar.textContent;
      bar.hidden = true;
    };
    document.body.append(bar);
  }
  var list = pinConflicts();
  bar.textContent = list.length ? '⚠ تعارض منافذ — ' + list.slice(0, 4).join(' | ') + (list.length > 4 ? ' …' : '') : '';
  bar.hidden = !list.length || bar.textContent === dismissed;
}
function render() {
  renderTabs();
  var page = curPage(),
    items = page.items;
  if (_closeFull) _closeFull();
  cameraStops.forEach(function (f) {
    return f();
  });
  cameraStops = [];
  updaters = [];
  var st = $('stage');
  st.className = editing ? 'editing' : '';
  _callSpread(st.replaceChildren, st, _toConsumableArray(_toConsumableArray(items).sort(function (a, b) {
    return (b.type === 'panel') - (a.type === 'panel');
  }).map(function (i) {
    var e = h('div', {
      className: "w ".concat(i.type, " ").concat(paint(i.color)).concat(i.locked ? ' locked' : '')
    });
    var place = function place() {
      return Object.assign(e.style, {
        left: i.x + 'px',
        top: i.y + 'px',
        width: i.w + 'px',
        height: i.h + 'px'
      });
    };
    place();
    var dObj = getDev(i.devId || activeDevId),
      title = h('div', {
        className: 't',
        textContent: (i.icon ? i.icon + ' ' : '') + i.name
      });
    var tags = DESIGNER && devices.length > 1 && !['panel', 'label'].includes(i.type) ? [h('span', {
      className: 'devtag',
      textContent: dObj.name
    })] : [];
    var size = natural(i),
      plain = ['panel', 'label'].includes(i.type);
    if (size) {
      /* lay the content out at its natural scale, then enlarge it to fill the widget */
      var k = clamp(Math.min(i.w / size[0], i.h / size[1]), .6, 6),
        row = i.type === 'switch' && isRow(i),
        inner = h('div', {
          className: 'inner' + (row ? ' row-sw' : '')
        });
      inner.style.width = (i.w - 2) / k + 'px';
      inner.style.height = (i.h - 2) / k + 'px';
      inner.style.transform = "scale(".concat(k, ")");
      var content = null;
      if (!plain) {
        content = body(i);
        if (row) content.style.flex = '0';
      }
      _callSpread(inner.append, inner, [title].concat(_toConsumableArray(content ? [content] : [])));
      e.classList.add('scaled');
      e.append.apply(e, [inner].concat(tags));
    } else {
      // the round instruments leave the title free to grow with them
      if (['gauge', 'knob', 'servo'].includes(i.type)) title.style.fontSize = 15 * clamp(Math.min(i.w / 210, i.h / 260), 1, 3) + 'px';
      _callSpread(e.append, e, [title].concat(_toConsumableArray(tags), _toConsumableArray(plain ? [] : [body(i)])));
    }
    if (!DESIGNER && isSpeed(i)) {
      var set = h('button', {
        className: 'spdset',
        textContent: '⚙'
      });
      set.onclick = function () {
        return speedDialog(i.devId || activeDevId);
      };
      e.append(set);
    }
    if (editing) {
      var grip = h('div', {
        className: 'grip'
      });
      e.append(grip);
      drag(e, grip, i, place);
    }
    return e;
  })));
  paintGrid();
  fit();
  refresh();
  showConflicts();
}
/* designer grid: visible lines, snapping, and alignment guides */
var grid = DESIGNER ? Object.assign({
  show: true,
  size: 20
}, store.get('grid', {})) : {
  show: false,
  size: 20
};
var snapGrid = function snapGrid(v) {
  var g = grid.show ? grid.size : 10;
  return Math.round(v / g) * g;
};
function paintGrid() {
  if (!DESIGNER) return;
  var st = $('stage'),
    g = grid.size,
    line = 'rgba(120,150,220,.22) 0,rgba(120,150,220,.22) 2px,transparent 2px,transparent ' + g + 'px';
  st.style.backgroundImage = grid.show && editing ? "repeating-linear-gradient(to right,".concat(line, "),repeating-linear-gradient(to bottom,").concat(line, ")") : 'none';
  $('gridBtn').className = grid.show ? 'on' : '';
  $('gridSize').value = grid.size;
}
/* the closest line of another widget to one of our points, within 8 units */
function nearest(points, lines) {
  var best = null;
  var _iterator7 = _createForOfIteratorHelper(points),
    _step7;
  try {
    for (_iterator7.s(); !(_step7 = _iterator7.n()).done;) {
      var p = _step7.value;
      var _iterator8 = _createForOfIteratorHelper(lines),
        _step8;
      try {
        for (_iterator8.s(); !(_step8 = _iterator8.n()).done;) {
          var l = _step8.value;
          var d = l - p;
          if (Math.abs(d) <= 8 && (!best || Math.abs(d) < Math.abs(best.d))) best = {
            d: d,
            l: l
          };
        }
      } catch (err) {
        _iterator8.e(err);
      } finally {
        _iterator8.f();
      }
    }
  } catch (err) {
    _iterator7.e(err);
  } finally {
    _iterator7.f();
  }
  return best;
}
var clearGuides = function clearGuides() {
  return _toConsumableArray(document.querySelectorAll('.guide')).forEach(function (g) {
    return g.parentNode.removeChild(g);
  });
};
function guide(vertical, at) {
  var g = h('div', {
    className: 'guide ' + (vertical ? 'v' : 'u')
  });
  g.style[vertical ? 'left' : 'top'] = at - 1 + 'px';
  $('stage').appendChild(g);
}
/* widgets must not overlap. Section frames hold widgets, so they only collide with each other. */
function fits(i, r, list) {
  return list.every(function (o) {
    return o === i || o.type === 'panel' !== (i.type === 'panel') || r.x >= o.x + o.w || r.x + r.w <= o.x || r.y >= o.y + o.h || r.y + r.h <= o.y;
  });
}
var rectOf = function rectOf(i) {
  return {
    x: i.x,
    y: i.y,
    w: i.w,
    h: i.h
  };
};
/* the free place closest to where the widget is wanted */
function freeSpot(i, list) {
  if (fits(i, i, list)) return rectOf(i);
  var bottom = _callSpread(Math.max, Math, [0].concat(_toConsumableArray(list.map(function (o) {
    return o.y + o.h;
  }))));
  var best = null,
    far = Infinity;
  for (var y = 0; y <= bottom + 10; y += 10) for (var x = 0; x <= 1200 - i.w; x += 10) {
    var d = (x - i.x) * (x - i.x) + (y - i.y) * (y - i.y);
    if (d < far && fits(i, {
      x: x,
      y: y,
      w: i.w,
      h: i.h
    }, list)) {
      far = d;
      best = {
        x: x,
        y: y,
        w: i.w,
        h: i.h
      };
    }
  }
  return best || {
    x: i.x,
    y: bottom + 10,
    w: i.w,
    h: i.h
  };
}
function drag(e, grip, i, place) {
  var s = null;
  gesture(e, function (ev) {
    if (ev.preventDefault) ev.preventDefault();
    s = {
      px: ev.clientX,
      py: ev.clientY,
      x: i.x,
      y: i.y,
      w: i.w,
      h: i.h,
      size: ev.target === grip,
      moved: false,
      last: rectOf(i)
    };
  }, function (ev) {
    var k = $('stage').getBoundingClientRect().width / 1200,
      dx = (ev.clientX - s.px) / k,
      dy = (ev.clientY - s.py) / k;
    if (Math.abs(dx) + Math.abs(dy) > 6) s.moved = true;
    if (!s.moved || i.locked) return;
    var others = curPage().items.filter(function (o) {
        return o !== i;
      }),
      xs = [],
      ys = [];
    others.forEach(function (o) {
      xs.push(o.x, o.x + o.w / 2, o.x + o.w);
      ys.push(o.y, o.y + o.h / 2, o.y + o.h);
    });
    clearGuides();
    if (s.size) {
      // the grip is at the bottom left; the right edge stays put
      var right = s.x + s.w;
      var left = snapGrid(s.x + dx),
        bottom = snapGrid(s.y + s.h + dy);
      var ax = nearest([s.x + dx], xs),
        ay = nearest([s.y + s.h + dy], ys);
      if (ax) left = ax.l;
      if (ay) bottom = ay.l;
      i.x = Math.max(0, Math.min(right - 100, left));
      i.w = right - i.x;
      i.h = Math.max(50, bottom - s.y);
      if (ax && i.x === ax.l) guide(true, ax.l);
      if (ay && i.y + i.h === ay.l) guide(false, ay.l);
    } else {
      var x = s.x + dx,
        y = s.y + dy,
        _ax = nearest([x, x + i.w / 2, x + i.w], xs),
        _ay = nearest([y, y + i.h / 2, y + i.h], ys);
      var nx = _ax ? x + _ax.d : snapGrid(x),
        ny = _ay ? y + _ay.d : snapGrid(y);
      i.x = Math.max(0, Math.min(1200 - i.w, nx));
      i.y = Math.max(0, ny);
      if (_ax && i.x === nx) guide(true, _ax.l);
      if (_ay && i.y === ny) guide(false, _ay.l);
    }
    var list = curPage().items,
      want = rectOf(i),
      was = s.last;
    // a widget that already overlaps (older design) may move freely until it is clear
    if (!fits(i, want, list) && fits(i, was, list)) {
      var onlyX = s.size ? {
        x: want.x,
        y: was.y,
        w: want.w,
        h: was.h
      } : {
        x: want.x,
        y: was.y,
        w: was.w,
        h: was.h
      };
      var onlyY = s.size ? {
        x: was.x,
        y: want.y,
        w: was.w,
        h: want.h
      } : {
        x: was.x,
        y: want.y,
        w: was.w,
        h: was.h
      };
      Object.assign(i, fits(i, onlyX, list) ? onlyX : fits(i, onlyY, list) ? onlyY : was);
      clearGuides();
    }
    s.last = rectOf(i);
    place();
  }, function () {
    clearGuides();
    if (s.moved) {
      saveLayout();
      render();
    } else setTimeout(function () {
      return props(i);
    }, 50);
  });
}
function open_() {
  var d = $('dlg'),
    c = h('button', {
      textContent: 'إغلاق'
    });
  c.onclick = function () {
    return d.close();
  };
  for (var _len2 = arguments.length, nodes = new Array(_len2), _key3 = 0; _key3 < _len2; _key3++) {
    nodes[_key3] = arguments[_key3];
  }
  d.replaceChildren.apply(d, nodes.concat([c]));
  if (!d.open) d.showModal();
}
function field(label, el) {
  return h('label', {}, h('span', {
    textContent: label
  }), el);
}
/* the two sensor fields, shown while the widget's channel is RPM or SPEED */
function speedRows(i, chSel, devSel) {
  var now = speedCfg(i.devId || activeDevId),
    wheel = h('input', {
      type: 'number',
      min: 1,
      max: 1000,
      step: 'any',
      value: +i.wheel || now.wheel
    }),
    mags = h('input', {
      type: 'number',
      min: 1,
      max: 100,
      step: 1,
      value: +i.magnets || now.magnets
    });
  var box = h('div', {}, field('قطر العجلة (سم)', wheel), field('عدد المغناطيسات', mags));
  var show = function show() {
    box.hidden = !isSpeed({
      ch: chSel.value
    });
  };
  chSel.addEventListener('change', show);
  devSel.addEventListener('change', show);
  show();
  return {
    box: box,
    save: function save() {
      if (!isSpeed(i)) return;
      var w = between(wheel.value, 1, 1000, 20),
        m = Math.round(between(mags.value, 1, 100, 1));
      /* one sensor per board, so its widgets share the values */
      speedItems(i.devId).concat(i).forEach(function (x) {
        x.wheel = w;
        x.magnets = m;
      });
    }
  };
}
function props(i) {
  var t = TYPES[i.type],
    f = {};
  var input = function input(k, label) {
    var type = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 'text';
    f[k] = h('input', {
      type: type,
      value: i[k]
    });
    return field(label, f[k]);
  };
  var devSel = _callSpread(h, void 0, ['select', {}].concat(_toConsumableArray(devices.map(function (d) {
    return h('option', {
      value: d.id,
      textContent: "".concat(d.name, " (").concat(d.board.toUpperCase(), ")")
    });
  }))));
  devSel.value = i.devId || activeDevId;
  var chSel = h('select', {});
  var fillCh = function fillCh() {
    if (!t[4]) return;
    var dObj = getDev(devSel.value) || activeDev();
    var opts = chList(dObj.board, i.type) || [];
    var list = _toConsumableArray(opts);
    _callSpread(chSel.replaceChildren, chSel, _toConsumableArray(list.map(function (c) {
      return h('option', {
        value: c,
        textContent: c
      });
    })));
    chSel.value = boardChFor(dObj.board, i.type, i.ch);
  };
  fillCh();
  devSel.onchange = function () {
    fillCh();
    if (i.type === 'slider' && f.max && Object.values(BOARDS).some(function (b) {
      return +f.max.value === b.pwmMax;
    })) f.max.value = boardSpecFor(getDev(devSel.value).board).pwmMax;
  };
  var rows = [input('name', 'الاسم'), field('اللوحة', devSel), input('color', 'اللون', 'color')];
  if (t[4]) {
    f.ch = chSel;
    rows.push(field('القناة', f.ch));
  }
  var speed = t[4] ? speedRows(i, chSel, devSel) : null;
  if (speed) rows.push(speed.box);
  if (['gauge', 'knob', 'bar', 'slider', 'chart', 'servo', 'tank', 'multi'].includes(i.type)) rows.push(input('min', 'أدنى قيمة', 'number'), input('max', 'أعلى قيمة', 'number'));
  if (['gauge', 'knob', 'bar', 'value', 'alarm'].includes(i.type)) rows.push(input('unit', 'الوحدة'));
  var choose = function choose(k, label, options) {
    f[k] = _callSpread(h, void 0, ['select', {}].concat(_toConsumableArray(options.map(function (o) {
      return h('option', {
        textContent: o[0],
        value: o[1]
      });
    }))));
    f[k].value = i[k] || '';
    rows.push(field(label, f[k]));
  };
  choose('icon', 'الأيقونة', ICONS.map(function (c) {
    return [c || 'بدون', c];
  }));
  if (STYLES[i.type]) choose('style', 'الشكل', STYLES[i.type]);
  if (i.type === 'fan' || i.type === 'list') {
    f.opts = h('textarea', {
      rows: 5,
      value: i.opts || (i.type === 'fan' ? DEFAULT_LEVELS : DEFAULT_ROWS)
    });
    rows.push(h('div', {
      textContent: i.type === 'fan' ? 'المستويات، سطر لكل منها: الاسم,النسبة' : 'القراءات، سطر لكل منها: الاسم,القناة,الوحدة'
    }), f.opts);
  }
  if (i.type === 'camera') rows.push(input('url', 'عنوان البث'));
  if (i.type === 'camset') choose('cam', 'الكاميرا', [['تلقائياً', '']].concat(allItems().filter(function (c) {
    return c.type === 'camera';
  }).map(function (c) {
    return [c.name, String(c.id)];
  })));
  if (i.type === 'multi') {
    f.opts = h('textarea', {
      rows: 3,
      value: i.opts || DEFAULT_SERIES
    });
    rows.push(h('div', {
      textContent: 'حتى ثلاث قنوات، سطر لكل منها: الاسم,القناة'
    }), f.opts);
  }
  if (i.type === 'timer') rows.push(input('secs', 'المدة الافتراضية (ثانية)', 'number'));
  if (i.type === 'alarm') {
    rows.push(input('limit', 'حد الإنذار', 'number'));
    f.sound = h('input', {
      type: 'checkbox',
      checked: !!i.sound
    });
    rows.push(field('صوت (المس الإنذار لإسكاته)', f.sound));
  }
  if (i.type === 'schedule') {
    rows.push(input('on', 'وقت التشغيل', 'time'), input('off', 'وقت الإطفاء', 'time'));
    f.active = h('input', {
      type: 'checkbox',
      checked: i.active
    });
    rows.push(field('مفعّلة (تعمل والتطبيق مفتوح)', f.active));
  }
  var geo = {};
  var box = function box(k, label) {
    geo[k] = h('input', {
      type: 'number',
      step: 1,
      value: Math.round(i[k])
    });
    return field(label, geo[k]);
  };
  rows.push(h('div', {
    className: 'geo'
  }, box('w', 'العرض'), box('h', 'الارتفاع'), box('x', 'الموضع من اليسار'), box('y', 'الموضع من الأعلى')));
  var warn = h('div', {
    className: 'camwarn'
  });
  rows.push(warn);
  var lockChk = h('input', {
    type: 'checkbox',
    checked: !!i.locked
  });
  rows.push(field('قفل الموضع والحجم', lockChk));
  var ok = h('button', {
      textContent: 'حفظ'
    }),
    dup = h('button', {
      textContent: 'تكرار'
    }),
    snapBtn = h('button', {
      textContent: 'محاذاة للشبكة'
    }),
    del = h('button', {
      textContent: 'حذف العنصر'
    });
  ok.onclick = function () {
    warn.textContent = '';
    if (!lockChk.checked) {
      // typed size and position, kept inside the 1200-wide design
      var num = function num(k, min, max) {
        var v = parseFloat(geo[k].value);
        return Math.max(min, Math.min(max, isFinite(v) ? Math.round(v) : i[k]));
      };
      var r = {
        w: num('w', 100, 1200),
        h: num('h', 50, 3000)
      };
      r.x = num('x', 0, 1200 - r.w);
      r.y = num('y', 0, 10000);
      var changed = ['x', 'y', 'w', 'h'].some(function (k) {
        return r[k] !== Math.round(i[k]);
      });
      if (changed && !fits(i, r, curPage().items)) {
        warn.textContent = 'هذه الأبعاد تتداخل مع عنصر آخر. غيّر الموضع أو الحجم';
        return;
      }
      if (changed) Object.assign(i, r);
    }
    for (var k in f) i[k] = f[k].type === 'checkbox' ? f[k].checked : f[k].type === 'number' ? +f[k].value : f[k].value;
    i.devId = devSel.value;
    i.locked = lockChk.checked;
    if (speed) speed.save();
    saveLayout();
    $('dlg').close();
    subscribe();
    render();
  };
  dup.onclick = function () {
    var p = curPage(),
      copy = Object.assign({}, i, {
        id: Date.now() + nextId++,
        x: Math.min(1200 - i.w, i.x + 20),
        y: i.y + 20,
        locked: false
      });
    Object.assign(copy, freeSpot(copy, p.items));
    p.items.push(copy);
    saveLayout();
    $('dlg').close();
    render();
  };
  snapBtn.onclick = function () {
    var s = function s(v) {
        return Math.round(v / 20) * 20;
      },
      r = {
        x: s(i.x),
        y: s(i.y),
        w: Math.max(100, s(i.w)),
        h: Math.max(50, s(i.h))
      };
    if (!fits(i, r, curPage().items)) {
      warn.textContent = 'المحاذاة هنا تسبب تداخلاً';
      return;
    }
    Object.assign(i, r);
    saveLayout();
    $('dlg').close();
    render();
  };
  del.onclick = function () {
    var p = curPage();
    p.items = p.items.filter(function (x) {
      return x !== i;
    });
    saveLayout();
    $('dlg').close();
    render();
  };
  _callSpread(open_, void 0, [h('h3', {
    textContent: t[0]
  })].concat(_toConsumableArray(rows), [h('div', {
    className: 'w-actions'
  }, ok, dup, snapBtn, del)]));
}
if (DESIGNER) $('add').onclick = function () {
  return open_(h('h3', {
    textContent: 'اختر عنصراً'
  }), _callSpread(h, void 0, ['div', {
    className: 'pal'
  }].concat(_toConsumableArray(Object.keys(TYPES).map(function (k) {
    var b = h('button', {
      textContent: TYPES[k][0]
    });
    b.onclick = function () {
      $('dlg').close();
      addItem(k);
    };
    return b;
  })))));
};
function codeBox() {
  var box = h('textarea', {
      rows: 5,
      dir: 'ltr',
      placeholder: 'SH1:...'
    }),
    note = h('div'),
    ok = h('button', {
      textContent: 'تطبيق الرمز'
    });
  ok.onclick = function () {
    var obj = fromCode(box.value);
    if (!obj) {
      note.textContent = 'الرمز غير صحيح أو ناقص';
      return;
    }
    $('dlg').close();
    apply(obj);
  };
  return [box, ok, note];
}
/* ---------- app settings ---------- */
function appMenu() {
  var d = h('input', {
      type: 'checkbox',
      checked: demo
    }),
    ok = h('button', {
      textContent: 'حفظ واتصال'
    });
  var ips = devices.map(function (x) {
    return h('input', {
      value: x.ip,
      dir: 'ltr'
    });
  });
  ok.onclick = function () {
    devices.forEach(function (x, k) {
      return x.ip = ips[k].value.trim() || x.ip;
    });
    devices = cleanDevices(devices);
    saveDevices();
    saveLayout();
    store.set('demo', d.checked);
    location.reload();
  };
  _callSpread(open_, void 0, [h('h3', {
    textContent: 'الإعدادات'
  })].concat(_toConsumableArray(devices.map(function (x, k) {
    return field('عنوان ' + x.name, ips[k]);
  })), [field('وضع تجريبي (قيم وهمية)', d), ok, h('h3', {
    textContent: 'تصميم برمز نصي'
  })], _toConsumableArray(codeBox())));
}
/* ---------- designer actions ---------- */
function sendToBoard() {
  var main = devices[0],
    ip = h('input', {
      value: main.ip,
      dir: 'ltr'
    }),
    note = h('div'),
    ok = h('button', {
      textContent: 'إرسال'
    });
  ok.onclick = function () {
    var host = ip.value.trim() || main.ip;
    main.ip = host;
    devices = cleanDevices(devices);
    saveDevices();
    saveLayout();
    renderDevs();
    var msg = 'LAYOUT=' + JSON.stringify(packed());
    if (new Blob([msg]).size > 14000) {
      note.textContent = 'التصميم كبير جداً. احذف بعض العناصر أو الصفحات';
      return;
    }
    note.textContent = 'جارٍ الإرسال…';
    ok.disabled = true;
    var sock, timer;
    var done = function done(text) {
      clearTimeout(timer);
      ok.disabled = false;
      note.textContent = text;
      if (sock) {
        sock.onerror = sock.onmessage = null;
        sock.close();
      }
    };
    try {
      sock = new WebSocket(wsAddress(host, main.board));
    } catch (e) {
      done('عنوان غير صحيح');
      return;
    }
    timer = setTimeout(function () {
      return done('لم ترد اللوحة. تأكد من أن الحاسوب واللوحة متصلان بنقطة اتصال الهاتف، ومن رفع الكود الجديد');
    }, 6000);
    sock.onopen = function () {
      return sock.send(msg);
    };
    sock.onerror = function () {
      return done('تعذر الاتصال باللوحة');
    };
    sock.onmessage = function (e) {
      if (e.data === 'SAVED') done('✔ حُفظ التصميم في اللوحة');else if (e.data === 'SAVEFAIL') done('لم تستطع اللوحة حفظ التصميم');
    };
  };
  open_(h('h3', {
    textContent: 'إرسال إلى اللوحة الرئيسية (' + main.name + ')'
  }), field('عنوان IP', ip), ok, note);
}
function showCode() {
  var box = h('textarea', {
      rows: 6,
      dir: 'ltr',
      readOnly: true,
      value: toCode()
    }),
    note = h('div'),
    copy = h('button', {
      textContent: 'نسخ الرمز'
    });
  copy.onclick = function () {
    box.select();
    note.textContent = document.execCommand('copy') ? 'تم النسخ' : 'انسخ النص المحدد يدوياً';
  };
  open_(h('h3', {
    textContent: 'رمز التصميم (الصقه في التطبيق)'
  }), box, copy, note);
}
function designerMenu() {
  var confirmed = function confirmed(label, list) {
    var b = h('button', {
      textContent: label
    });
    b.onclick = function () {
      if (!b.dataset.sure) {
        b.dataset.sure = 1;
        b.textContent = 'اضغط ثانية للتأكيد';
        return;
      }
      $('dlg').close();
      apply(list());
    };
    return b;
  };
  var usedKB = 0;
  try {
    usedKB = Math.round(JSON.stringify(localStorage).length / 1024);
  } catch (e) {}
  var memNote = h('div', {
    className: 'dev-meta',
    textContent: "\u0645\u0633\u0627\u062D\u0629 \u0627\u0644\u062A\u062E\u0632\u064A\u0646 \u0627\u0644\u0645\u062D\u0644\u064A\u0629: ".concat(usedKB, " KB")
  });
  _callSpread(open_, void 0, [h('h3', {
    textContent: 'خيارات'
  }), confirmed('استرجاع التصميم الأصلي', function () {
    return {
      pages: preset()
    };
  }), confirmed('لوحة فارغة', function () {
    return {
      pages: [mkPage('الرئيسية')]
    };
  }), memNote, h('h3', {
    textContent: 'فتح تصميم من رمز'
  })].concat(_toConsumableArray(codeBox())));
}
$('menu').onclick = DESIGNER ? designerMenu : appMenu;
function openDevicesDlg() {
  var listBox = h('div');
  var _redraw = function redraw() {
    _callSpread(listBox.replaceChildren, listBox, _toConsumableArray(devices.map(function (d, idx) {
      var nameIn = h('input', {
        value: d.name,
        style: 'width:110px'
      });
      var ipIn = h('input', {
        value: d.ip,
        dir: 'ltr',
        style: 'width:130px'
      });
      var bSel = h('select', {}, h('option', {
        value: 'esp32',
        textContent: 'ESP32'
      }), h('option', {
        value: 'esp8266',
        textContent: 'ESP8266'
      }), h('option', {
        value: 'esp32cam',
        textContent: 'ESP32-CAM'
      }));
      bSel.value = d.board;
      // the camera sketch uses a fixed address
      bSel.onchange = function () {
        if (bSel.value === 'esp32cam') ipIn.value = '192.168.43.50';
      };
      var saveBtn = h('button', {
        textContent: 'حفظ'
      });
      saveBtn.onclick = function () {
        var prevBoard = d.board;
        var prevMax = boardSpecFor(prevBoard).pwmMax;
        d.name = nameIn.value.trim() || 'لوحة ' + (idx + 1);
        d.ip = ipIn.value.trim() || '192.168.43.10';
        d.board = bSel.value;
        var nextMax = boardSpecFor(d.board).pwmMax;
        if (prevMax !== nextMax) {
          allItems().forEach(function (it) {
            if (it.type === 'slider' && (it.devId || activeDevId) === d.id && it.max === prevMax) it.max = nextMax;
          });
          saveLayout();
        }
        if (prevBoard !== d.board) {
          // move the widgets to channels the new board has
          allItems().forEach(function (it) {
            if ((it.devId || activeDevId) === d.id && TYPES[it.type][4]) it.ch = boardChFor(d.board, it.type, it.ch);
          });
          saveLayout();
        }
        devices = cleanDevices(devices);
        saveDevices();
        _redraw();
        renderDevs();
        render();
        if (!DESIGNER) connectDev(d);
      };
      var delBtn = h('button', {
        textContent: '✕',
        disabled: devices.length <= 1
      });
      delBtn.onclick = function () {
        if (devices.length <= 1) return;
        var removed = devices.splice(idx, 1)[0];
        clearTimeout(retries[removed.id]);
        if (sockets[removed.id]) {
          sockets[removed.id].onclose = null;
          sockets[removed.id].close();
          delete sockets[removed.id];
        }
        for (var _i9 = 0, _Object$keys4 = Object.keys(outputs); _i9 < _Object$keys4.length; _i9++) {
          var k = _Object$keys4[_i9];
          if (k.startsWith(removed.id + '::')) delete outputs[k];
        }
        for (var _i0 = 0, _Object$keys5 = Object.keys(hist); _i0 < _Object$keys5.length; _i0++) {
          var _k4 = _Object$keys5[_i0];
          if (_k4.startsWith(removed.id + '::')) delete hist[_k4];
        }
        for (var _i1 = 0, _Object$keys6 = Object.keys(values); _i1 < _Object$keys6.length; _i1++) {
          var _k5 = _Object$keys6[_i1];
          if (_k5.startsWith(removed.id + '::')) delete values[_k5];
        }
        store.set('outputs', outputs);
        if (!demo) store.set('history', hist);
        if (activeDevId === removed.id) activeDevId = devices[0].id;
        allItems().forEach(function (it) {
          if (it.devId === removed.id) {
            var t = devices[0];
            it.devId = t.id;
            it.ch = boardChFor(t.board, it.type, it.ch);
          }
        });
        saveLayout();
        saveDevices();
        _redraw();
        renderDevs();
        render();
      };
      var reBtn = h('button', {
        textContent: '↻',
        title: 'إعادة اتصال'
      });
      reBtn.onclick = function () {
        if (!DESIGNER) connectDev(d);
      };
      var ls = devLastSeen[d.id] ? new Date(devLastSeen[d.id]).toLocaleTimeString('en-GB').slice(0, 8) : '—';
      var stLbl = h('span', {
        className: 'dev-pill ' + (demo || devStatus[d.id] === 'متصل' ? 'ok' : 'bad'),
        textContent: demo ? 'تجريبي' : devStatus[d.id] || 'غير متصل'
      });
      var metaLbl = h('span', {
        className: 'dev-meta',
        textContent: 'آخر تحديث: ' + ls
      });
      return h('div', {
        className: 'dev-row'
      }, nameIn, ipIn, bSel, stLbl, metaLbl, saveBtn, reBtn, delBtn);
    })));
  };
  _redraw();
  var addBtn = h('button', {
    textContent: '＋ إضافة لوحة'
  });
  addBtn.onclick = function () {
    if (devices.length >= 8) return;
    var n = devices.length + 1;
    // every board has a fixed address: .10, .11, ...
    var nd = {
      id: 'dev_' + Date.now().toString(36),
      name: 'لوحة ' + n,
      ip: '192.168.43.' + (n + 9),
      board: 'esp8266'
    };
    devices.push(nd);
    activeDevId = nd.id;
    saveLayout();
    saveDevices();
    _redraw();
    renderDevs();
    render();
  };
  var moveSel = _callSpread(h, void 0, ['select', {}].concat(_toConsumableArray(devices.map(function (d) {
    return h('option', {
      value: d.id,
      textContent: "".concat(d.name, " (").concat(d.board.toUpperCase(), ")")
    });
  }))));
  moveSel.value = activeDevId;
  var moveBtn = h('button', {
    textContent: 'نقل عناصر الصفحة الحالية'
  });
  moveBtn.onclick = function () {
    var target = getDev(moveSel.value) || activeDev();
    var p = curPage();
    p.items.forEach(function (it) {
      it.devId = target.id;
      if (it.type === 'slider') it.max = boardSpecFor(target.board).pwmMax;
      if (TYPES[it.type] && TYPES[it.type][4]) it.ch = boardChFor(target.board, it.type, it.ch);
    });
    saveLayout();
    $('dlg').close();
    render();
  };
  open_(h('h3', {
    textContent: 'إدارة اللوحات'
  }), h('div', {
    textContent: 'كل اللوحات تتصل بنقطة اتصال الهاتف. اللوحة الأولى هي التي تحفظ التصميم.'
  }), listBox, addBtn, h('h3', {
    textContent: 'نقل عناصر الصفحة'
  }), h('div', {
    className: 'dev-row'
  }, moveSel, moveBtn));
}
if (DESIGNER) $('devsBtn').onclick = openDevicesDlg;
if (DESIGNER) {
  $('send').onclick = sendToBoard;
  $('gridBtn').onclick = function () {
    grid.show = !grid.show;
    store.set('grid', grid);
    paintGrid();
  };
  $('gridSize').onchange = function () {
    grid.size = +$('gridSize').value;
    grid.show = true;
    store.set('grid', grid);
    paintGrid();
  };
  $('code').onclick = showCode;
  $('simMode').onclick = function () {
    editing = !editing;
    $('simMode').textContent = editing ? 'تحرير' : 'تشغيل تجريبي';
    renderDevs();
    render();
  };
  $('land').onclick = function () {
    return setView('l');
  };
  $('port').onclick = function () {
    return setView('p');
  };
  $('zin').onclick = function () {
    return setZoom(zoomNow() * 1.2);
  };
  $('zout').onclick = function () {
    return setZoom(zoomNow() / 1.2);
  };
  $('zfit').onclick = function () {
    return setZoom(null);
  };
  $('work').addEventListener('wheel', function (e) {
    if (!e.ctrlKey) return;
    e.preventDefault();
    setZoom(zoomNow() * (e.deltaY < 0 ? 1.1 : 1 / 1.1));
  }, {
    passive: false
  });
}
/* ---------- clock, schedule, demo ---------- */
var lastSched = {};
function tick() {
  var now = new Date().toLocaleTimeString('en-GB').slice(0, 5);
  $('clock').textContent = now;
  allItems().filter(function (i) {
    return !DESIGNER && i.type === 'schedule' && i.active && i.on !== i.off;
  }).forEach(function (i) {
    var did = i.devId || activeDevId;
    var want = (i.on < i.off ? now >= i.on && now < i.off : now >= i.on || now < i.off) ? 1 : 0;
    var key = did + ':' + i.ch + i.on + i.off;
    if (lastSched[i.id] !== key + want) {
      lastSched[i.id] = key + want;
      output(i.ch, want, did);
    }
  });
  if (demo) demoTimers();
  soundAlarms();
  if (demo) {
    var t = Date.now() / 8000;
    devices.forEach(function (d, idx) {
      receive('TEMP', Math.round((23 + 4 * Math.sin(t + idx)) * 10) / 10, d.id);
      receive('HUM', Math.round(45 + 12 * Math.cos(t / 2 + idx)), d.id);
    });
    allItems().filter(function (i) {
      return /^(A\d+|RPM|SPEED)$/.test(i.ch);
    }).forEach(function (i) {
      return receive(i.ch, Math.round(50 + 40 * Math.sin(t)), i.devId || activeDevId);
    });
    allItems().forEach(function (i) {
      if (i.type === 'msg' && !messages[keyOf(i.devId, i.ch)]) receiveText(i.ch, 'مثال: رسالة من اللوحة', i.devId || activeDevId);
    });
  }
}
addEventListener('resize', function () {
  fit();
  refresh();
});
if (demo) {
  var now = Date.now();
  hist.TEMP = _toConsumableArray(Array(120)).map(function (_, k) {
    return [now - (120 - k) * 30000, Math.round((23 + 4 * Math.sin(k / 14)) * 10) / 10];
  });
}
render();
if (!DESIGNER) connect();else status('معاينة', true);
tick();
setInterval(tick, 1000);
})();
