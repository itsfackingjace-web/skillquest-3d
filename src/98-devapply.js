/* 98. Apply the Dev Suite's changes (55): baked ones for everyone, plus the developer's own device edits, before the game starts.
   Runs after every data module so the tables exist; most of the game reads them when it needs them, so patched values take effect. */
try{const n=devApplyData();if(n&&isDev())console.log('Dev Suite: applied '+n+' data changes')}catch(e){console.warn('Dev Suite data',e)}
