// HETRAS final artwork: load each original section independently.
// Keep the existing split artwork as a fallback only if a final export fails.
(function () {
  const targets = Array.from(document.querySelectorAll('.detail-images, #hetras .hetras-phone .screen'));
  if (!targets.length) return;
  const sections = [
    {n:1,height:2588,count:0,from:1,to:2},
    {n:2,height:8964,count:10,from:3,to:8},
    {n:3,height:11113,count:10,from:9,to:16},
    {n:4,height:6954,count:5,from:17,to:21}
  ];
  const groups = targets.map(target => {
    const old = Array.from(target.querySelectorAll('img'));
    const slots = sections.map(section => {
      const slot = document.createElement('div');
      slot.className = 'hetras-artwork-section';
      slot.style.cssText = 'display:block;width:100%;margin:0;padding:0;border:0;line-height:0;font-size:0;';
      slot.append(...old.slice(section.from-1,section.to));
      return slot;
    });
    target.replaceChildren(...slots);
    return slots;
  });
  async function load(section) {
    let url = 'images/hetras/final-0' + section.n + '.png';
    let objectUrl = false;
    if (section.count) {
      const parts = await Promise.all(Array.from({length:section.count},async (_,i) => {
        const response = await fetch('images/hetras/final-parts/' + section.n + '-' + i + '.txt');
        if (!response.ok) throw new Error('Missing image part ' + i);
        return response.text();
      }));
      // Decode each independently aligned chunk to avoid a large intermediate string.
      const chunks = parts.map(part => Uint8Array.from(atob(part.replace(/\s/g,'')), c=>c.charCodeAt(0)));
      url = URL.createObjectURL(new Blob(chunks,{type:'image/png'}));
      objectUrl = true;
    }
    const img = new Image();
    img.alt = '헤트라스 상세페이지 정리본 0' + section.n;
    img.width = 860;
    img.height = section.height;
    img.style.cssText = 'display:block;width:100%;height:auto;margin:0;padding:0;border:0;max-width:100%;';
    try {
      img.src = url;
      await img.decode();
      if (img.naturalWidth !== 860 || img.naturalHeight !== section.height) throw new Error('Incorrect export size');
      return img;
    } catch (error) {
      if (objectUrl) URL.revokeObjectURL(url);
      throw error;
    }
  }
  // Progressive replacement: do not wait for every section before showing a valid one.
  (async function () {
    for (const [i,section] of sections.entries()) {
      try {
        const image = await load(section);
        groups.forEach(slots => slots[i].replaceChildren(image.cloneNode(true)));
      } catch (error) {
        console.warn('HETRAS section fallback:',section.n,error);
      }
    }
  })();
})();
