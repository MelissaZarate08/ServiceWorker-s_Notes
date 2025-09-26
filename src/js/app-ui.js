const notesGrid = document.getElementById('notes-grid');
const newNoteBtn = document.getElementById('new-note-btn');
const modalContainer = document.getElementById('modal-container');

let modal = null;
let noteForm = null;
let noteTitleInput = null;
let noteBodyInput = null;
let cancelBtn = null;
let editId = null;

fetch('./src/components/modal.html')
  .then(resp => resp.text())
  .then(html => {
    if(modalContainer) modalContainer.innerHTML = html;

    modal = document.getElementById('note-modal');
    noteForm = document.getElementById('note-form');
    noteTitleInput = document.getElementById('note-title');
    noteBodyInput = document.getElementById('note-body');
    cancelBtn = document.getElementById('cancel-btn');

    attachEventListeners();
    renderNotes();
  })
  .catch(err => {
    console.error('[App] No se pudo cargar modal fragment:', err);
    attachEventListeners();
    renderNotes();
  });

function renderNotes(){
  const notes = readNotes().sort((a,b) => b.date - a.date);
  if(!notesGrid) return;
  notesGrid.innerHTML = '';
  if(notes.length === 0){
    notesGrid.innerHTML = `<p style="color:var(--muted)">No hay notas. Presiona "Nueva nota" para crear una.</p>`;
    return;
  }
  notes.forEach(note => {
    const card = document.createElement('article');
    card.className = 'card';
    card.innerHTML = `
      <div>
        <h3>${escapeHtml(note.title)}</h3>
        <div class="date">${formatDate(note.date)}</div>
        <p>${escapeHtml(note.body)}</p>
      </div>
      <div class="actions">
        <div class="action" data-action="edit" data-id="${note.id}"><span class="icon">✏️</span> Edit</div>
        <div class="action" data-action="delete" data-id="${note.id}"><span class="icon">🗑️</span> Delete</div>
      </div>
    `;
    notesGrid.appendChild(card);
  });
}

function attachEventListeners(){
  if(newNoteBtn) newNoteBtn.addEventListener('click', openModalForCreate);
  if(notesGrid) notesGrid.addEventListener('click', (ev) => {
    const actionEl = ev.target.closest('.action');
    if(!actionEl) return;
    const action = actionEl.dataset.action;
    const id = actionEl.dataset.id;
    if(action === 'edit') openModalForEdit(id);
    if(action === 'delete') removeNote(id);
  });

  if(noteForm){
    noteForm.addEventListener('submit', e => {
      e.preventDefault();
      const title = noteTitleInput.value.trim();
      const body = noteBodyInput.value.trim();
      if(!title || !body) return alert('Por favor completa título y cuerpo.');

      if(editId){
        const notes = readNotes();
        const idx = notes.findIndex(n => n.id === editId);
        if(idx !== -1){
          notes[idx].title = title;
          notes[idx].body = body;
          notes[idx].date = Date.now();
          writeNotes(notes);
          console.log('[App] Nota editada:', editId);
        }
      } else {
        const notes = readNotes();
        const newNote = { id: cryptoRandomId(), title, body, date: Date.now() };
        notes.push(newNote);
        writeNotes(notes);
        console.log('[App] Nota creada:', newNote.id);
      }
      closeModal();
      renderNotes();
    });
  }

  if(cancelBtn) cancelBtn.addEventListener('click', closeModal);
  updateConnStatus();
}

function showModal(){ 
  if(!modal) return; modal.classList.remove('hidden'); modal.setAttribute('aria-hidden','false'); if (noteTitleInput) setTimeout(()=> noteTitleInput.focus(),50); }
function closeModal(){ if(!modal) return; if (document.activeElement && modal.contains(document.activeElement)) document.activeElement.blur(); const newNoteBtnEl = document.getElementById('new-note-btn'); if (newNoteBtnEl) newNoteBtnEl.focus(); modal.classList.add('hidden'); modal.setAttribute('aria-hidden','true'); editId = null; }

function openModalForCreate(){ editId = null; if(noteTitleInput) noteTitleInput.value = ''; if(noteBodyInput) noteBodyInput.value = ''; const mt = document.getElementById('modal-title'); if(mt) mt.textContent = 'Nueva nota'; showModal(); }
function openModalForEdit(id){ const notes = readNotes(); const n = notes.find(x => x.id === id); if(!n) return alert('Nota no encontrada'); editId = id; if(noteTitleInput) noteTitleInput.value = n.title; if(noteBodyInput) noteBodyInput.value = n.body; const mt = document.getElementById('modal-title'); if(mt) mt.textContent = 'Editar nota'; showModal(); }
function removeNote(id){ if(!confirm('¿Eliminar nota?')) return; const notes = readNotes(); writeNotes(notes.filter(n=>n.id!==id)); console.log('[App] Nota eliminada:', id); renderNotes(); }
