/** Kecilkan gambar di browser (maks. 1280 px, JPEG) agar ringan disimpan di database. */
export function shrinkImage(file: File, maxEdge = 1280, maxChars = 650_000): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      const k = Math.min(1, maxEdge / img.naturalWidth, maxEdge / img.naturalHeight);
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.naturalWidth * k));
      canvas.height = Math.max(1, Math.round(img.naturalHeight * k));
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('Canvas tidak tersedia'));
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      let q = 0.82;
      let data = canvas.toDataURL('image/jpeg', q);
      while (data.length > maxChars && q > 0.4) { q -= 0.1; data = canvas.toDataURL('image/jpeg', q); }
      if (data.length > maxChars) reject(new Error('Gambar terlalu besar')); else resolve(data);
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Gambar tidak dapat dibaca')); };
    img.src = url;
  });
}
