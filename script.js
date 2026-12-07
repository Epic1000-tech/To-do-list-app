(function () {
  'use strict';

  var STORAGE_KEY = 'todo-list-app.tasks';

  var form = document.getElementById('task-form');
  var input = document.getElementById('task-input');
  var listEl = document.getElementById('task-list');
  var emptyEl = document.getElementById('empty');
  var counterEl = document.getElementById('counter');
  var clearBtn = document.getElementById('clear-completed');
  var filterBtns = document.querySelectorAll('.filter');

  var tasks = load();
  var filter = 'all';
  var editingId = null;

  function load() {
    try {
      var data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(data) ? data : [];
    } catch (e) {
      return [];
    }
  }

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); } catch (e) { /* ignore */ }
  }

  function newId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function addTask(text) {
    tasks.push({ id: newId(), text: text, done: false });
    save();
    render();
  }

  function toggleTask(id) {
    tasks.forEach(function (t) { if (t.id === id) t.done = !t.done; });
    save();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter(function (t) { return t.id !== id; });
    save();
    render();
  }

  function updateText(id, text) {
    text = text.trim();
    if (text) {
      tasks.forEach(function (t) { if (t.id === id) t.text = text; });
    }
    editingId = null;
    save();
    render();
  }

  function visibleTasks() {
    return tasks.filter(function (t) {
      if (filter === 'active') return !t.done;
      if (filter === 'completed') return t.done;
      return true;
    });
  }

  function makeButton(label, className, ariaLabel, onClick) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'icon-btn ' + className;
    b.textContent = label;
    b.setAttribute('aria-label', ariaLabel);
    b.addEventListener('click', onClick);
    return b;
  }

  function render() {
    listEl.textContent = '';

    visibleTasks().forEach(function (task) {
      var li = document.createElement('li');
      li.className = 'task' + (task.done ? ' done' : '');

      var checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', 'Mark "' + task.text + '" as complete');
      checkbox.addEventListener('change', function () { toggleTask(task.id); });
      li.appendChild(checkbox);

      if (editingId === task.id) {
        var edit = document.createElement('input');
        edit.type = 'text';
        edit.className = 'edit-input';
        edit.value = task.text;
        edit.maxLength = 200;
        edit.setAttribute('aria-label', 'Edit task');
        edit.addEventListener('keydown', function (e) {
          if (e.key === 'Enter') updateText(task.id, edit.value);
          if (e.key === 'Escape') { editingId = null; render(); }
        });
        edit.addEventListener('blur', function () {
          if (editingId === task.id) updateText(task.id, edit.value);
        });
        li.appendChild(edit);
        listEl.appendChild(li);
        edit.focus();
        edit.select();
        return;
      }

      var text = document.createElement('span');
      text.className = 'text';
      text.textContent = task.text;
      text.addEventListener('dblclick', function () { editingId = task.id; render(); });
      li.appendChild(text);

      li.appendChild(makeButton('Edit', 'edit', 'Edit task', function () {
        editingId = task.id;
        render();
      }));
      li.appendChild(makeButton('Delete', 'delete', 'Delete task', function () {
        deleteTask(task.id);
      }));

      listEl.appendChild(li);
    });

    var remaining = tasks.filter(function (t) { return !t.done; }).length;
    counterEl.textContent = remaining + (remaining === 1 ? ' task left' : ' tasks left');

    var hasCompleted = tasks.some(function (t) { return t.done; });
    clearBtn.hidden = !hasCompleted;

    var shown = visibleTasks().length;
    emptyEl.hidden = shown !== 0;
    if (shown === 0) {
      emptyEl.textContent = tasks.length === 0
        ? 'Nothing here yet. Add a task above.'
        : 'No ' + filter + ' tasks.';
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text) return;
    addTask(text);
    input.value = '';
    input.focus();
  });

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      filter = btn.getAttribute('data-filter');
      filterBtns.forEach(function (b) { b.classList.toggle('active', b === btn); });
      render();
    });
  });

  clearBtn.addEventListener('click', function () {
    tasks = tasks.filter(function (t) { return !t.done; });
    save();
    render();
  });

  render();
})();
