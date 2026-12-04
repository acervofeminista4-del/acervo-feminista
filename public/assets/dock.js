(function(){
  var SELECTORS=['.acervo-lang','#a11y-toggle','#acervo-admin-shortcut','#acervo-password-link','#acervo-edit-toggle'];
  var css=
    '#site-tools{position:relative;z-index:80;display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;padding:6px 12px;background:#090507;border-bottom:1px solid #ff2a85}'+
    '#site-tools .acervo-lang,#site-tools #a11y-toggle,#site-tools #acervo-admin-shortcut,#site-tools #acervo-password-link,#site-tools #acervo-edit-toggle{position:static!important;inset:auto!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;margin:0!important;width:auto!important;height:auto!important;min-height:36px;z-index:auto!important;box-shadow:none!important;white-space:nowrap}'+
    '#site-tools #a11y-toggle{display:inline-flex;align-items:center;justify-content:center;gap:6px;width:auto!important;padding:4px 14px!important;border-radius:999px!important;border:1px solid #ff2a85!important;background:#090507!important;color:#fff4f9!important;font-size:15px!important}'+
    '#site-tools #a11y-toggle::after{content:"Acessibilidade";font:600 13px Georgia,serif}'+
    '#site-tools #acervo-admin-shortcut,#site-tools #acervo-password-link,#site-tools #acervo-edit-toggle{display:inline-flex;align-items:center;padding:4px 14px!important;border-radius:999px!important;font:600 13px Georgia,serif!important}'+
    '#site-tools #acervo-admin-shortcut{background:#ff2a85!important;color:#090507!important;border:1px solid #ff2a85!important}'+
    '#site-tools #acervo-password-link{background:transparent!important;color:#fff4f9!important;border:1px solid #fff4f9!important}'+
    '#site-tools #acervo-edit-toggle{background:#fff4f9!important;color:#090507!important;border:1px solid #fff4f9!important;cursor:pointer}'+
    '#site-tools #a11y-panel{position:absolute!important;top:100%!important;right:12px!important;left:auto!important;bottom:auto!important;margin-top:6px;max-height:70vh;overflow-y:auto;z-index:100}'+
    '@media (max-width:640px){#site-tools{justify-content:flex-start;padding:6px 8px}#site-tools #a11y-panel{left:8px!important;right:8px!important;width:auto!important}}';
  var style=document.createElement('style');style.id='site-tools-style';style.textContent=css;document.head.appendChild(style);

  var bar=document.createElement('div');
  bar.id='site-tools';bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Ferramentas do site: idioma, acessibilidade e acesso administrativo');

  function place(){
    SELECTORS.concat('#a11y-panel').forEach(function(sel){
      var node=document.querySelector(sel);
      if(node&&node.parentNode!==bar)bar.appendChild(node);
    });
  }

  function start(){
    document.body.insertBefore(bar,document.body.firstChild);
    place();
    new MutationObserver(place).observe(document.body,{childList:true});
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
