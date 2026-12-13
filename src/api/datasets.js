// Thin wrappers over zest-data-api, the dataset store for experimental fermentation
// data. Dataset files live in MinIO (object storage) behind the API; this client
// hits the same-origin `/api/data/*` path that the dev Vite proxy and the prod nginx
// config forward to the API. This is a SEPARATE flow from the Orion/QuantumLeap live
// DeviceMeasurement feed in fiware.js — the two never mix.
//
// Every call carries the bearer token from the auth session. Downloads can't be a
// plain <a href> anymore (an anchor navigation can't send Authorization), so they
// fetch the bytes with the token and save the resulting blob.

import { authHeaders } from '../auth/session.js';

const DATA_BASE = '/api/data';

async function parseError(res) {
    // The API answers errors as { error: { code, message, detail } }.
    const body = await res.json().catch(() => null);
    if (body && body.error && body.error.message) {
        return body.error.message;
    }
    return `${res.status} ${res.statusText}`;
}

/** List datasets (newest first). Returns { items, total, limit, offset }. */
export async function listDatasets({ limit = 100, offset = 0 } = {}) {
    const res = await fetch(`${DATA_BASE}/datasets?limit=${limit}&offset=${offset}`, {
        headers: authHeaders({ Accept: 'application/json' })
    });
    if (!res.ok) throw new Error(await parseError(res));
    return res.json();
}

/** Fetch one dataset's detail (file list). */
export async function getDataset(datasetId) {
    const res = await fetch(`${DATA_BASE}/datasets/${encodeURIComponent(datasetId)}`, {
        headers: authHeaders({ Accept: 'application/json' })
    });
    if (!res.ok) throw new Error(await parseError(res));
    return res.json();
}

/**
 * Upload one or more files as a single dataset. `fileList` is a FileList or an array
 * of File objects; `name`/`description` are optional. Returns the dataset detail.
 */
export async function uploadDataset(fileList, { name = '', description = '' } = {}) {
    const form = new FormData();
    for (const file of fileList) {
        form.append('files', file, file.name);
    }
    if (name) form.append('name', name);
    if (description) form.append('description', description);

    // Don't set Content-Type — the browser adds the multipart boundary itself.
    const res = await fetch(`${DATA_BASE}/datasets`, {
        method: 'POST',
        headers: authHeaders(),
        body: form
    });
    if (!res.ok) throw new Error(await parseError(res));
    return res.json();
}

/** Delete a dataset and its objects. */
export async function deleteDataset(datasetId) {
    const res = await fetch(`${DATA_BASE}/datasets/${encodeURIComponent(datasetId)}`, {
        method: 'DELETE',
        headers: authHeaders()
    });
    if (!res.ok) throw new Error(await parseError(res));
    return res.json();
}

// --- Downloads: authed fetch -> blob -> browser save ------------------------

async function saveBlob(url, fallbackName) {
    const res = await fetch(url, { headers: authHeaders() });
    if (!res.ok) throw new Error(await parseError(res));
    const blob = await res.blob();

    // Prefer the server-provided filename (Content-Disposition) when present.
    let filename = fallbackName;
    const cd = res.headers.get('Content-Disposition');
    const match = cd && /filename="?([^"]+)"?/.exec(cd);
    if (match) filename = match[1];

    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(objUrl);
}

/** Download the whole dataset as a zip (authenticated). */
export function downloadDataset(datasetId) {
    return saveBlob(
        `${DATA_BASE}/datasets/${encodeURIComponent(datasetId)}/download`,
        `${datasetId}.zip`
    );
}

/** Download one file by its numeric id (authenticated). */
export function downloadFile(datasetId, fileId, filename) {
    return saveBlob(
        `${DATA_BASE}/datasets/${encodeURIComponent(datasetId)}/files/${fileId}`,
        filename || `file-${fileId}`
    );
}
