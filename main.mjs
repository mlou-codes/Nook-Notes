// Importing list of variables
import { newNoteBtn, notesHistory, searchInput, editorSection, nullMessage, inputContainer, titleInput, notesInput, tagsInput, editorBtns, saveBtn, deleteBtn, closeBtn } from "./variables.js";

// Importing villager array
import { villagerArr } from "./villager.js";

// Storage variables
const storageKey = 'notes-v1';
let notes = [];
let activeId = null;

// Save notes to local storage
const saveToStorage = () => {
    localStorage.setItem(storageKey, JSON.stringify(notes))
}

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

// Render history of notes in the sidebar
const renderList = filter => {
    const list = notesHistory;
    list.innerHTML = '';

    // Filter and sort notes
    const items = notes
        .filter(n => {
            if (!filter) return true
            const s = filter.toLowerCase()
            return n.titleInput.toLowerCase().includes(s)
                || n.notesInput.toLowerCase().includes(s)
                || (n.tagsInput || []).join(' ').toLowerCase().includes(s)
        })
        .sort((a, b) => b.updated - a.updated)

    // Show message if no notes found
    if (items.length === 0) {
        const p = document.createElement('div')
        p.innerHTML = '<img id="userIcon" src="images/user.webp"><p>0 Results Found</p>'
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
        h.textContent = n.titleInput || 'Untitled'
        item.appendChild(h)

        const meta = document.createElement('div')
        meta.className = 'meta'
        meta.textContent = formatDate(n.updated)
        item.appendChild(meta)

        // Add tags (if any)
        if (n.tagsInput && n.tagsInput.length) {
            const tagWrap = document.createElement('div')
            n.tagsInput.slice(0, 3).forEach(t => {
                const tspan = document.createElement('span')
                tspan.className = 'noteTag'
                tspan.textContent = t
                tagWrap.appendChild(tspan)
            })
            item.appendChild(tagWrap)
        }

        // Click event to open note in editor
        item.addEventListener('click', () => openEditor(n.id))
        list.appendChild(item)
    })

    console.clear();
    console.log(renderList);
};

const openEditor = id => {
    activeId = id
    const note = notes.find(x => x.id === id);
    editorSection.classList.remove('hidden');
    inputContainer.classList.remove('hidden');
    editorBtns.classList.remove('hidden');
    nullMessage.classList.remove('hidden');
    titleInput.value = note.titleInput || '';
    notesInput.value = note.notesInput || '';
    tagsInput.value = (note.tagsInput || []).join(',');
};

// Close editor and reset inputs
const closeEditor = () => {
    activeId = null
    hideEditorItems();
};

const hideEditorItems = () => {
    editorSection.classList.add('hidden');
    inputContainer.classList.add('hidden');
    editorBtns.classList.add('hidden');
    nullMessage.classList.add('hidden');
};

// Create a new note
const createNote = () => {
    const id = 'n_' + Date.now()
    const now = Date.now()
    const note = {
        id,
        titleInput: '',
        notesInput: '',
        tagsInput: [],
        created: now,
        updated: now
    }

    notes.push(note)
    saveToStorage()
    renderList(searchInput.value)
    openEditor(id)
};

// Save current note
const saveNote = () => {
    if (!activeId) return
    const note = notes.find(x => x.id === activeId)
    if (!note) return
    note.titleInput = titleInput.value.trim()
    note.notesInput = notesInput.value.trim()
    note.tagsInput = tagsInput.value.split(',').map(s => s.trim()).filter(Boolean)
    note.updated = Date.now()
    saveToStorage()
    renderList(searchInput.value)
};


// Delete current note
const deleteNote = () => {
    if (!activeId) return
    notes = notes.filter(x => x.id !== activeId)
    saveToStorage()
    renderList(searchInput.value)
    closeEditor()
};

// Character Randomizer
randomVillagerBtn.addEventListener("click", function () {
    const getRandomArray = Math.floor(Math.random() * villagerArr.length)
    const randomVillager = villagerArr[getRandomArray];
    const villagerName = villagerArr[getRandomArray].name;
    const villagerFile = villagerArr[getRandomArray].file;
    randomVillagerContainer.innerHTML = `
<img id="villagerIcon" src="images/characters/${villagerFile}" alt="Illustration of ${villagerName}" height="150" width="150">
<br>
<p id="villagerTag">${villagerName}</p>
`;

if (villagerName == "Tom Nook") {
    const villagerTag = document.getElementById('villagerTag');
    villagerTag.innerText = "You found him!"
};
    console.clear()
    console.log(randomVillager);
    console.log(villagerArr[getRandomArray].name)
    console.log(villagerArr[getRandomArray].file)
}


)


// Bind user events
const bind = () => {
    newNoteBtn.addEventListener('click', createNote)
    saveBtn.addEventListener('click', saveNote)
    deleteBtn.addEventListener('click', deleteNote)
    closeBtn.addEventListener('click', closeEditor)
    searchInput.addEventListener('input', e => renderList(e.target.value))

    // Keyboard shortcut: Ctrl + N creates a new note
    document.addEventListener('keydown', e => {
        if (e.key === '~') {
            e.preventDefault()
            createNote()
        }
    })
};

// Initialize app
const init = () => {
    loadFromStorage()
    bind()
    renderList()
    closeEditor()
};

init();


