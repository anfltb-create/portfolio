// Load the four final Figma frames in order, preserving all pixels.
// The original exported PNGs are transported in chunks only to fit upload limits.
(async function () {
  const targets = document.querySelectorAll('.detail-images, #hetras .hetras-phone .screen');
  if (!targets.length) return;
  const sections = [
    { n: 1, height: 2588, count: 0, fallback: [1,2] },
    { n: 2, height: 8964, count: 10, fallback: [3,4,5,6,7,8] },
    { n: 3, height: 11113, count: 10, fallback: [9,10,11,12,13,14,15,16] },
    { n: 4, height: 6954, count: 5, fallback: [17,18,19,20,21] }
  ];
  const old = Array.from(targets[0].querySelectorAll('img'));
  const images = await Promise.all(sections.map(async section => {
    let url;
    try {
      if (section.count) {
        const parts = await Promise.all(Array.from({length: section.count}, async (_, i) => {
          const response = await fetch('images/hetras/final-parts/' + section.n + '-' + i + '.txt');
          if (!response.ok) throw new Error('Missing image part');
          return response.text();
        }));
        const bytes = Uint8Array.from(atob(parts.join('').replace(/\s/g,'')), c => c.charCodeAt(0));
        url = URL.createObjectURL(new Blob([bytes], {type:'image/png'}));
      } else {
        url = 'images/hetras/final-01.png';
      }
      const img = new Image();
      img.alt = '헤트라스 상세페이지 정리본 0' + section.n;
      img.width = 860;
      img.height = section.height;
      img.style.cssText = 'display:block;width:100%;height:auto;margin:0;padding:0;border:0;max-width:100%;';
      img.src = url;
      await img.decode();
      if (img.naturalWidth !== 860 || img.naturalHeight !== section.height) throw new Error('Incorrect export size');
      return [img];
    } catch (err) {
      console.warn('HETRAS section fallback:', section.n, err);
      return section.fallback.map(i => old[i-1]).filter(Boolean);
    }
  }));
  targets.forEach(target => target.replaceChildren(...images.flat().map(img => img.cloneNode(true))));
})();
