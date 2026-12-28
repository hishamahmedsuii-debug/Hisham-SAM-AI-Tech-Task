document.getElementById('f').addEventListener('submit',function(e){
  e.preventDefault();
  var n=document.getElementById('n').value,em=document.getElementById('e').value,m=document.getElementById('m').value;
  location.href='mailto:hishamahmedsuii@gmail.com?subject='+encodeURIComponent('Portfolio message from '+n)+'&body='+encodeURIComponent(m+'\n\n'+n+' ('+em+')');
});
(function(){var r=document.documentElement,b=document.getElementById('theme');
b.addEventListener('click',function(){if(r.getAttribute('data-theme')==='light'){r.removeAttribute('data-theme');b.textContent='☾'}else{r.setAttribute('data-theme','light');b.textContent='☀'}});})();
