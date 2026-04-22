import client from './client'

// ── File API endpoints ────────────────────────────────────────────────────────

/**
 * GET /files — list all files with optional filters
 */
export const listFiles = (params) =>
    client.get('/files', { params }).then((r) => r.data)

/**
 * GET /files/:id — get single file metadata
 */
export const getFile = (id) =>
    client.get(`/files/${id}`).then((r) => r.data)

/**
 * DELETE /files/:id
 */
export const deleteFile = (id) =>
    client.delete(`/files/${id}`).then((r) => r.data)

/**
 * POST /files/upload — chunked upload
 * Each chunk: { fileId, chunkIndex, totalChunks, data (Blob) }
 *
 * Usage example:
 *   const res = await uploadChunk({ fileId, chunkIndex: 0, totalChunks: 5, data: blob })
 */
export const uploadChunk = ({ fileId, chunkIndex, totalChunks, data }) => {
    const form = new FormData()
    form.append('fileId', fileId)
    form.append('chunkIndex', chunkIndex)
    form.append('totalChunks', totalChunks)
    form.append('chunk', data)
    return client.post('/files/upload/chunk', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => ({ loaded: e.loaded, total: e.total }),
    }).then((r) => r.data)
}

/**
 * POST /files/upload/complete — finalize chunked upload
 */
export const completeUpload = (fileId) =>
    client.post('/files/upload/complete', { fileId }).then((r) => r.data)

/**
 * POST /search — natural language search
 */
export const searchFiles = (query) =>
    client.post('/search', { query }).then((r) => r.data)

/**
 * GET /storage/stats — usage per provider
 */
export const getStorageStats = () =>
    client.get('/storage/stats').then((r) => r.data)
