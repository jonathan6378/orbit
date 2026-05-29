/**
 * Cloudinary Image Service
 * 
 * Upload, compress, transform, and deliver images via CDN
 */

const CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.CLOUDINARY_UPLOAD_PRESET || 'orbit_uploads';
const BASE_URL = `https://res.cloudinary.com/${CLOUD_NAME}/image`;

interface UploadResult {
  url: string;
  thumbnailUrl: string;
  publicId: string;
  width: number;
  height: number;
}

interface UploadOptions {
  folder?: string;
  transformation?: string;
  quality?: number;
}

/**
 * Upload image to Cloudinary
 */
export async function uploadImage(
  uri: string,
  options: UploadOptions = {}
): Promise<UploadResult> {
  const { folder = 'orbit/photos', quality = 80 } = options;

  const formData = new FormData();
  formData.append('file', {
    uri,
    type: 'image/jpeg',
    name: `orbit_${Date.now()}.jpg`,
  } as any);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', folder);
  formData.append('quality', quality.toString());

  try {
    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
      {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Upload failed with status ${response.status}`);
    }

    const data = await response.json();

    return {
      url: data.secure_url,
      thumbnailUrl: getTransformedUrl(data.public_id, 'thumbnail'),
      publicId: data.public_id,
      width: data.width,
      height: data.height,
    };
  } catch (error: any) {
    throw new Error(`Image upload failed: ${error.message}`);
  }
}

/**
 * Get transformed image URL with Cloudinary transformations
 */
export function getTransformedUrl(
  publicId: string,
  preset: 'thumbnail' | 'widget' | 'full' | 'blur' | 'avatar'
): string {
  const transformations: Record<string, string> = {
    thumbnail: 'c_fill,w_200,h_200,q_60,f_auto',
    widget: 'c_fill,w_400,h_400,q_80,f_auto',
    full: 'c_limit,w_1080,q_85,f_auto',
    blur: 'c_fill,w_400,h_400,q_60,e_blur:1000,f_auto',
    avatar: 'c_fill,w_150,h_150,q_70,f_auto,r_max',
  };

  const transform = transformations[preset] || transformations.full;
  return `${BASE_URL}/upload/${transform}/${publicId}`;
}

/**
 * Get AI-transformed image URL
 */
export function getAITransformUrl(
  publicId: string,
  filter: string
): string {
  const aiTransforms: Record<string, string> = {
    cartoon: 'e_cartoonify',
    sketch: 'e_art:pencil',
    retro_film: 'e_art:linen,e_sepia:50',
    watercolor: 'e_art:watercolor',
    dreamy: 'e_blur:200,o_60',
    enhancement: 'e_improve,e_auto_brightness,e_auto_contrast',
  };

  const transform = aiTransforms[filter] || '';
  return `${BASE_URL}/upload/c_fill,w_800,h_800,q_85,${transform}/${publicId}`;
}

/**
 * Delete image from Cloudinary (via Cloud Function)
 */
export async function deleteImage(publicId: string): Promise<void> {
  // This should go through a Cloud Function for security
  // The API secret should never be exposed to the client
  const API_URL = process.env.API_BASE_URL;
  await fetch(`${API_URL}/deleteImage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ publicId }),
  });
}
