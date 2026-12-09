/* CHQ Cloud Deploy Guide · nav.js v1.0.0
 * 侧边目录滚动高亮；窄屏折叠为横向条。
 */
(function(){
  const links = Array.prototype.slice.call(document.querySelectorAll('nav.toc a[href^="#"]'));
  const map = {};
  links.forEach(a => {
    const id = a.getAttribute('href').slice(1);
    const el = document.getElementById(id);
    if (el) map[id] = a;
  });
  function onScroll(){
    const y = window.scrollY + 120;
    let current = null;
    Object.keys(map).forEach(id => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= y) current = id;
    });
    links.forEach(a => a.classList.remove('active'));
    if (current && map[current]) map[current].classList.add('active');
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
