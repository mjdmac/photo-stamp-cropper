const API = import.meta.env.VITE_BACKEND_URL;

function dataUrlToFile(dataUrl, filename = 'stamp.png') {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/:(.*?);/)[1];
  const bytes = atob(base64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new File([arr], filename, { type: mime });
}

export async function uploadStamp(dataUrl, metadata = {}, onProgress) {
  const file = dataUrlToFile(dataUrl, `stamp-${Date.now()}.png`);
  const formData = new FormData();
  formData.append('file', file);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API}/upload`);
    if (onProgress) {
      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) onProgress(Math.round((e.loaded * 100) / e.total));
      };
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try { resolve(JSON.parse(xhr.responseText)); }
        catch { resolve({ url: xhr.responseText }); }
      } else {
        try { reject(new Error(JSON.parse(xhr.responseText).error || `Upload failed (${xhr.status})`)); }
        catch { reject(new Error(`Upload failed (${xhr.status})`)); }
      }
    };
    xhr.onerror = () => reject(new Error('Upload failed (network error)'));
    xhr.send(formData);
  });
}

export async function fetchStamps() {
  const res = await fetch(`${API}/files`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Fetch failed (${res.status})`);
  }
  return res.json();
}

export async function deleteStamp(cloudinaryId) {
  const res = await fetch(`${API}/files/${encodeURIComponent(cloudinaryId)}`, { method: 'DELETE' });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || `Delete failed (${res.status})`);
  }
  return res.json();
}