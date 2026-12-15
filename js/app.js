import { createTaskManager } from './tasks.js';

const storage = {
  getItem: (key) => window.localStorage.getItem(key),
  setItem: (key, value) => window.localStorage.setItem(key, value),
};
const manager = createTaskManager(storage);
const form = document.querySelector('#task-form');
const input = document.querySelector('#task-title');
const message = document.querySelector('#form-message');
const list = document.querySelector('#task-list');
const emptyMessage = document.querySelector('#empty-message');
const incompleteCount = document.querySelector('#incomplete-count');

function updateIncompleteCount() {
  const count = manager.getTasks().filter((task) => !task.completed).length;
  incompleteCount.textContent = `${count} incomplete ${count === 1 ? 'task' : 'tasks'}`;
}

function renderTasks() {
  const tasks = manager.getTasks();
  updateIncompleteCount();
  emptyMessage.hidden = tasks.length > 0;
  list.replaceChildren();

  for (const task of tasks) {
    const item = document.createElement('li');
    const label = document.createElement('label');
    const checkbox = document.createElement('input');
    const title = document.createElement('span');
    const deleteButton = document.createElement('button');

    label.className = 'task-label';
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => {
      manager.toggleTask(task.id);
      updateIncompleteCount();
    });
    title.className = 'task-title';
    title.textContent = task.title;
    deleteButton.type = 'button';
    deleteButton.className = 'delete-button';
    deleteButton.textContent = 'Delete';
    deleteButton.setAttribute('aria-label', `Delete task: ${task.title}`);
    deleteButton.addEventListener('click', () => {
      manager.deleteTask(task.id);
      renderTasks();
    });

    label.append(checkbox, title);
    item.append(label, deleteButton);
    list.append(item);
  }
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!manager.addTask(input.value)) {
    message.textContent = 'Enter a task description.';
    input.focus();
    return;
  }

  input.value = '';
  message.textContent = '';
  renderTasks();
  input.focus();
});

renderTasks();
