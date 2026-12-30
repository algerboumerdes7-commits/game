(function(){
'use strict';

function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
function _slicedToArray(e, i) { return _iterableToArrayLimit(e, i) || _unsupportedIterableToArray(e, i) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (Array.isArray(r) && (null == t || t === ("undefined" != typeof Symbol && [][Symbol.iterator]) || t === []["@@iterator"])) return r; if (null != t) { var e, n, i, a, o = [], u = !0, f = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; u = !1; } else for (; !(u = (e = i.call(t)).done) && (o.push(e.value), o.length !== l); u = !0); } catch (r) { f = !0, n = r; } finally { try { if (!u && null != (a = t.return) && (a = a.call(t), Object(a) !== a)) return; } finally { if (f) throw n; } } return o; } }
function _callSpread(a, e, l) { return a.apply(e, l); }
function _createForOfIteratorHelper(e, t) { var _n4 = "undefined" != typeof Symbol && e[Symbol.iterator] || e["@@iterator"]; if (!_n4) { if (Array.isArray(e) || (_n4 = _unsupportedIterableToArray(e)) || t && e && "number" == typeof e.length) { _n4 && (e = _n4); var o = 0, F = function F() {}; return { s: F, n: function n() { return o >= e.length ? { done: !0 } : { done: !1, value: e[o++] }; }, e: function e(r) { throw r; }, f: F }; } throw new TypeError("Invalid attempt to iterate non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); } var a, i, u = !0; return { s: function s() { _n4 = _n4.call(e); }, n: function n() { u = !0; var r = _n4.next(); return r.done ? { done: !0 } : { value: r.value, done: u = !1 }; }, e: function e(r) { a = !0, i = r; }, f: function f() { try { if (!u) { var r = _n4.return; if (null != r && (r = r.call(_n4), Object(r) !== r)) throw TypeError("iterator result is not an object"); } } finally { if (a) throw i; } } }; }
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
var OUT = [5, 13, 14, 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33].map(function (n) {
  return 'D' + n;
});
var PWM = OUT.map(function (c) {
  return 'P' + c.slice(1);
});
var IN = ['TEMP', 'HUM'].concat(_toConsumableArray([32, 33, 34, 35, 36, 39].map(function (n) {
  return 'A' + n;
})));
// type: [palette name, width, height, default channel, channel list, colour]
var TYPES = {
  panel: ['إطار قسم', 390, 320, '', null, '#fbbf24'],
  switch: ['مفتاح', 360, 75, 'D23', OUT, '#22d3ee'],
  push: ['زر ضغط', 180, 100, 'D22', OUT, '#22d3ee'],
  slider: ['منزلق PWM', 300, 100, 'P21', PWM, '#22d3ee'],
  fan: ['مستويات المروحة', 180, 260, 'P5', PWM, '#a855f7'],
  gauge: ['عداد دائري', 210, 260, 'TEMP', IN, '#fbbf24'],
  knob: ['ضبط الرطوبة', 210, 260, 'HSET', ['HSET'], '#a855f7'],
  bar: ['مقياس عمودي', 170, 260, 'HUM', IN, '#fb923c'],
  value: ['بطاقة قيمة', 285, 110, 'TEMP', IN, '#3b82f6'],
  led: ['لمبة مؤشر', 150, 110, 'A34', IN, '#4ade80'],
  alarm: ['إنذار', 285, 110, 'TEMP', IN, '#ff4d5e'],
  data: ['سجل البيانات', 285, 110, 'TEMP', IN, '#fb923c'],
  chart: ['رسم بياني', 690, 310, 'TEMP', IN, '#3b82f6'],
  list: ['مراقبة الحديقة', 480, 160, '', null, '#4ade80'],
  schedule: ['جدولة', 240, 140, 'D26', OUT, '#a855f7'],
  label: ['عنوان', 300, 50, '', null, '#e8eefc'],
  camera: ['كاميرا (بث مباشر)', 400, 320, '', null, '#ff4d5e']
};
var nextId = 1;
var mk = function mk(type, x, y) {
  var extra = arguments.length > 3 && arguments[3] !== undefined ? arguments[3] : {};
  var t = TYPES[type];
  return _objectSpread(_objectSpread({
    id: Date.now() + nextId++,
    type: type,
    x: x,
    y: y,
    w: t[1],
    h: t[2],
    ch: t[3],
    color: t[5],
    name: t[0],
    min: 0,
    max: type === 'slider' ? 255 : 100,
    unit: '',
    limit: 25,
    on: '18:00',
    off: '23:00',
    active: false
  }, type === 'camera' ? {
    url: 'http://192.168.4.50:81/stream'
  } : {}), extra);
};
function preset() {
  return [mk('panel', 810, 10, {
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
  })];
}

/* a layout comes from the network or a pasted code, so check every field */
function clean(list) {
  if (!Array.isArray(list) || list.length > 100) return null;
  var out = [];
  var _iterator = _createForOfIteratorHelper(list),
    _step;
  try {
    for (_iterator.s(); !(_step = _iterator.n()).done;) {
      var x = _step.value;
      if (!x || !Object.prototype.hasOwnProperty.call(TYPES, x.type)) return null;
      var i = mk(x.type, 0, 0);
      for (var _i = 0, _arr = ['id', 'x', 'y', 'w', 'h', 'min', 'max', 'limit']; _i < _arr.length; _i++) {
        var k = _arr[_i];
        if (typeof x[k] === 'number' && isFinite(x[k])) i[k] = x[k];
      }
      for (var _i2 = 0, _arr2 = ['ch', 'name', 'unit', 'on', 'off', 'url']; _i2 < _arr2.length; _i2++) {
        var _k = _arr2[_i2];
        if (typeof x[_k] === 'string') i[_k] = x[_k].slice(0, _k === 'url' ? 200 : 60);
      }
      if (/^#[0-9a-fA-F]{6}$/.test(x.color)) i.color = x.color;
      i.active = x.active === true;
      out.push(i);
    }
  } catch (err) {
    _iterator.e(err);
  } finally {
    _iterator.f();
  }
  return out;
}
/* one layout for both orientations: it is 1200 units wide and scaled to the screen.
   {items:[...]} from an earlier version is accepted too. */
var parse = function parse(data) {
  return clean(Array.isArray(data) ? data : data && data.items);
};
var toCode = function toCode() {
  return 'SH1:' + btoa(unescape(encodeURIComponent(JSON.stringify(items))));
};
function fromCode(code) {
  try {
    var t = code.replace(/\s+/g, '');
    if (t.slice(0, 4) !== 'SH1:') return null;
    return parse(JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))));
  } catch (e) {
    return null;
  }
}
function apply(list) {
  items = list;
  saveLayout();
  render();
  subscribe();
}

// an earlier designer kept a separate portrait design; prefer the landscape one
var saved = store.get('layout', null);
if (saved && saved.o === 'p') saved = store.get('layout_l', saved);
var items = parse(saved) || preset(),
  editing = DESIGNER,
  demo = DESIGNER || store.get('demo', true),
  ws = null,
  retry;
var view = 'l'; // designer preview frame only
var values = {},
  outputs = store.get('outputs', {});
var hist = demo ? {} : store.get('history', {}),
  lastSave = 0,
  updaters = [];
var saveLayout = function saveLayout() {
  return store.set('layout', items);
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
/* ---------- connection ---------- */
function status(text, ok) {
  $('state').textContent = text;
  $('state').style.color = ok ? '#4ade80' : '#ff4d5e';
}
function send(msg) {
  if (ws && ws.readyState === 1) ws.send(msg);
}
function subscribe() {
  items.forEach(function (i) {
    if (/^A\d+$/.test(i.ch)) send('R ' + i.ch);
  });
}
function connect() {
  clearTimeout(retry);
  if (ws) {
    ws.onclose = null;
    ws.close();
    ws = null;
  }
  if (demo) {
    status('وضع تجريبي', true);
    return;
  }
  status('جارٍ الاتصال…');
  try {
    ws = new WebSocket('ws://' + store.get('ip', '192.168.4.1') + ':81/');
  } catch (e) {
    status('عنوان غير صحيح');
    return;
  }
  ws.onopen = function () {
    status('متصل', true);
    send('GET_LAYOUT');
    subscribe();
    for (var k in outputs) send(k + '=' + outputs[k]);
  };
  ws.onmessage = function (e) {
    var text = String(e.data);
    if (text.slice(0, 7) === 'LAYOUT=') {
      var list = null;
      try {
        list = parse(JSON.parse(text.slice(7)));
      } catch (err) {}
      if (list) apply(list);
      return;
    }
    var m = text.match(/^(\w+)=(-?[\d.]+)$/);
    if (m) receive(m[1], +m[2]);
  };
  ws.onclose = function () {
    status('غير متصل');
    for (var k in values) if (!(k in outputs)) delete values[k];
    refresh();
    retry = setTimeout(connect, 3000);
  };
}
function output(ch, v) {
  if (DESIGNER) return;
  outputs[ch] = v;
  store.set('outputs', outputs);
  send(ch + '=' + v);
  refresh();
}
function receive(ch, v) {
  values[ch] = v;
  var a = hist[ch] || (hist[ch] = []),
    now = Date.now();
  if (!a.length || now - a[a.length - 1][0] >= (demo ? 1000 : 30000)) {
    a.push([now, v]);
    if (a.length > 2880) a.shift();
  }
  if (!demo && now - lastSave > 30000) {
    lastSave = now;
    store.set('history', history);
  }
  refresh();
}
var val = function val(ch) {
  return ch in values ? values[ch] : ch in outputs ? outputs[ch] : null;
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
      return n !== 'rotate';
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
  var s = camSettings(i),
    note = h('div', {
      className: 'camwarn'
    });
  var change = function change(name, value) {
    s[name] = value;
    store.set('cam_' + i.id, s);
    if (name === 'rotate') refreshView();else camSend(i, name, value, function (ok) {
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
    store.set('cam_' + i.id, CAM_DEFAULTS);
    refreshView();
    camApply(i, function () {});
    $('dlg').close();
    camDialog(i, refreshView);
  };
  open_(h('h3', {
    textContent: 'إعدادات ' + i.name
  }), pick('الدقة', 'framesize', [['QVGA 320×240', 'qvga'], ['VGA 640×480', 'vga'], ['SVGA 800×600', 'svga'], ['XGA 1024×768', 'xga']]), pick('جودة الصورة', 'quality', [['منخفضة (أسرع)', 'low'], ['متوسطة', 'med'], ['عالية', 'high']]), slide('الإضاءة (الفلاش)', 'led', 0, 255), pick('تدوير الصورة', 'rotate', [['0°', 0], ['90°', 90], ['180°', 180], ['270°', 270]]), check('عكس أفقي', 'hmirror'), check('عكس رأسي', 'vflip'), slide('السطوع', 'brightness', -2, 2), slide('التباين', 'contrast', -2, 2), slide('تشبع الألوان', 'saturation', -2, 2), note, reset);
}
/* MJPEG stream from an ESP32-CAM. The designer only shows a placeholder. */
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
    bar = h('div', {
      className: 'cambar'
    }, btn, set, shot);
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
    btn.textContent = playing[i.id] ? '■ إيقاف' : '▶ تشغيل البث';
    if (!playing[i.id]) note.textContent = DESIGNER ? 'يظهر البث داخل التطبيق' : 'البث متوقف';
  };
  btn.onclick = function () {
    if (DESIGNER) return;
    playing[i.id] = !playing[i.id];
    if (playing[i.id]) _start();else stop();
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
  cameraStops.push(stop);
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
  var draw = function draw(v) {
    var f = v === null ? 0 : Math.max(0, Math.min(1, (v - i.min) / (i.max - i.min || 1)));
    bar.style.strokeDasharray = "".concat(f * 377, " 800");
    bar.style.opacity = f ? 1 : 0;
    txt[0].textContent = fmt(v);
  };
  if (setter) {
    var v = null;
    var at = function at(e) {
      var r = s.getBoundingClientRect();
      var a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI;
      a = (a - 135 + 360) % 360;
      if (a > 270) a = a > 315 ? 0 : 270;
      v = Math.round(+i.min + a / 270 * (i.max - i.min));
      draw(v);
    };
    s.style.touchAction = 'none';
    gesture(s, function (e) {
      if (editing) return false;
      at(e);
    }, at, function () {
      if (v !== null) {
        output(i.ch, v);
        v = null;
      }
    });
  }
  updaters.push(function () {
    return draw(val(i.ch));
  });
  return box;
}
function drawChart(cv, i, range) {
  var W = cv.width = cv.clientWidth,
    H = cv.height = cv.clientHeight,
    g = cv.getContext('2d');
  if (!W || !H) return;
  var now = Date.now(),
    data = (hist[i.ch] || []).filter(function (p) {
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
  for (var _k2 = 0; _k2 <= 4; _k2++) {
    var t = now - range + range * _k2 / 4;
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
  var rows = (hist[i.ch] || []).slice(-100).reverse();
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
function body(i) {
  var b = h('div', {
      className: 'body'
    }),
    on = function on() {
      return val(i.ch) > 0;
    };
  switch (i.type) {
    case 'camera':
      camera(i, b);
      break;
    case 'switch':
      {
        var t = h('button', {
          className: 'tg'
        }, h('i'), h('span'));
        t.onclick = function () {
          return output(i.ch, on() ? 0 : 1);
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
        });
        _t.style.height = Math.max(36, i.h - 55) + 'px';
        gesture(_t, function () {
          output(i.ch, 1);
        }, function () {}, function () {
          if (outputs[i.ch]) output(i.ch, 0);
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
          return output(i.ch, +r.value);
        };
        updaters.push(function () {
          if (document.activeElement !== r) r.value = val(i.ch) === null ? i.min : val(i.ch);
          n.textContent = r.value;
        });
        b.append(r, n);
        break;
      }
    case 'fan':
      [['إيقاف', 0], ['منخفض', 33], ['متوسط', 66], ['عالٍ', 100]].forEach(function (_ref) {
        var _ref2 = _slicedToArray(_ref, 2),
          n = _ref2[0],
          p = _ref2[1];
        var v = Math.round(p * 2.55),
          t = h('button', {
            className: 'lv'
          }, h('span', {
            textContent: n
          }), h('span', {
            textContent: p
          }));
        t.onclick = function () {
          return output(i.ch, v);
        };
        updaters.push(function () {
          return t.classList.toggle('on', val(i.ch) === v);
        });
        b.append(t);
      });
      break;
    case 'gauge':
      return arc(i, false);
    case 'knob':
      return arc(i, true);
    case 'bar':
      {
        var _n = h('div', {
            className: 'big'
          }),
          _t2 = h('div'),
          f = h('div');
        var th = Math.max(20, i.h - 100);
        _t2.style.cssText = "position:relative;width:16px;height:".concat(th, "px;border-radius:9px;background:rgba(255,255,255,.12)");
        f.style.cssText = "position:absolute;bottom:0;left:0;width:100%;border-radius:9px;background:".concat(i.color, ";box-shadow:0 0 12px ").concat(i.color);
        _t2.append(f);
        updaters.push(function () {
          var v = val(i.ch);
          f.style.height = Math.max(0, Math.min(1, (v - i.min) / (i.max - i.min || 1))) * th + 'px';
          _n.textContent = fmt(v) + i.unit;
        });
        b.append(_t2, _n);
        break;
      }
    case 'value':
      {
        var _n2 = h('div', {
          className: 'big'
        });
        updaters.push(function () {
          return _n2.textContent = fmt(val(i.ch)) + ' ' + i.unit;
        });
        b.append(_n2);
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
        var _n3 = h('div', {
          className: 'big',
          textContent: "> ".concat(i.limit, " ").concat(i.unit)
        });
        updaters.push(function () {
          var r = val(i.ch) !== null && val(i.ch) > i.limit;
          if (b.parentElement) b.parentElement.classList.toggle('ringing', r);
          if (r && !b.dataset.r) if (navigator.vibrate) navigator.vibrate(400);
          b.dataset.r = r ? '1' : '';
        });
        b.append(_n3);
        break;
      }
    case 'data':
      {
        var _t3 = h('button', {
          textContent: 'عرض السجل ‹'
        });
        _t3.onclick = function () {
          return showData(i);
        };
        b.append(_t3);
        break;
      }
    case 'chart':
      {
        var range = 36e5;
        var cv = h('canvas'),
          bar = h('div', {
            className: 'rg'
          });
        [['5m', 3e5], ['15m', 9e5], ['1h', 36e5], ['6h', 216e5], ['24h', 864e5]].forEach(function (_ref3) {
          var _ref4 = _slicedToArray(_ref3, 2),
            n = _ref4[0],
            r = _ref4[1];
          var t = h('button', {
            textContent: n,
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
        cv.style.height = Math.max(60, i.h - 90) + 'px';
        updaters.push(function () {
          return drawChart(cv, i, range);
        });
        b.append(cv, bar);
        break;
      }
    case 'list':
      var _loop = function _loop() {
        var _arr3$_i = _slicedToArray(_arr3[_i3], 3),
          n = _arr3$_i[0],
          c = _arr3$_i[1],
          u = _arr3$_i[2];
        var v = h('b');
        updaters.push(function () {
          return v.textContent = fmt(val(c)) + ' ' + u;
        });
        b.append(h('div', {
          className: 'row'
        }, h('span', {
          textContent: n
        }), v));
      };
      for (var _i3 = 0, _arr3 = [['الرطوبة', 'HUM', '%'], ['الحرارة', 'TEMP', '°C']]; _i3 < _arr3.length; _i3++) {
        _loop();
      }
      break;
    case 'schedule':
      {
        var _t4 = h('button');
        var show = function show() {
          return _t4.textContent = i.active ? "".concat(i.on, " \u2190 ").concat(i.off) : 'غير مفعّلة';
        };
        _t4.onclick = function () {
          if (DESIGNER) props(i);
        };
        show();
        b.append(_t4);
        break;
      }
  }
  return b;
}

/* ---------- layout and editor ---------- */
var zoom = null; // designer zoom; null means "fit the window"
// header height in screen units, and how much the 1200-wide design shrinks in the preview
var BAR = 90,
  previewScale = function previewScale() {
    return view === 'p' ? 675 / 1200 : 1;
  };
function fit() {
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
  var item = mk(type, 0, 0),
    stage = $('stage').getBoundingClientRect(),
    screen = $('screen').getBoundingClientRect(),
    work = $('work').getBoundingClientRect();
  var k = stage.width / 1200,
    bar = $('bar').getBoundingClientRect().bottom;
  var left = Math.max(screen.left, work.left, 0),
    right = Math.min(screen.right, work.right, innerWidth);
  var top = Math.max(bar, work.top, 0),
    bottom = Math.min(screen.bottom, work.bottom, innerHeight);
  var snap = function snap(v) {
    return Math.round(v / 10) * 10;
  };
  item.x = Math.max(0, Math.min(1200 - item.w, snap(((left + right) / 2 - stage.left) / k - item.w / 2)));
  item.y = Math.max(0, snap(((top + bottom) / 2 - stage.top) / k - item.h / 2));
  items.push(item);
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
function render() {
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
      className: "w ".concat(i.type, " ").concat(paint(i.color))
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
    var title = h('div', {
      className: 't',
      textContent: i.name
    });
    if (i.type === 'switch' && i.h < 110) {
      var b = body(i);
      b.style.flex = '0';
      e.classList.add('switch');
      e.style.alignItems = 'center';
      e.append(title, b);
    } else _callSpread(e.append, e, [title].concat(_toConsumableArray(['panel', 'label'].includes(i.type) ? [] : [body(i)])));
    if (editing) {
      var grip = h('div', {
        className: 'grip'
      });
      e.append(grip);
      drag(e, grip, i, place);
    }
    return e;
  })));
  fit();
  refresh();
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
      moved: false
    };
  }, function (ev) {
    var k = $('stage').getBoundingClientRect().width / 1200,
      dx = (ev.clientX - s.px) / k,
      dy = (ev.clientY - s.py) / k,
      snap = function snap(v) {
        return Math.round(v / 10) * 10;
      };
    if (Math.abs(dx) + Math.abs(dy) > 6) s.moved = true;
    if (!s.moved) return;
    if (s.size) {
      i.w = Math.max(100, Math.min(s.x + s.w, snap(s.w - dx)));
      i.x = s.x + s.w - i.w;
      i.h = Math.max(50, snap(s.h + dy));
    } else {
      i.x = Math.max(0, Math.min(1200 - i.w, snap(s.x + dx)));
      i.y = Math.max(0, snap(s.y + dy));
    }
    place();
  }, function () {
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
  for (var _len2 = arguments.length, nodes = new Array(_len2), _key2 = 0; _key2 < _len2; _key2++) {
    nodes[_key2] = arguments[_key2];
  }
  d.replaceChildren.apply(d, nodes.concat([c]));
  if (!d.open) d.showModal();
}
function field(label, el) {
  return h('label', {}, h('span', {
    textContent: label
  }), el);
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
  var rows = [input('name', 'الاسم'), input('color', 'اللون', 'color')];
  if (t[4]) {
    f.ch = _callSpread(h, void 0, ['select', {}].concat(_toConsumableArray(t[4].map(function (c) {
      return h('option', {
        textContent: c
      });
    }))));
    f.ch.value = i.ch;
    rows.push(field('القناة', f.ch));
  }
  if (['gauge', 'knob', 'bar', 'slider', 'chart'].includes(i.type)) rows.push(input('min', 'أدنى قيمة', 'number'), input('max', 'أعلى قيمة', 'number'));
  if (['gauge', 'knob', 'bar', 'value', 'alarm'].includes(i.type)) rows.push(input('unit', 'الوحدة'));
  if (i.type === 'camera') rows.push(input('url', 'عنوان البث'));
  if (i.type === 'alarm') rows.push(input('limit', 'حد الإنذار', 'number'));
  if (i.type === 'schedule') {
    rows.push(input('on', 'وقت التشغيل', 'time'), input('off', 'وقت الإطفاء', 'time'));
    f.active = h('input', {
      type: 'checkbox',
      checked: i.active
    });
    rows.push(field('مفعّلة (تعمل والتطبيق مفتوح)', f.active));
  }
  var ok = h('button', {
      textContent: 'حفظ'
    }),
    del = h('button', {
      textContent: 'حذف العنصر'
    });
  ok.onclick = function () {
    for (var k in f) i[k] = f[k].type === 'checkbox' ? f[k].checked : f[k].type === 'number' ? +f[k].value : f[k].value;
    saveLayout();
    $('dlg').close();
    subscribe();
    render();
  };
  del.onclick = function () {
    items = items.filter(function (x) {
      return x !== i;
    });
    saveLayout();
    $('dlg').close();
    render();
  };
  _callSpread(open_, void 0, [h('h3', {
    textContent: t[0]
  })].concat(rows, [ok, del]));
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
      var t = TYPES[k];
      $('dlg').close();
      addItem(k);
    };
    return b;
  })))));
};
var ipInput = function ipInput() {
  return h('input', {
    value: store.get('ip', '192.168.4.1'),
    dir: 'ltr'
  });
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
    var list = fromCode(box.value);
    if (!list) {
      note.textContent = 'الرمز غير صحيح أو ناقص';
      return;
    }
    $('dlg').close();
    apply(list);
  };
  return [box, ok, note];
}
/* ---------- app settings ---------- */
function appMenu() {
  var ip = ipInput(),
    d = h('input', {
      type: 'checkbox',
      checked: demo
    }),
    ok = h('button', {
      textContent: 'حفظ واتصال'
    });
  ok.onclick = function () {
    store.set('ip', ip.value.trim());
    store.set('demo', d.checked);
    location.reload();
  };
  _callSpread(open_, void 0, [h('h3', {
    textContent: 'الإعدادات'
  }), field('عنوان ESP32', ip), field('وضع تجريبي (قيم وهمية)', d), ok, h('h3', {
    textContent: 'تصميم برمز نصي'
  })].concat(_toConsumableArray(codeBox())));
}
/* ---------- designer actions ---------- */
function sendToBoard() {
  var ip = ipInput(),
    note = h('div'),
    ok = h('button', {
      textContent: 'إرسال'
    });
  ok.onclick = function () {
    var msg = 'LAYOUT=' + JSON.stringify(items);
    if (new Blob([msg]).size > 14000) {
      note.textContent = 'التصميم كبير جداً. احذف بعض العناصر';
      return;
    }
    store.set('ip', ip.value.trim());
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
      sock = new WebSocket('ws://' + ip.value.trim() + ':81/');
    } catch (e) {
      done('عنوان غير صحيح');
      return;
    }
    timer = setTimeout(function () {
      return done('لم ترد اللوحة. تأكد من اتصالك بشبكتها ومن رفع الكود الجديد إليها');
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
    textContent: 'إرسال إلى اللوحة'
  }), field('عنوان ESP32', ip), ok, note);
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
  _callSpread(open_, void 0, [h('h3', {
    textContent: 'خيارات'
  }), confirmed('استرجاع التصميم الأصلي', preset), confirmed('لوحة فارغة', function () {
    return [];
  }), h('h3', {
    textContent: 'فتح تصميم من رمز'
  })].concat(_toConsumableArray(codeBox())));
}
$('menu').onclick = DESIGNER ? designerMenu : appMenu;
if (DESIGNER) {
  $('send').onclick = sendToBoard;
  $('code').onclick = showCode;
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
  items.filter(function (i) {
    return !DESIGNER && i.type === 'schedule' && i.active && i.on !== i.off;
  }).forEach(function (i) {
    var want = (i.on < i.off ? now >= i.on && now < i.off : now >= i.on || now < i.off) ? 1 : 0;
    var key = i.ch + i.on + i.off;
    if (lastSched[i.id] !== key + want) {
      lastSched[i.id] = key + want;
      output(i.ch, want);
    }
  });
  if (demo) {
    var t = Date.now() / 8000;
    receive('TEMP', Math.round((23 + 4 * Math.sin(t)) * 10) / 10);
    receive('HUM', Math.round(45 + 12 * Math.cos(t / 2)));
    items.filter(function (i) {
      return /^A\d+$/.test(i.ch);
    }).forEach(function (i) {
      return receive(i.ch, Math.round(50 + 40 * Math.sin(t)));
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
