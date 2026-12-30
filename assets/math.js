// MathJax sets the mathematics in Euler, as the figures do. It loads after this file.
const EULER = 'https://cdn.jsdelivr.net/npm/@mathjax/mathjax-euler-font-extension@4.1.3';
const indent = () => innerWidth > 760 ? '1.4em' : '.6em';
// A formula that is still a little too wide for its column is set a little smaller.
const fit = () => document.querySelectorAll('mjx-container[display]').forEach(c => {
  const room = c.parentElement.clientWidth, need = Math.max(c.offsetWidth, c.scrollWidth);
  if (need > room) c.style.fontSize = parseFloat(c.style.fontSize) * (room - 1) / need + '%';
});
window.MathJax = {
  loader: { versionWarnings: false, load: ['[mathjax-euler-extension]/chtml'], paths: { 'mathjax-euler-extension': EULER } },
  output: { displayAlign: 'left', displayIndent: indent(), displayOverflow: 'linebreak', linebreaks: { inline: false }, mtextInheritFont: true },
  startup: {
    ready() {
      MathJax.startup.defaultReady();
      // MathJax 4.1.3 looks for the bold Greek letters of Euler (NE-GK) among the files of its own font.
      const font = MathJax.startup.document.outputJax.font, add = font.addDynamicFontCss, ours = names => names.every(name => name.startsWith('MJX-NE-'));
      font.addDynamicFontCss = (names, url = ours(names) ? EULER + '/chtml/woff2' : undefined) => add.call(font, names, url);
      MathJax.startup.promise.then(() => document.fonts.ready).then(fit);
    }
  }
};
// On a turned phone, or in a resized window, the long formulas break their lines anew.
let width = innerWidth, pause;
addEventListener('resize', () => {
  if (innerWidth === width) return;
  width = innerWidth; clearTimeout(pause);
  pause = setTimeout(async () => {
    await MathJax.startup?.promise;
    const math = MathJax.startup?.document;
    if (!math) return;
    math.outputJax.options.displayIndent = indent();
    await math.rerenderPromise(110); // from the measuring of the column on
    fit();
  }, 200);
});
