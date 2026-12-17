import { Editor } from '@tiptap/core'
import StarterKit from '@tiptap/starter-kit'
import { getNotes, createNote } from './db.js'
import debounce from 'lodash.debounce'

const saveNote = debounce((id, description)=> { /* период сохранения заметок в 500 мс */
    fetch(`http://127.0.0.1:3000/notes/${id}`, {
        method: 'PUT',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({description})
    })
}, 500)

const editor = new Editor({ /* создание редактора */
    element: document.querySelector('#editor__content'),
    extensions: [StarterKit],
    content: '',
    onUpdate: () => {
        if (!currentNote || !currentNote.id) return
        currentNote.description = editor.getJSON()
        saveNote(currentNote.id, currentNote.description)
} 
})

const buttons = document.querySelectorAll('[data-tiptap-button]') /* кнопки редактора */
buttons.forEach((button) => {
    button.addEventListener('click', () => {
        const command = button.dataset.tiptapButton

        switch (command) {
            case 'bold':
                editor.chain().focus().toggleBold().run()
                break
            case 'italic':
                editor.chain().focus().toggleItalic().run()
                break
            case 'strike':
                editor.chain().focus().toggleStrike().run()
                break
            case 'code':
                editor.chain().focus().toggleCode().run()
                break
            case 'h1':
                editor.chain().focus().toggleHeading({ level: 1 }).run()
                break
            case 'h2':
                editor.chain().focus().toggleHeading({ level: 2 }).run()
                break
            case 'bulletList':
                editor.chain().focus().toggleBulletList().run()
                break
            case 'orderedList':
                editor.chain().focus().toggleOrderedList().run()
                break
            case 'blockquote':
                editor.chain().focus().toggleBlockquote().run()
                break
            case 'codeBlock':
                editor.chain().focus().toggleCodeBlock().run()
                break
        }

        updateActiveButtons()
    })
})

function updateActiveButtons() {
    const map = {
        bold: () => editor.isActive('bold'),
        italic: () => editor.isActive('italic'),
        strike: () => editor.isActive('strike'),
        code: () => editor.isActive('code'),
        h1: () => editor.isActive('heading', { level: 1 }),
        h2: () => editor.isActive('heading', { level: 2 }),
        bulletList: () => editor.isActive('bulletList'),
        orderedList: () => editor.isActive('orderedList'),
        blockquote: () => editor.isActive('blockquote'),
        codeBlock: () => editor.isActive('codeBlock'),
    }

    buttons.forEach((button) => {
        const command = button.dataset.tiptapButton
        const check = map[command]
        if (check && check()) {
            button.classList.add('is-active')
        } else {
            button.classList.remove('is-active')
        }
    })
}

editor.on('selectionUpdate', updateActiveButtons)
editor.on('update', updateActiveButtons)

const date = new Date().toISOString().slice(0, 10)
const NOTES_KEY = 'notes'
const iconHide = document.getElementById('hide')
const app = document.getElementById('app')
const createBtn = document.getElementById('create-btn')
const modal = document.getElementById('shadow')
const btnSave = document.getElementById('btn-save')
const btnClose = document.getElementById('btn-close')
const formTitle = document.getElementById('form-title')
const formDesc = document.getElementById('form-desc')
const navbarElement = document.getElementById('navbar')
const backBtn = document.getElementById('back-btn')
const nextBtn = document.getElementById('next-btn')
const delBtn = document.getElementById('trash')
const searchInput = document.getElementById('search')

const days = ["Вс","Пн","Вт","Ср","Чт","Пт","Сб"]

const notes = await initDB() /* подгружает заметки из бд и выводит на экран */
console.log(notes)

async function initDB() { /* их загрузка */
    try {
        return await getNotes()
    } catch (e) {
        console.log(e)
        return []
    }
}

let currentNote = notes[0] || null
editor.commands.setContent(currentNote ? currentNote.description : '')

iconHide.addEventListener('click', () => { /* кнопка скрытия меню заметок */
    app.classList.toggle('app_navbar-hidden')
})

createBtn.addEventListener('click', () => modal.style.display = 'flex') /* кнока создание заметки */

btnClose.addEventListener('click', (e) => { /* кнопка закрытия окна создания */
    e.preventDefault() /* отменяет действие браузера по умолчанию (перезагрузка) */
    modal.style.display = 'none'
})

modal.addEventListener('click', (e) => {
    if (e.target === modal) modal.style.display = 'none'
})

btnSave.addEventListener('click', async (e) => { /* кнопка сохранения */
    e.preventDefault()

    const note = { /* наполнение заметки */
        title: formTitle.value || 'Новая заметка',
        description: {
            content: [{
                type: 'paragraph',
                content: formDesc.value ? [{
                    text: formDesc.value,
                    type: 'text'
                }] : []
            }],
            type: 'doc'
        },
        date: date
    }
    try {
        const res = await createNote(note)
        if(!res.status) {
            console.log('Что-то пошло не так при сохранении')
            return
        }
        notes.unshift(res.data)
        currentNote = res.data
        editor.commands.setContent(currentNote.description)
    } catch (e) {
        console.log(e)
    }
    modal.style.display = 'none'
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
    renderNavbar()

    localStorage.setItem(NOTES_KEY, JSON.stringify(notes))
    formTitle.value = ''
    formDesc.value = ''
    modal.style.display = 'none'
    currentNote = notes[0]
    renderNavbar()
})

delBtn.addEventListener('click', () =>{ /* кнопка удаления */
    if (!currentNote) return

    const id = currentNote.id
    saveNote.cancel()
    const index = notes.indexOf(currentNote)
    notes.splice(index, 1)

    currentNote = notes[index] || notes[index - 1] || null
    editor.commands.setContent(currentNote ? currentNote.description : '')
    renderNavbar()

    if (id) {
        fetch(`http://127.0.0.1:3000/notes/${id}`, {method: 'DELETE'})
    }
})

searchInput.addEventListener('input', () =>{ /* поиск по заметкам */
    const query = searchInput.value.toLowerCase()
    navbarElement.querySelectorAll('.navbar__month-note').forEach((el, i)=>{
        const match = notes[i].title.toLowerCase().includes(query)
        el.style.display = match ? '': 'none'
    })
})

function getNoteHTML(note) { /* построение списка */
    const rootElement = document.createElement('div')
    rootElement.classList.add('navbar__month-note')

    const dateElement = document.createElement('div')
    dateElement.classList.add('navbar__month-note-date')

    const d = new Date(note.date)

    const num = document.createElement('div')
    num.classList.add('navbar__month-note-num')
    num.textContent = d.getDate()

    const day = document.createElement('div')
    day.classList.add('navbar__month-note-day')
    day.textContent = days[d.getDay()]

    dateElement.append(num, day)

    const descElement = document.createElement('div')
    descElement.classList.add('navbar__month-note-desc')

    const title = document.createElement('div')
    title.innerHTML = `<b>${note.title}</b>`

    const description = document.createElement('div')

    descElement.append(title, description)
    rootElement.append(dateElement, descElement)

    return rootElement
}

function renderNavbar() { /* отрисовка списка всех заметок в меню */
    navbarElement.innerHTML = ''
    for (const note of notes) {
        const el = getNoteHTML(note)
        if (note === currentNote) el.classList.add('navbar__month-note_active')
        el.addEventListener('click', () => {
            currentNote = note
            editor.commands.setContent(note.description || '<p></p>')
            renderNavbar()
        })
        navbarElement.appendChild(el)
    }
}

function changeNote(index) {
    if (index < 0 || index >= notes.length) return
    currentNote = notes[index]
    editor.commands.setContent(currentNote.description)
    renderNavbar()
}

backBtn.addEventListener('click', () => {
    changeNote(notes.indexOf(currentNote) - 1)
})

nextBtn.addEventListener('click', () => {
    changeNote(notes.indexOf(currentNote) + 1)
})

renderNavbar()