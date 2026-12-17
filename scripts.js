// Declaring variables
const newNoteButton = getElementById('newNote');
const noteList = getElementById('list');
const searchInput = getElementById('search');
const editorContainer = getElementById('editor');
const titleInput = getElementById('editor');
const contentInput = getElementById('content');
const tagsInput = getElementById('tags');
const editorButtonsContainer = getElementsByClassName('.editor-actions');
const saveButton = getElementById('saveButton');
const deleteButton = getElementById('deleteButton');
const closeButton = getElementById('closeButton');
const musicBtn = getElementById('musicBtn');
const whiteNoiseBtn = getElementById('whiteNoiseBtn')
const timerBtn = getElementById('timerBtn')

const storageKey = 'notes-v1'
let notes = []
let activeId = null

// Shortcut for selecting elements
const el = id => document.getElementById(id)

// Save notes to local storage
const saveToStorage = () => {
    localStorage.setItem(storageKey, JSON.stringify(notes))
}

// Load notes from local storage
const loadFromStorage = () => {
    const raw = localStorage.getItem(storageKey)
    if (!raw) return
    try {
        notes = JSON.parse(raw)
    } catch {
        notes = []
    }
}

// Format timestamp into a readable string
const formatDate = ts => {
    const d = new Date(ts)
    return d.toLocaleString()
}

// Render list of notes in the sidebar
const renderList = filter => {
    const list = el('list')
    list.innerHTML = ''

    // Filter and sort notes
    const items = notes
        .filter(n => {
            if (!filter) return true
            const s = filter.toLowerCase()
            return n.title.toLowerCase().includes(s)
                || n.content.toLowerCase().includes(s)
                || (n.tags || []).join(' ').toLowerCase().includes(s)
        })
        .sort((a, b) => b.updated - a.updated)

    // Show message if no notes found
    if (items.length === 0) {
        const p = document.createElement('div')
        p.textContent = 'Nothing\'s here!'
        p.id = 'none'
        list.appendChild(p)
        return
    }

    // Render each note as a card in the list
    items.forEach(n => {
        const item = document.createElement('div')
        item.className = 'note-item'
        item.dataset.id = n.id

        const h = document.createElement('div')
        h.textContent = n.title || 'Untitled'
        item.appendChild(h)

        const meta = document.createElement('div')
        meta.className = 'meta'
        meta.textContent = formatDate(n.updated)
        item.appendChild(meta)

        // Add tags (if any)
        if (n.tags && n.tags.length) {
            const tagWrap = document.createElement('div')
            n.tags.slice(0, 3).forEach(t => {
                const tspan = document.createElement('span')
                tspan.className = 'app-note-tag'
                tspan.textContent = t
                tagWrap.appendChild(tspan)
            })
            item.appendChild(tagWrap)
        }

        // Click event to open note in editor
        item.addEventListener('click', () => openEditor(n.id))
        list.appendChild(item)
    })
}

const openEditor = id => {
    activeId = id
    const note = notes.find(x => x.id === id)
    el('title').style.display = '';
    el('content').style.display = '';
    el('tags').style.display = '';
    el('save').style.display = '';
    el('delete').style.display = '';
    el('close').style.display = '';
    el('title').value = note.title || ''
    el('content').value = note.content || ''
    el('tags').value = (note.tags || []).join(',')
}

// Close editor and reset inputs
const closeEditor = () => {
    activeId = null
    hideEditor();
}

const hideEditor = () => {
    el('editor').classList.add('hidden')
    el('title').style.display = 'none';
    el('content').style.display = 'none';
    el('tags').style.display = 'none';
    el('save').style.display = 'none';
    el('delete').style.display = 'none';
    el('close').style.display = 'none';
    getElementById('editor').innerHTML = 'Nothing\'s here yet, go create or select a note!';
}

// Create a new note
const createNote = () => {
    const id = 'n_' + Date.now()
    const now = Date.now()
    const note = {
        id,
        title: '',
        content: '',
        tags: [],
        created: now,
        updated: now
    }
    notes.push(note)
    saveToStorage()
    renderList(el('search').value)
    openEditor(id)
}

// Save current note
const saveNote = () => {
    if (!activeId) return
    const note = notes.find(x => x.id === activeId)
    if (!note) return
    note.title = el('title').value.trim()
    note.content = el('content').value.trim()
    note.tags = el('tags').value.split(',').map(s => s.trim()).filter(Boolean)
    note.updated = Date.now()
    saveToStorage()
    renderList(el('search').value)
}

// Delete current note
const deleteNote = () => {
    if (!activeId) return
    notes = notes.filter(x => x.id !== activeId)
    saveToStorage()
    renderList(el('search').value)
    closeEditor()
}

// Bind user events
const bind = () => {
    el('newNote').addEventListener('click', createNote)
    el('save').addEventListener('click', saveNote)
    el('delete').addEventListener('click', deleteNote)
    el('close').addEventListener('click', closeEditor)
    el('search').addEventListener('input', e => renderList(e.target.value))

    // Keyboard shortcut: Ctrl + N creates a new note
    document.addEventListener('keydown', e => {
        if (e.ctrlKey && e.key === 'n') {
            e.preventDefault()
            createNote()
        }
    })
}

// Initialize app
const init = () => {
    loadFromStorage()
    bind()
    renderList()
}

init()
