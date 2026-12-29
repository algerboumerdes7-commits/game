// Shows any script error on screen, with the WebView version. ES5 only.
window.onerror = function (message, source, line) {
  var box = document.getElementById('error');
  if (!box) {
    box = document.createElement('pre');
    box.id = 'error';
    box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;max-height:45%;overflow:auto;background:#5a0d18;color:#fff;padding:10px;direction:ltr;text-align:left;white-space:pre-wrap;z-index:99';
    document.body.appendChild(box);
  }
  var version = /Chrome\/([\d.]+)/.exec(navigator.userAgent);
  box.textContent += 'WebView ' + (version ? version[1] : 'unknown') + ' | ' + message + ' | ' + String(source).split('/').pop() + ':' + line + '\n';
};
