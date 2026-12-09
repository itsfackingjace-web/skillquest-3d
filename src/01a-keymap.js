/* 01a. Custom keys (61): this listener has to be the first on the window, so a key you moved to another action never reaches
   the game's own listeners as its old self. Its state (KB, KREV, KCAP ...) is set up in 61; nothing runs here until you press a key. */
window.KEYMAP_ON=1;for(const type of['keydown','keyup'])addEventListener(type,e=>{if(!e.isTrusted)return;
 if(KCAP){if(type!=='keydown')return;e.preventDefault();e.stopImmediatePropagation();if(e.code==='Escape'){KCAP=null;ctlDraw();return}if(KCAP.kind==='k')kBind(KCAP.id,e.code);return}
 if(kTyping(e.target)||kSuite()||e.ctrlKey||e.metaKey||e.altKey)return;const g=KREV[e.code];
 if(g!==undefined){if(g===e.code)return;e.preventDefault();e.stopImmediatePropagation();kSend(type,g,e.repeat,e.target);return}
 if(KMOVED.has(e.code)){e.preventDefault();e.stopImmediatePropagation()}},true);
