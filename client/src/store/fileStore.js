import { create } from 'zustand'
import { listFiles, searchFiles, deleteFile as deleteFileAPI } from '../api/files'

/**
 * File store — now connected to real Java backend.
 * Files are loaded from the API on init, no more mock data.
 */
export const useFileStore = create((set, get) => ({
    files: [],
    uploads: [],          // active/completed uploads
    searchQuery: '',
    searchResults: [],
    isSearching: false,
    selectedFile: null,
    viewMode: 'grid',     // 'grid' | 'list'
    sortBy: 'date',       // 'date' | 'name' | 'size'
    filterType: 'all',
    isLoading: false,

    // ── Load files from backend ──────────────────────────────────────────
    fetchFiles: async () => {
        set({ isLoading: true })
        try {
            const files = await listFiles()
            set({ files, isLoading: false })
        } catch (err) {
            console.error('Failed to fetch files:', err)
            set({ isLoading: false })
        }
    },

    // ── File actions ─────────────────────────────────────────────────────
    setSelectedFile: (file) => set({ selectedFile: file }),
    setViewMode: (mode) => set({ viewMode: mode }),
    setSortBy: (sort) => set({ sortBy: sort }),
    setFilterType: (type) => set({ filterType: type }),
    toggleStar: (id) =>
        set((s) => ({
            files: s.files.map((f) => f.id === id ? { ...f, starred: !f.starred } : f),
        })),
    deleteFile: async (id) => {
        try {
            await deleteFileAPI(id)
            set((s) => ({ files: s.files.filter((f) => f.id !== id) }))
        } catch (err) {
            // Fallback: remove from local state even if API fails
            set((s) => ({ files: s.files.filter((f) => f.id !== id) }))
        }
    },

    // ── Upload actions ────────────────────────────────────────────────────
    addUpload: (upload) =>
        set((s) => ({ uploads: [upload, ...s.uploads] })),
    updateUpload: (id, data) =>
        set((s) => ({
            uploads: s.uploads.map((u) => u.id === id ? { ...u, ...data } : u),
        })),
    addFile: (file) =>
        set((s) => ({ files: [file, ...s.files] })),

    // ── AI Search via backend ─────────────────────────────────────────────
    setSearchQuery: (q) => set({ searchQuery: q }),
    search: async (query) => {
        set({ isSearching: true, searchQuery: query, searchResults: [] })

        try {
            const results = await searchFiles(query)
            set({
                isSearching: false,
                searchResults: results.length ? results : get().files.slice(0, 3)
            })
        } catch (err) {
            // Fallback to local search
            const lower = query.toLowerCase()
            const results = get().files.filter((f) =>
                f.name.toLowerCase().includes(lower) ||
                (f.tags && f.tags.some((t) => t.includes(lower))) ||
                (f.aiSummary && f.aiSummary.toLowerCase().includes(lower))
            )
            set({
                isSearching: false,
                searchResults: results.length ? results : get().files.slice(0, 3)
            })
        }
    },

    // ── Computed helpers ──────────────────────────────────────────────────
    getSortedFiles: () => {
        const { files, sortBy, filterType } = get()
        let filtered = filterType === 'all' ? files : files.filter((f) => f.type === filterType)
        return [...filtered].sort((a, b) => {
            if (sortBy === 'name') return a.name.localeCompare(b.name)
            if (sortBy === 'size') return b.size - a.size
            return new Date(b.uploadedAt) - new Date(a.uploadedAt)
        })
    },
}))
