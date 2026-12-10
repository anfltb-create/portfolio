// Restore the original Figma export without image seams.
// Keep existing images as a fallback if the network fails.
(async function () {
  const targets = document.querySelectorAll('.detail-images, #hetras .hetras-phone .screen');
  if (!targets.length) return;
  let url;
  try {
    const parts = await Promise.all(Array.from({ length: 18 }, async (_, i) => {
      const response = await fetch('images/hetras/source-parts/part-' + String(i).padStart(2, '0') + '.txt');
      if (!response.ok) throw new Error('Image download failed');
      return response.text();
    }));
    const binary = atob(parts.join('').replace(/\s/g, ''));
    const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
    url = URL.createObjectURL(new Blob([bytes], { type: 'image/png' }));
    const image = new Image();
    image.alt = '헤트라스 멀티 프래그런스 라이프 스프레이 상세페이지 전체 디자인';
    image.width = 860;
    image.height = 26760;
    image.style.cssText = 'display:block;width:100%;height:auto;margin:0;padding:0;border:0;max-width:100%;';
    image.src = url;
    await image.decode();
    if (image.naturalWidth !== 860 || image.naturalHeight !== 26760) throw new Error('Unexpected image size');
    targets.forEach(target => target.replaceChildren(image.cloneNode(true)));
  } catch (error) {
    if (url) URL.revokeObjectURL(url);
    console.warn('HETRAS original image could not be loaded:', error);
  }
})();
