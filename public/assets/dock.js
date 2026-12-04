(function(){
  var SELECTORS=['.acervo-lang','#a11y-toggle','#acervo-admin-shortcut','#acervo-password-link','#acervo-edit-toggle'];
  var BTN='#site-tools .acervo-lang,#site-tools #a11y-toggle,#site-tools #acervo-admin-shortcut,#site-tools #acervo-password-link,#site-tools #acervo-edit-toggle';
  var css=
    '#site-tools{position:relative;z-index:20;background:#090507;color:#fff4f9;border-top:1px solid rgba(255,42,133,.5)}'+
    '#site-tools .tools-inner{max-width:80rem;margin:0 auto;padding:16px 16px;display:flex;flex-wrap:wrap;align-items:center;gap:10px}'+
    '#site-tools .tools-label{font:700 14px "Times New Roman",Times,serif;letter-spacing:.14em;text-transform:uppercase;color:#ff7bb3;margin-right:6px}'+
    BTN+'{position:static!important;inset:auto!important;margin:0!important;width:auto!important;height:auto!important;min-height:40px;z-index:auto!important;box-shadow:none!important;white-space:nowrap;font-family:"Times New Roman",Times,serif!important}'+
    '#site-tools #a11y-toggle{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:4px 16px!important;border-radius:999px!important;border:1px solid #ff2a85!important;background:#090507!important;color:#fff4f9!important;font-size:16px!important}'+
    '#site-tools #a11y-toggle::after{content:"Acessibilidade";font:600 16px "Times New Roman",Times,serif}'+
    '#site-tools #acervo-admin-shortcut,#site-tools #acervo-password-link,#site-tools #acervo-edit-toggle{display:inline-flex;align-items:center;padding:4px 16px!important;border-radius:999px!important;font-size:16px!important;font-weight:600!important}'+
    '#site-tools #acervo-admin-shortcut{background:#ff2a85!important;color:#090507!important;border:1px solid #ff2a85!important}'+
    '#site-tools #acervo-password-link{background:transparent!important;color:#fff4f9!important;border:1px solid #fff4f9!important}'+
    '#site-tools #acervo-edit-toggle{background:#fff4f9!important;color:#090507!important;border:1px solid #fff4f9!important;cursor:pointer}'+
    '#site-tools .site-fs{display:inline-flex;align-items:center;min-height:40px;padding:4px 16px;border-radius:999px;border:1px solid #ff7bb3;background:transparent;color:#fff4f9;font:600 16px "Times New Roman",Times,serif;cursor:pointer;white-space:nowrap}'+
    '#site-tools .site-fs:hover,#site-tools .site-fs:focus-visible{background:#ff2a85;color:#090507;outline:none}'+
    '#site-tools #a11y-panel{position:absolute!important;bottom:calc(100% + 8px)!important;top:auto!important;left:16px!important;right:auto!important;margin:0;max-height:75vh;overflow-y:auto;z-index:100}'+
    '@media (max-width:640px){#site-tools .tools-inner{padding:14px 12px}#site-tools #a11y-panel{left:8px!important;right:8px!important;width:auto!important}}';
  var style=document.createElement('style');style.id='site-tools-style';style.textContent=css;document.head.appendChild(style);

  var bar=document.createElement('section');
  bar.id='site-tools';bar.setAttribute('aria-label','Idioma, acessibilidade e acesso administrativo');
  var inner=document.createElement('div');inner.className='tools-inner';
  var label=document.createElement('span');label.className='tools-label';label.textContent='Preferências';
  inner.appendChild(label);bar.appendChild(inner);

  var root=document.documentElement;
  if(root.requestFullscreen||root.webkitRequestFullscreen){
    var fs=document.createElement('button');
    fs.type='button';fs.id='site-fullscreen';fs.className='site-fs';
    var fsOn=function(){return document.fullscreenElement||document.webkitFullscreenElement};
    var syncFs=function(){var on=!!fsOn();fs.textContent=on?'Sair da tela cheia':'Tela cheia do site';fs.setAttribute('aria-pressed',on?'true':'false')};
    fs.addEventListener('click',function(){
      if(fsOn()){(document.exitFullscreen||document.webkitExitFullscreen).call(document)}
      else if(root.requestFullscreen){root.requestFullscreen().catch(function(){})}
      else{root.webkitRequestFullscreen()}
    });
    document.addEventListener('fullscreenchange',syncFs);document.addEventListener('webkitfullscreenchange',syncFs);
    syncFs();inner.appendChild(fs);
  }

  function place(){
    SELECTORS.forEach(function(sel){
      var node=document.querySelector(sel);
      if(node&&node.parentNode!==inner)inner.appendChild(node);
    });
    var panel=document.querySelector('#a11y-panel');
    if(panel&&panel.parentNode!==bar)bar.appendChild(panel);
  }

  function mount(){
    var footer=document.querySelector('body > footer')||document.querySelector('footer');
    if(footer&&footer.parentNode)footer.parentNode.insertBefore(bar,footer.nextSibling);
    else document.body.appendChild(bar);
  }

  function start(){
    mount();
    place();
    new MutationObserver(place).observe(document.body,{childList:true});
  }
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
