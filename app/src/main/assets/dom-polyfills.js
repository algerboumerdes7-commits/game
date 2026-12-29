// DOM methods missing from old WebViews. ES5 only.
(function (p) {
  if (!p.append) p.append = function () {
    for (var i = 0; i < arguments.length; i++) {
      var n = arguments[i];
      this.appendChild(typeof n === 'object' ? n : document.createTextNode(String(n)));
    }
  };
  if (!p.replaceChildren) p.replaceChildren = function () {
    while (this.firstChild) this.removeChild(this.firstChild);
    p.append.apply(this, arguments);
  };
})(Element.prototype);
