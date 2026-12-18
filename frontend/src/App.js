
import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import './App.css';

const API_URL =
  process.env.REACT_APP_API_URL || '/api/task';


function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const fetchTasks = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get(API_URL);
      setTasks(response.data);
    } catch (err) {
      setError('Unable to load tasks. Check your backend connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    try {
      setSaving(true);
      setError('');
      const response = await axios.post(API_URL, {
        title: title.trim()
      });
      setTasks(previous => [response.data, ...previous]);
      setTitle('');
    } catch (err) {
      setError('Could not add task. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (task) => {
    const completed = !task.completed;

    // Update the UI immediately, then save to MongoDB.
    setTasks(previous =>
      previous.map(item =>
        item._id === task._id ? { ...item, completed } : item
      )
    );

    try {
      await axios.put(`${API_URL}/${task._id}`, { completed });
    } catch (err) {
      setTasks(previous =>
        previous.map(item =>
          item._id === task._id ? { ...item, completed: task.completed } : item
        )
      );
      setError('Could not update task status. Please try again.');
    }
  };

  const deleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;

    try {
      await axios.delete(`${API_URL}/${id}`);
      setTasks(previous => previous.filter(task => task._id !== id));
    } catch (err) {
      setError('Could not delete this task.');
    }
  };

  const startEditing = (task) => {
    setEditingId(task._id);
    setEditTitle(task.title);
  };

  const saveEdit = async (id) => {
    if (!editTitle.trim()) {
      setError('Task title cannot be empty.');
      return;
    }

    try {
      const response = await axios.put(`${API_URL}/${id}`, {
        title: editTitle.trim()
      });

      setTasks(previous =>
        previous.map(task => task._id === id ? response.data : task)
      );
      setEditingId(null);
      setEditTitle('');
      setError('');
    } catch (err) {
      setError('Could not update task title.');
    }
  };

  const completedCount = tasks.filter(task => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const filteredTasks = useMemo(() => {
    return tasks.filter(task => {
      const matchesSearch = task.title
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesFilter =
        filter === 'all' ||
        (filter === 'pending' && !task.completed) ||
        (filter === 'completed' && task.completed);

      return matchesSearch && matchesFilter;
    });
  }, [tasks, search, filter]);

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✓</div>
          <span>TaskFlow</span>
        </div>

        <p className="nav-label">WORKSPACE</p>

        <nav className="navigation">
          <a href="#dashboard" className="nav-item active">
            <span>▦</span> Dashboard
          </a>
          <a href="#tasks" className="nav-item">
            <span>☑</span> My Tasks
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="profile">
            <div className="avatar">S</div>
            <div>
              <strong>My Workspace</strong>
              <small>Personal account</small>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Workspace / Dashboard</span>
            <h1>Dashboard</h1>
          </div>
          <div className="date-display">📅 {today}</div>
        </header>

        <section className="welcome-section">
          <div>
            <span className="eyebrow">YOUR PRODUCTIVITY SPACE</span>
            <h2>Good to see you! 👋</h2>
            <p>Organize your day, focus on what matters, and get things done.</p>
          </div>
          <div className="welcome-decoration">✦</div>
        </section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple">▤</div>
            <div>
              <p>Total Tasks</p>
              <h3>{tasks.length}</h3>
              <small>All tasks in your workspace</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green">✓</div>
            <div>
              <p>Completed</p>
              <h3>{completedCount}</h3>
              <small>Tasks you've finished</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon orange">◷</div>
            <div>
              <p>Pending</p>
              <h3>{pendingCount}</h3>
              <small>Tasks still to do</small>
            </div>
          </div>
        </section>

        <section className="progress-card">
          <div className="progress-heading">
            <div>
              <span className="eyebrow">YOUR PROGRESS</span>
              <h3>Productivity overview</h3>
            </div>
            <strong>{progress}%</strong>
          </div>
          <div
            className="progress-track"
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p>{completedCount} of {tasks.length} tasks completed</p>
        </section>

        <section className="task-section" id="tasks">
          <div className="section-heading">
            <div>
              <span className="eyebrow">STAY ORGANIZED</span>
              <h2>Your Tasks</h2>
              <p>Manage everything you need to get done.</p>
            </div>
            <span className="task-count">
              {filteredTasks.length} shown
            </span>
          </div>

          <form className="add-task-form" onSubmit={addTask}>
            <span className="input-icon">✎</span>
            <input
              type="text"
              placeholder="What needs to be done?"
              value={title}
              onChange={e => setTitle(e.target.value)}
              maxLength={120}
              aria-label="New task title"
            />
            <button
              type="submit"
              className="add-button"
              disabled={saving || !title.trim()}
            >
              {saving ? 'Adding...' : '+ Add Task'}
            </button>
          </form>

          <div className="task-toolbar">
            <div className="search-box">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search your tasks..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                aria-label="Search tasks"
              />
            </div>

            <button className="refresh-button" onClick={fetchTasks}>
              ↻ Refresh
            </button>
          </div>

          <div className="filter-tabs">
            {['all', 'pending', 'completed'].map(value => (
              <button
                key={value}
                className={`filter-tab ${filter === value ? 'selected' : ''}`}
                onClick={() => setFilter(value)}
              >
                {value.charAt(0).toUpperCase() + value.slice(1)}
                <span>
                  {value === 'all'
                    ? tasks.length
                    : value === 'pending'
                    ? pendingCount
                    : completedCount}
                </span>
              </button>
            ))}
          </div>

          {error && (
            <div className="error-message" role="alert">
              ⚠ {error}
              <button onClick={() => setError('')} aria-label="Dismiss error">
                ×
              </button>
            </div>
          )}

          <div className="task-list">
            {loading ? (
              <div className="empty-state">
                <div className="loader" />
                <h3>Loading your tasks...</h3>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">✓</div>
                <h3>
                  {search
                    ? 'No matching tasks'
                    : filter === 'completed'
                    ? 'No completed tasks yet'
                    : filter === 'pending'
                    ? 'No pending tasks'
                    : 'Your workspace is clear!'}
                </h3>
                <p>
                  {search
                    ? 'Try another search keyword.'
                    : 'Add a task above to get started.'}
                </p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div
                  className={`task-card ${task.completed ? 'task-completed' : ''}`}
                  key={task._id}
                >
                  <div className="task-leading">
                    <input
                      className="task-checkbox"
                      type="checkbox"
                      checked={Boolean(task.completed)}
                      onChange={() => toggleTask(task)}
                      aria-label={`Mark ${task.title} as ${
                        task.completed ? 'pending' : 'completed'
                      }`}
                    />

                    <div className="task-info">
                      {editingId === task._id ? (
                        <form
                          className="edit-form"
                          onSubmit={e => {
                            e.preventDefault();
                            saveEdit(task._id);
                          }}
                        >
                          <input
                            value={editTitle}
                            onChange={e => setEditTitle(e.target.value)}
                            autoFocus
                            maxLength={120}
                          />
                          <button type="submit" className="save-button">
                            Save
                          </button>
                          <button
                            type="button"
                            className="cancel-button"
                            onClick={() => setEditingId(null)}
                          >
                            Cancel
                          </button>
                        </form>
                      ) : (
                        <>
                          <h3>{task.title}</h3>
                          <span>Personal task</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="task-actions">
                    <span className={`status-label ${
                      task.completed ? 'done' : 'active-status'
                    }`}>
                      {task.completed ? 'Completed' : 'Pending'}
                    </span>

                    {editingId !== task._id && (
                      <>
                        <button
                          className="edit-button"
                          onClick={() => startEditing(task)}
                          title="Edit task"
                          aria-label={`Edit ${task.title}`}
                        >
                          ✎
                        </button>
                        <button
                          className="delete-button"
                          onClick={() => deleteTask(task._id)}
                          title="Delete task"
                          aria-label={`Delete ${task.title}`}
                        >
                          🗑
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          <footer className="task-footer">
            Showing {filteredTasks.length} of {tasks.length} tasks
          </footer>
        </section>

        <footer className="main-footer">
          Made for better productivity <span>♥</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
