import React, { useState, useEffect } from 'react';
import { Trash2, Copy, Edit2, Plus, ArrowLeft, X, Search, Filter } from 'lucide-react';

class DatabaseService {
  constructor() {
    this.notes = this.loadFromStorage();
  }

  loadFromStorage() {
    try {
      return JSON.parse(localStorage.getItem('notes_app')) || [];
    } catch {
      return [];
    }
  }

  saveToStorage(data) {
    localStorage.setItem('notes_app', JSON.stringify(data));
  }

  async getAllNotes() {
    return this.notes.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  async addNote(note) {
    const newNote = {
      id: Date.now().toString(),
      ...note,
      createdAt: new Date().toISOString(),
      tags: note.tags || []
    };
    this.notes.push(newNote);
    this.saveToStorage(this.notes);
    return newNote;
  }

  async updateNote(id, note) {
    const index = this.notes.findIndex(n => n.id === id);
    if (index !== -1) {
      this.notes[index] = {
        ...this.notes[index],
        ...note,
        updatedAt: new Date().toISOString(),
        sections: note.sections || this.notes[index].sections || [],
        tags: note.tags || this.notes[index].tags || []
      };
      this.saveToStorage(this.notes);
      return this.notes[index];
    }
  }

  async deleteNote(id) {
    this.notes = this.notes.filter(n => n.id !== id);
    this.saveToStorage(this.notes);
  }

  async clearAll() {
    this.notes = [];
    this.saveToStorage(this.notes);
  }
}

const db = new DatabaseService();

function Toast({ message, type, onClose }) {
  React.useEffect(() => {
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';

  return (
    <div className={`fixed bottom-6 right-6 ${bgColor} text-white px-6 py-3 rounded-lg shadow-lg z-50`}>
      {message}
    </div>
  );
}

function DetailModal({ note, onClose, onEdit, onDelete, onCopy }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const copySection = (text) => {
    navigator.clipboard.writeText(text);
    const toast = document.createElement('div');
    toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 flex items-center gap-2';
    toast.innerHTML = '<span>✅</span><span>Disalin</span>';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  };

  const sections = note.sections && note.sections.length > 0
    ? note.sections
    : [{ type: 'text', content: note.content }];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gray-50 border-b border-gray-200 px-6 py-4 flex justify-between items-start flex-shrink-0">
          <div className="flex-1 pr-4">
            <h2 className="text-2xl font-bold text-gray-900">{note.title}</h2>
            <p className="text-gray-500 text-xs mt-1">{formatDate(note.createdAt)}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 px-6 py-4">
          <div className="space-y-4">
            {sections.map((section, idx) => (
              section.type === 'text' ? (
                <div key={idx} className="text-gray-700 text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {section.content}
                </div>
              ) : (
                <div key={idx} className="bg-gray-900 rounded overflow-hidden">
                  <div className="flex items-center justify-between bg-gray-800 px-3 py-2 border-b border-gray-700">
                    <span className="text-gray-400 text-xs font-mono">{section.language || 'code'}</span>
                    <button
                      onClick={() => copySection(section.content)}
                      className="px-2 py-1 bg-gray-700 hover:bg-gray-600 text-gray-200 text-xs rounded transition flex items-center gap-1"
                    >
                      <Copy size={14} /> Salin
                    </button>
                  </div>
                  <pre className="px-3 py-2 overflow-x-auto">
                    <code className="text-gray-300 font-mono text-xs leading-relaxed">
                      {section.content}
                    </code>
                  </pre>
                </div>
              )
            ))}
          </div>
        </div>

        {/* Actions */}
        <div className="bg-gray-50 border-t border-gray-200 px-6 py-3 flex gap-2 flex-shrink-0">
          <button
            onClick={() => { onCopy(note); onClose(); }}
            className="flex-1 px-3 py-1.5 bg-blue-50 text-blue-600 rounded text-xs font-medium hover:bg-blue-100 transition"
          >
            <Copy size={14} className="inline mr-1" /> Salin
          </button>
          <button
            onClick={() => { onEdit(note); onClose(); }}
            className="flex-1 px-3 py-1.5 bg-purple-50 text-purple-600 rounded text-xs font-medium hover:bg-purple-100 transition"
          >
            <Edit2 size={14} className="inline mr-1" /> Edit
          </button>
          <button
            onClick={() => { onDelete(note.id); onClose(); }}
            className="flex-1 px-3 py-1.5 bg-red-50 text-red-600 rounded text-xs font-medium hover:bg-red-100 transition"
          >
            <Trash2 size={14} className="inline mr-1" /> Hapus
          </button>
        </div>
      </div>
    </div>
  );
}

export default function NotesApp() {
  const [notes, setNotes] = useState([]);
  const [title, setTitle] = useState('');
  const [contentSections, setContentSections] = useState([]);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [view, setView] = useState('blog');
  const [inputMode, setInputMode] = useState('auto');
  const [autoContent, setAutoContent] = useState('');
  const [manualText, setManualText] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [codeLanguage, setCodeLanguage] = useState('javascript');

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('all');
  const [filterTag, setFilterTag] = useState('all');
  const [allTags, setAllTags] = useState([]);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = async () => {
    try {
      setLoading(false);
      const data = await db.getAllNotes();
      setNotes(data);

      // Extract all unique tags
      const tagsSet = new Set();
      data.forEach(note => {
        if (note.tags && Array.isArray(note.tags)) {
          note.tags.forEach(tag => tagsSet.add(tag));
        }
      });
      setAllTags(Array.from(tagsSet).sort());
    } catch (error) {
      showToast('❌ Gagal memuat catatan', 'error');
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  // Filter & Search Logic
  const getFilteredNotes = () => {
    let filtered = notes;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(query) ||
        (n.sections?.some(s => s.content.toLowerCase().includes(query)))
      );
    }

    // Date filter
    if (filterDate !== 'all') {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      filtered = filtered.filter(n => {
        const noteDate = new Date(n.createdAt);
        noteDate.setHours(0, 0, 0, 0);
        const dayDiff = Math.floor((today - noteDate) / (1000 * 60 * 60 * 24));

        if (filterDate === 'today') return dayDiff === 0;
        if (filterDate === 'week') return dayDiff <= 7;
        if (filterDate === 'month') return dayDiff <= 30;
        return true;
      });
    }

    // Tag filter
    if (filterTag !== 'all') {
      filtered = filtered.filter(n =>
        n.tags && n.tags.includes(filterTag)
      );
    }

    return filtered;
  };

  const autoDetectSections = () => {
    if (!autoContent.trim()) {
      showToast('⚠️ Paste konten terlebih dahulu', 'error');
      return;
    }

    const lines = autoContent.split('\n');
    const textLines = [];
    const codeLines = [];
    let inCode = false;
    let codeLanguage = 'javascript';

    lines.forEach((line) => {
      const codeMatch = line.match(/^```(\w*)|^~~~(\w*)/);
      if (codeMatch) {
        inCode = !inCode;
        if (codeMatch[1] || codeMatch[2]) {
          codeLanguage = codeMatch[1] || codeMatch[2];
        }
        return;
      }

      if (inCode) {
        codeLines.push(line);
      } else {
        textLines.push(line);
      }
    });

    const newSections = [];
    if (textLines.filter(l => l.trim()).length > 0) {
      newSections.push({
        type: 'text',
        content: textLines.join('\n').trim()
      });
    }
    if (codeLines.filter(l => l.trim()).length > 0) {
      newSections.push({
        type: 'code',
        content: codeLines.join('\n').trim(),
        language: codeLanguage
      });
    }

    if (newSections.length === 0) {
      showToast('⚠️ Tidak ada teks atau kode', 'error');
      return;
    }

    setContentSections(newSections);
    setAutoContent('');
    showToast('✅ Sections terdeteksi!', 'success');
  };

  const addManualText = () => {
    if (!manualText.trim()) {
      showToast('⚠️ Teks tidak boleh kosong', 'error');
      return;
    }
    setContentSections([...contentSections, { type: 'text', content: manualText.trim() }]);
    setManualText('');
    showToast('✅ Teks ditambahkan', 'success');
  };

  const addManualCode = () => {
    if (!manualCode.trim()) {
      showToast('⚠️ Kode tidak boleh kosong', 'error');
      return;
    }
    setContentSections([...contentSections, {
      type: 'code',
      content: manualCode.trim(),
      language: codeLanguage
    }]);
    setManualCode('');
    showToast('✅ Kode ditambahkan', 'success');
  };

  const removeSection = (idx) => {
    setContentSections(contentSections.filter((_, i) => i !== idx));
  };

  const addNote = async () => {
    if (!title.trim() || contentSections.length === 0) {
      showToast('⚠️ Judul dan section diperlukan', 'error');
      return;
    }

    try {
      if (editingId) {
        await db.updateNote(editingId, {
          title: title.trim(),
          sections: contentSections,
          tags: tags
        });
        showToast('✏️ Catatan diperbarui', 'success');
        setEditingId(null);
      } else {
        await db.addNote({
          title: title.trim(),
          content: title,
          sections: contentSections,
          tags: tags
        });
        showToast('✅ Catatan tersimpan', 'success');
      }

      setTitle('');
      setContentSections([]);
      setTags([]);
      setTagInput('');
      setView('blog');
      loadNotes();
    } catch (error) {
      showToast('❌ Gagal menyimpan', 'error');
    }
  };

  const editNote = (note) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContentSections(note.sections || []);
    setTags(note.tags || []);
    setView('create');
    setSelectedNote(null);
  };

  const deleteNote = async (id) => {
    if (confirm('Hapus catatan ini?')) {
      try {
        await db.deleteNote(id);
        showToast('✅ Catatan dihapus', 'success');
        loadNotes();
      } catch (error) {
        showToast('❌ Gagal menghapus', 'error');
      }
    }
  };

  const copyNote = (note) => {
    const text = note.sections?.map(s => s.content).join('\n\n') || note.content;
    navigator.clipboard.writeText(text);
    showToast('📋 Tersalin', 'success');
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hari ini';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Kemarin';
    } else {
      return date.toLocaleString('id-ID', { month: 'short', day: 'numeric' });
    }
  };

  const getExcerpt = (sections) => {
    if (!sections || sections.length === 0) return '';
    const text = sections[0].content;
    return text.length > 100 ? text.substring(0, 100) + '...' : text;
  };

  const handleTagInput = (value) => {
    setTagInput(value);
  };

  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tag = tagInput.trim().replace(/,/g, '').toLowerCase();
      if (tag && !tags.includes(tag)) {
        setTags([...tags, tag]);
        setTagInput('');
      }
    }
  };

  const removeTag = (index) => {
    setTags(tags.filter((_, i) => i !== index));
  };

  const filteredNotes = getFilteredNotes();

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="text-gray-600">⏳ Memuat...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 sticky top-0 z-30 bg-white">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-900">📝 My Blog Notes</h1>
          <button
            onClick={() => {
              setView('create');
              setEditingId(null);
              setTitle('');
              setContentSections([]);
            }}
            className="px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800 transition text-sm font-medium flex items-center gap-2"
          >
            <Plus size={16} /> Baru
          </button>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        {view === 'blog' ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Cari catatan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 text-sm"
                />
              </div>

              {/* Notes List */}
              {filteredNotes.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-500 text-sm">Tidak ada catatan</p>
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <div
                    key={note.id}
                    onClick={() => setSelectedNote(note)}
                    className="bg-gray-50 border border-gray-200 rounded-lg p-5 hover:border-gray-300 hover:shadow-sm transition cursor-pointer group"
                  >
                    <h3 className="text-lg font-bold text-gray-900 group-hover:text-gray-700 break-words">
                      {note.title}
                    </h3>
                    <p className="text-gray-600 text-sm mt-2 break-words line-clamp-2">
                      {getExcerpt(note.sections)}
                    </p>
                    {note.tags && note.tags.length > 0 && (
                      <div className="flex gap-1 mt-3 flex-wrap">
                        {note.tags.slice(0, 2).map((tag, idx) => (
                          <span key={idx} className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded">
                            #{tag}
                          </span>
                        ))}
                        {note.tags.length > 2 && (
                          <span className="text-xs text-gray-500">+{note.tags.length - 2}</span>
                        )}
                      </div>
                    )}
                    <p className="text-gray-400 text-xs mt-3">{formatDate(note.createdAt)}</p>
                  </div>
                ))
              )}
            </div>

            {/* Sidebar - Filters */}
            <div className="lg:col-span-1">
              <div className="bg-gray-50 rounded-lg border border-gray-200 p-4">
                <div className="flex items-center gap-2 mb-4">
                  <Filter size={18} />
                  <h3 className="font-bold text-gray-900">Filter</h3>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-gray-700 uppercase">Tanggal</p>
                  <div className="space-y-2">
                    {[
                      { value: 'all', label: 'Semua' },
                      { value: 'today', label: 'Hari ini' },
                      { value: 'week', label: 'Minggu ini' },
                      { value: 'month', label: 'Bulan ini' }
                    ].map(option => (
                      <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="date"
                          value={option.value}
                          checked={filterDate === option.value}
                          onChange={(e) => setFilterDate(e.target.value)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-gray-600">{option.label}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Tags Filter */}
                {allTags.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-xs font-semibold text-gray-700 uppercase mb-3">Tag</p>
                    <div className="space-y-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="tag"
                          value="all"
                          checked={filterTag === 'all'}
                          onChange={(e) => setFilterTag(e.target.value)}
                          className="w-4 h-4"
                        />
                        <span className="text-sm text-gray-600">Semua Tag</span>
                      </label>
                      {allTags.map(tag => (
                        <label key={tag} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="tag"
                            value={tag}
                            checked={filterTag === tag}
                            onChange={(e) => setFilterTag(e.target.value)}
                            className="w-4 h-4"
                          />
                          <span className="text-sm text-gray-600">#{tag}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Stats */}
                <div className="mt-6 pt-4 border-t border-gray-200">
                  <p className="text-xs font-semibold text-gray-700 uppercase mb-3">Statistik</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total catatan</span>
                      <span className="font-bold text-gray-900">{notes.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Ditampilkan</span>
                      <span className="font-bold text-gray-900">{filteredNotes.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* Create/Edit View */
          <div className="max-w-2xl">
            <button
              onClick={() => {
                setView('blog');
                setEditingId(null);
              }}
              className="flex items-center gap-2 text-gray-600 mb-6 hover:text-gray-900 transition text-sm font-medium"
            >
              <ArrowLeft size={16} /> Kembali
            </button>

            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-6">
                {editingId ? 'Edit Catatan' : 'Buat Catatan Baru'}
              </h2>

              <div className="space-y-4">
                <div>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Judul catatan..."
                    maxLength="100"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-gray-900 focus:ring-1 focus:ring-gray-900 text-sm"
                  />
                  <p className="text-xs text-gray-500 mt-1">{title.length}/100</p>
                </div>

                {/* Tags Input */}
                <div>
                  <label className="text-xs font-semibold text-gray-700 block mb-2">Tag / Kategori</label>
                  <div className="border border-gray-300 rounded-lg p-2 focus-within:border-gray-900 focus-within:ring-1 focus-within:ring-gray-900">
                    <div className="flex flex-wrap gap-2 mb-2">
                      {tags.map((tag, idx) => (
                        <div key={idx} className="bg-gray-900 text-white px-3 py-1 rounded text-xs font-medium flex items-center gap-1">
                          #{tag}
                          <button
                            onClick={() => removeTag(idx)}
                            className="ml-1 hover:text-red-200"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => handleTagInput(e.target.value)}
                      onKeyDown={handleTagKeyDown}
                      placeholder="Ketik tag, tekan Enter atau koma..."
                      className="w-full outline-none text-sm"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Pisahkan dengan koma atau tekan Enter untuk menambah tag</p>
                </div>

                {/* Mode Selector */}
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setInputMode('auto')}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition ${inputMode === 'auto'
                      ? 'bg-blue-100 text-blue-700 border border-blue-500'
                      : 'bg-gray-100 text-gray-600 border border-gray-300'
                      }`}
                  >
                    ⚡ Auto Detect
                  </button>
                  <button
                    onClick={() => setInputMode('manual')}
                    className={`py-2 px-3 rounded-lg text-sm font-medium transition ${inputMode === 'manual'
                      ? 'bg-purple-100 text-purple-700 border border-purple-500'
                      : 'bg-gray-100 text-gray-600 border border-gray-300'
                      }`}
                  >
                    ✏️ Manual
                  </button>
                </div>

                {/* Auto Mode */}
                {inputMode === 'auto' && (
                  <div className="bg-blue-50 border border-blue-200 rounded p-4 space-y-3">
                    <textarea
                      value={autoContent}
                      onChange={(e) => setAutoContent(e.target.value)}
                      placeholder="Paste dokumentasi dengan ```code``` blocks..."
                      className="w-full px-3 py-2 border border-gray-300 rounded text-xs resize-none min-h-32 focus:outline-none focus:border-gray-900"
                    />
                    <button
                      onClick={autoDetectSections}
                      className="w-full px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded hover:bg-blue-700 transition"
                    >
                      Deteksi & Bagi Sections
                    </button>
                  </div>
                )}

                {/* Manual Mode */}
                {inputMode === 'manual' && (
                  <div className="bg-purple-50 border border-purple-200 rounded p-4 space-y-3">
                    <div>
                      <textarea
                        value={manualText}
                        onChange={(e) => setManualText(e.target.value)}
                        placeholder="Teks..."
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs resize-none min-h-24 focus:outline-none focus:border-gray-900"
                      />
                      <button
                        onClick={addManualText}
                        className="mt-2 w-full px-3 py-1.5 bg-gray-200 text-gray-800 text-xs font-medium rounded hover:bg-gray-300 transition"
                      >
                        📝 Tambah Teks
                      </button>
                    </div>

                    <div className="border-t border-purple-300 pt-3">
                      <select
                        value={codeLanguage}
                        onChange={(e) => setCodeLanguage(e.target.value)}
                        className="w-full px-3 py-1 border border-gray-300 rounded text-xs mb-2 focus:outline-none focus:border-gray-900"
                      >
                        <option value="javascript">JavaScript</option>
                        <option value="python">Python</option>
                        <option value="html">HTML</option>
                        <option value="css">CSS</option>
                        <option value="bash">Bash</option>
                      </select>
                      <textarea
                        value={manualCode}
                        onChange={(e) => setManualCode(e.target.value)}
                        placeholder="Kode..."
                        className="w-full px-3 py-2 border border-gray-300 rounded text-xs resize-none min-h-24 font-mono focus:outline-none focus:border-gray-900"
                      />
                      <button
                        onClick={addManualCode}
                        className="mt-2 w-full px-3 py-1.5 bg-gray-900 text-white text-xs font-medium rounded hover:bg-gray-800 transition"
                      >
                        💻 Tambah Kode
                      </button>
                    </div>
                  </div>
                )}

                {/* Sections Preview */}
                {contentSections.length > 0 && (
                  <div className="bg-gray-50 border border-gray-200 rounded p-4 space-y-2">
                    <p className="text-xs font-semibold text-gray-700">Sections ({contentSections.length})</p>
                    {contentSections.map((section, idx) => (
                      <div key={idx} className={`p-2 rounded text-xs flex justify-between items-start ${section.type === 'code' ? 'bg-gray-900 text-gray-300' : 'bg-white border border-gray-200'}`}>
                        <span className="truncate flex-1">{section.type === 'code' ? '💻' : '📝'} {section.content.substring(0, 30)}...</span>
                        <button
                          onClick={() => removeSection(idx)}
                          className="ml-2 text-red-600 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Actions */}
                <div className="flex gap-3 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => {
                      setView('blog');
                      setEditingId(null);
                      setContentSections([]);
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded hover:bg-gray-50 transition"
                  >
                    Batal
                  </button>
                  <button
                    onClick={addNote}
                    disabled={!title.trim() || contentSections.length === 0}
                    className="flex-1 px-4 py-2 bg-gray-900 text-white text-sm font-medium rounded hover:bg-gray-800 transition disabled:opacity-50"
                  >
                    {editingId ? 'Perbarui' : 'Simpan'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {selectedNote && (
        <DetailModal
          note={selectedNote}
          onClose={() => setSelectedNote(null)}
          onEdit={editNote}
          onDelete={deleteNote}
          onCopy={copyNote}
        />
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}