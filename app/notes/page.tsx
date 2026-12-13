'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import PrivacyAssurance from '@/components/PrivacyAssurance';
import { encrypt, decrypt } from '@/lib/encryption';

const PASSPHRASE_KEY = 'nxx-private-passphrase';
const NOTES_KEY = 'nxx-private-notes-encrypted';

interface Note {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  updatedAt: string;
}

function getOrSetPassphrase(): string | null {
  if (typeof window === 'undefined') return null;
  let pass = localStorage.getItem(PASSPHRASE_KEY);
  if (!pass) {
    pass = window.prompt(
      'Set a private passphrase for your encrypted notes.\n\nThis stays only on this device. Server never sees it. Choose something strong and memorable — it cannot be recovered if lost.'
    );
    if (pass && pass.trim()) {
      localStorage.setItem(PASSPHRASE_KEY, pass.trim());
      return pass.trim();
    }
    return null;
  }
  return pass;
}

export default function PrivateNotesPage() {
  const { user, loading: authLoading } = useAuth();
  const { tf } = useI18n();
  const router = useRouter();

  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!authLoading && !user) {
      router.push('/');
    }
  }, [user, authLoading, router]);

  const loadNotes = async () => {
    try {
      const encrypted = localStorage.getItem(NOTES_KEY);
      if (!encrypted) {
        setLoading(false);
        return;
      }
      const passphrase = getOrSetPassphrase();
      if (!passphrase) {
        setMessage('Passphrase required to load your notes.');
        setLoading(false);
        return;
      }
      const decrypted = await decrypt(encrypted, passphrase);
      const parsed = JSON.parse(decrypted) as Note[];
      setNotes(Array.isArray(parsed) ? parsed.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)) : []);
    } catch (err) {
      console.error('Failed to load notes', err);
      setMessage('Unable to decrypt existing notes. You may start fresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) loadNotes();
  }, [user]);

  const saveNotes = async (updated: Note[]) => {
    const passphrase = getOrSetPassphrase();
    if (!passphrase) {
      setMessage('Passphrase required to save.');
      return false;
    }
    try {
      const encrypted = await encrypt(JSON.stringify(updated), passphrase);
      localStorage.setItem(NOTES_KEY, encrypted);
      setNotes(updated);
      return true;
    } catch (err) {
      console.error('Save failed', err);
      setMessage('Failed to encrypt and save notes.');
      return false;
    }
  };

  const handleSave = async () => {
    if (!title.trim() || !body.trim()) {
      setMessage('Title and body are required.');
      return;
    }
    setSaving(true);
    setMessage('');
    const now = new Date().toISOString();
    let updated: Note[];
    if (editingId) {
      updated = notes.map(n =>
        n.id === editingId
          ? { ...n, title: title.trim(), body: body.trim(), updatedAt: now }
          : n
      );
    } else {
      const newNote: Note = {
        id: crypto.randomUUID(),
        title: title.trim(),
        body: body.trim(),
        createdAt: now,
        updatedAt: now,
      };
      updated = [newNote, ...notes];
    }
    const ok = await saveNotes(updated);
    if (ok) {
      setTitle('');
      setBody('');
      setEditingId(null);
      setMessage(editingId ? 'Note updated.' : 'Note saved privately on this device.');
    }
    setSaving(false);
  };

  const handleEdit = (note: Note) => {
    setTitle(note.title);
    setBody(note.body);
    setEditingId(note.id);
    setMessage('');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Permanently delete this note from this device? This cannot be undone.')) return;
    const updated = notes.filter(n => n.id !== id);
    await saveNotes(updated);
    if (editingId === id) {
      setTitle('');
      setBody('');
      setEditingId(null);
    }
    setMessage('Note deleted.');
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <p>Loading private notes...</p>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/dashboard" className="text-ryvynn-cyan hover:underline">
            ← Dashboard
          </Link>
          <h1 className="text-3xl font-bold">Private Notes</h1>
          <div className="w-24" />
        </div>

        <PrivacyAssurance />

        <p className="text-gray-400 mb-6 text-sm">
          Freeform notes encrypted and stored only on this device. Nothing is sent to the server.
        </p>

        {message && (
          <div className="mb-4 p-3 bg-gray-900 border border-ryvynn-cyan rounded text-sm">
            {message}
          </div>
        )}

        <div className="bg-gray-900/50 border border-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? 'Edit Note' : 'New Note'}
          </h2>
          <input
            type="text"
            placeholder="Title"
            value={title}
            onChange={e => setTitle(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded px-3 py-2 mb-3 text-white"
            maxLength={200}
          />
          <textarea
            placeholder="Body"
            value={body}
            onChange={e => setBody(e.target.value)}
            className="w-full bg-black border border-gray-700 rounded px-3 py-2 mb-3 text-white h-40"
            maxLength={10000}
          />
          <div className="flex gap-3">
            <button
              onClick={handleSave}
              disabled={saving || !title.trim() || !body.trim()}
              className="bg-ryvynn-purple hover:bg-ryvynn-purple/80 disabled:opacity-50 px-6 py-2 rounded font-medium"
            >
              {saving ? 'Saving...' : editingId ? 'Update' : 'Save Note'}
            </button>
            {editingId && (
              <button
                onClick={() => {
                  setTitle('');
                  setBody('');
                  setEditingId(null);
                  setMessage('');
                }}
                className="border border-gray-600 px-6 py-2 rounded"
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-semibold mb-4">Your Notes ({notes.length})</h2>
          {notes.length === 0 ? (
            <p className="text-gray-500">No notes yet. Create one above — it stays only on this device.</p>
          ) : (
            <div className="space-y-4">
              {notes.map(note => (
                <div key={note.id} className="bg-gray-900/30 border border-gray-800 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-lg">{note.title}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleEdit(note)}
                        className="text-ryvynn-cyan text-sm hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        className="text-red-400 text-sm hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="text-gray-300 whitespace-pre-wrap mb-2">{note.body}</p>
                  <p className="text-xs text-gray-500">
                    Updated {new Date(note.updatedAt).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
