import React, { useEffect, useState } from 'react';
import { fetchNotes, createNote, updateNote, deleteNote } from './api';
import './styles.css';
import logo from './logo.svg';

export default function App() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNotes();
      setNotes(data || []);
    } catch (err) {
      setError('Failed to load notes');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!title) return setError('Title is required');
    try {
      await createNote({ title, content });
      setTitle('');
      setContent('');
      load();
    } catch (err) {
      setError('Failed to create note');
    }
  }

  async function handleUpdate(id) {
    try {
      await updateNote(id, { title, content });
      setTitle('');
      setContent('');
      setEditingId(null);
      load();
    } catch (err) {
      setError('Failed to update note');
    }
  }

  async function handleDelete(id) {
    try {
      await deleteNote(id);
      load();
    } catch (err) {
      setError('Failed to delete note');
    }
  }

  function startEdit(note) {
    setEditingId(note._id);
    setTitle(note.title);
    setContent(note.content || '');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="header-left">
          <img src={logo} alt="logo" className="logo" />
          <div>
            <h1>Notes</h1>
            <p className="muted">Simple MERN CRUD — create, edit, delete your notes</p>
          </div>
        </div>
      </header>

      <main className="container">
        <section className="card form-card">
          <h2>{editingId ? 'Edit Note' : 'New Note'}</h2>
          {error && <div className="error">{error}</div>}
          <form onSubmit={editingId ? (e => { e.preventDefault(); handleUpdate(editingId); }) : handleCreate}>
            <input
              className="input"
              placeholder="Title"
              value={title}
              onChange={e => setTitle(e.target.value)}
            />
            <textarea
              className="textarea"
              placeholder="Content"
              value={content}
              onChange={e => setContent(e.target.value)}
            />
            <div className="actions">
              <button className="btn primary" type="submit">{editingId ? 'Update' : 'Create'}</button>
              {editingId && <button className="btn" type="button" onClick={() => { setEditingId(null); setTitle(''); setContent(''); setError(null); }}>Cancel</button>}
            </div>
          </form>
        </section>

        <section className="notes-grid">
          {loading && <div className="muted">Loading...</div>}
          {!loading && notes.length === 0 && <div className="muted">No notes yet — add one above.</div>}

          {notes.map(note => (
            <article key={note._id} className="card note-card">
              <div className="note-top">
                <h3 className="note-title">{note.title}</h3>
                <small className="note-date">{new Date(note.createdAt).toLocaleString()}</small>
              </div>
              <p className="note-content">{note.content}</p>
              <div className="note-actions">
                <button className="btn" onClick={() => startEdit(note)}>Edit</button>
                <button className="btn danger" onClick={() => handleDelete(note._id)}>Delete</button>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
