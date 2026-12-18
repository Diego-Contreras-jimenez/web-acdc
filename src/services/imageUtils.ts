/**
 * Optimiza una imagen seleccionada por el usuario redimensionándola y
 * comprimiéndola en WebP/JPEG en el navegador antes de subirla o guardarla.
 */
async function renderOptimizedCanvas(
  file: File,
  maxWidth = 1200,
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer la imagen seleccionada.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('El archivo no es una imagen válida.'));
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('No se pudo procesar la imagen en este navegador.'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export async function optimizeImageToDataUrl(
  file: File,
  maxWidth = 1200,
  quality = 0.82,
): Promise<string> {
  const canvas = await renderOptimizedCanvas(file, maxWidth);
  const webp = canvas.toDataURL('image/webp', quality);
  if (webp.startsWith('data:image/webp')) return webp;
  return canvas.toDataURL('image/jpeg', quality);
}

export async function optimizeImageToBlob(
  file: File,
  maxWidth = 1200,
  quality = 0.82,
): Promise<{ blob: Blob; ext: 'webp' | 'jpg'; mimeType: string }> {
  const canvas = await renderOptimizedCanvas(file, maxWidth);
  const webpBlob = await new Promise<Blob | null>((res) =>
    canvas.toBlob((b) => res(b), 'image/webp', quality),
  );
  if (webpBlob && webpBlob.type === 'image/webp') {
    return { blob: webpBlob, ext: 'webp', mimeType: 'image/webp' };
  }
  const jpgBlob = await new Promise<Blob | null>((res) =>
    canvas.toBlob((b) => res(b), 'image/jpeg', quality),
  );
  if (!jpgBlob) {
    throw new Error('No se pudo comprimir la imagen.');
  }
  return { blob: jpgBlob, ext: 'jpg', mimeType: 'image/jpeg' };
}

export async function readPdfToDataUrl(file: File, maxSizeMb = 5): Promise<string> {
  if (file.type !== 'application/pdf') {
    throw new Error('Por favor, selecciona un archivo en formato PDF.');
  }
  if (file.size > maxSizeMb * 1024 * 1024) {
    throw new Error(`El archivo PDF no puede superar ${maxSizeMb} MB.`);
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('No se pudo leer el archivo PDF.'));
    reader.onload = () => resolve(reader.result as string);
    reader.readAsDataURL(file);
  });
}
