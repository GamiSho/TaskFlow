export const STORAGE_KEY = 'taskflow.tasks';

function isTask(value) {
  return value !== null && typeof value === 'object'
    && typeof value.id === 'string' && value.id.length > 0
    && typeof value.title === 'string' && value.title.trim().length > 0
    && typeof value.createdAt === 'string'
    && !Number.isNaN(Date.parse(value.createdAt));
}

export function createTaskManager(storage, {
  generateId = () => crypto.randomUUID(),
  now = () => new Date(),
} = {}) {
  let tasks = [];

  try {
    const stored = JSON.parse(storage.getItem(STORAGE_KEY) ?? '[]');
    if (Array.isArray(stored)) {
      tasks = stored.filter(isTask).map(({ id, title, createdAt, completed }) => ({
        id, title, createdAt, completed: completed === true,
      }));
    }
  } catch {
    // Unavailable storage or invalid JSON starts with an empty list.
  }

  function save() {
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Keep the current session usable if storage is unavailable or full.
    }
  }

  return {
    getTasks() {
      return tasks.map((task) => ({ ...task }));
    },
    addTask(title) {
      if (typeof title !== 'string' || !title.trim()) return null;

      const task = {
        id: generateId(),
        title: title.trim(),
        createdAt: now().toISOString(),
        completed: false,
      };
      tasks.push(task);
      save();
      return { ...task };
    },
    deleteTask(id) {
      tasks = tasks.filter((task) => task.id !== id);
      save();
    },
    toggleTask(id) {
      const task = tasks.find((item) => item.id === id);
      if (!task) return;
      task.completed = !task.completed;
      save();
    },
  };
}
