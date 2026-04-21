// ==UserScript==
// @name         CanvasInstructure Block logs
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  Block the logs.
// @author       byOscar
// @match        https://canvas.instructure.com/courses/*/quizzes/*
// @icon         https://du11hjcvx0uqb.cloudfront.net/dist/images/favicon-e10d657a73.ico
// @grant        none
// @updateURL    https://github.com/ByOscarPINE/CanvasInstructure-Block-logs/raw/main/canvasInstructure.user.js
// @downloadURL  https://github.com/ByOscarPINE/CanvasInstructure-Block-logs/raw/main/canvasInstructure.user.js
// ==/UserScript==

(function() {
    'use strict';

    const BLOCKED_PATTERN = 'https://canvas\\.instructure\\.com/api/v1/courses/\\d+/quizzes/\\d+/submissions/\\d+/events';
    const BLOCKED_REGEX = new RegExp(BLOCKED_PATTERN);


    if (window.fetch) {
        const originalFetch = window.fetch;

        window.fetch = function(url, options) {
            let fetchUrl = '';

            if (typeof url === 'string') {
                fetchUrl = url;
            } else if (url && url.url) {
                fetchUrl = url.url;
            }

            if (fetchUrl && BLOCKED_REGEX.test(fetchUrl)) {
                console.warn('🛑 [UserScript Bloqueo] Petición FETCH bloqueada:', fetchUrl);
                return Promise.reject(new TypeError('Failed to fetch (Blocked by User Script)'));
            }

            return originalFetch.apply(this, arguments);
        };
    }

    const originalOpen = XMLHttpRequest.prototype.open;

    XMLHttpRequest.prototype.open = function(method, url) {

        if (url && BLOCKED_REGEX.test(url)) {
            console.warn('🛑 [UserScript Bloqueo] Petición XHR bloqueada:', url);

            this.send = function() {
                console.warn('🛑 [UserScript Bloqueo] XHR.send() abortado. Simular error.');
                if (typeof this.onerror === 'function') {
                    this.onerror();
                }
            };

            return originalOpen.apply(this, arguments);
        }

        return originalOpen.apply(this, arguments);
    };


  function injectStatusShield() {
    try {
      if (document.getElementById('script-status-shield')) return;
      const shield = document.createElement('div');
      shield.id = 'script-status-shield';
      shield.innerHTML = '&#128737;';
      shield.style.cssText = `position:fixed;bottom:15px;right:15px;z-index:9999;font-size:18px;cursor:help;`;
      document.body.appendChild(shield);
        console.log("%c🛑Injectado correctamente🛑", "color: #ff00ff; font-weight: bold;");
    } catch (e) { console.warn("⚠️ No se pudo inyectar el escudo"); }
  }
  injectStatusShield();

  try {
    console.log("%c🛡️ MODO RESILIENTE ACTIVADO", "color: #ff00ff; font-weight: bold;");

    const mockProp = (obj, prop, val) => {
      try { Object.defineProperty(obj, prop, { get: () => val, configurable: true }); } catch(e){}
    };

    mockProp(document, 'fullscreenElement', document.documentElement);
    mockProp(document, 'visibilityState', 'visible');
    mockProp(document, 'hidden', false);

    const style = document.createElement('style');
    style.innerHTML = `* { user-select: text !important; -webkit-user-select: text !important; }`;
    document.head.appendChild(style);

    const interceptar = (tipo) => {
      window.addEventListener(tipo, (e) => {
        try { e.stopImmediatePropagation(); } catch(e){}
      }, true);
    };
    ['fullscreenchange', 'blur', 'visibilitychange', 'mouseout'].forEach(interceptar);

    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      try {
        const config = args[1];
        if (config?.body && (config.body.includes("infraction") || config.body.includes("fullscreenExit"))) {
          return new Response(JSON.stringify({ success: true }), { status: 200 });
        }
      } catch (e) {}
      return originalFetch(...args);
    };
  } catch (e) { console.error("🚨 Error en protecciones de visibilidad"); }

})();