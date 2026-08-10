
/**
 * Resizes an image file to a maximum dimension while maintaining aspect ratio.
 * Returns a Promise that resolves to the Base64 string.
 */
export const resizeImage = (file, maxDimension = 1600) => {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const img = new Image();
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > maxDimension) {
                        height *= maxDimension / width;
                        width = maxDimension;
                    }
                } else {
                    if (height > maxDimension) {
                        width *= maxDimension / height;
                        height = maxDimension;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Compress to JPEG 0.90 quality - Balanced for OCR & Speed
                resolve(canvas.toDataURL('image/jpeg', 0.90));
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
};
