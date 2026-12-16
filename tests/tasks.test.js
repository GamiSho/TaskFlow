import { describe, expect, it, vi } from 'vitest';
import { createTaskManager, STORAGE_KEY } from '../js/tasks.js';

function createStorage(initial = {}) {
  const data = { ...initial };
  return {
    getItem: vi.fn((key) => data[key] ?? null),
    setItem: vi.fn((key, value) => { data[key] = value; }),
  };
}

function createManager(storage = createStorage()) {
  let nextId = 0;
  return createTaskManager(storage, {
    generateId: () => `task-${++nextId}`,
    now: () => new Date('2026-12-15T10:00:00.000Z'),
  });
}

describe('task management', () => {
  it('adds a valid task with an ID and ISO timestamp', () => {
    const manager = createManager();
    expect(manager.addTask('Example task')).toEqual({
      id: 'task-1', title: 'Example task', createdAt: '2026-12-15T10:00:00.000Z', completed: false,
    });
    expect(manager.getTasks()).toHaveLength(1);
  });

  it('trims leading and trailing whitespace', () => {
    expect(createManager().addTask('  Example task  ').title).toBe('Example task');
  });

  it.each(['', '   \n\t'])('rejects empty or whitespace-only input', (title) => {
    const manager = createManager();
    expect(manager.addTask(title)).toBeNull();
    expect(manager.getTasks()).toEqual([]);
  });

  it('keeps multiple tasks in creation order', () => {
    const manager = createManager();
    manager.addTask('First');
    manager.addTask('Second');
    expect(manager.getTasks().map((task) => task.title)).toEqual(['First', 'Second']);
  });

  it('deletes only the task with the specified ID and persists the deletion', () => {
    const storage = createStorage();
    const manager = createManager(storage);
    const first = manager.addTask('First');
    const second = manager.addTask('Second');
    manager.deleteTask(first.id);
    expect(manager.getTasks()).toEqual([second]);
    expect(JSON.parse(storage.setItem.mock.lastCall[1])).toEqual([second]);
    expect(createManager(storage).getTasks()).toEqual([second]);
  });

  it('leaves other tasks unchanged when deleting an unknown ID', () => {
    const manager = createManager();
    const task = manager.addTask('Keep');
    manager.deleteTask('unknown');
    expect(manager.getTasks()).toEqual([task]);
  });

  it('serializes and restores tasks using the storage key', () => {
    const storage = createStorage();
    const manager = createManager(storage);
    const task = manager.addTask('Persisted');
    expect(storage.setItem).toHaveBeenCalledWith(STORAGE_KEY, JSON.stringify([task]));
    expect(createManager(storage).getTasks()).toEqual([task]);
  });

  it('toggles completion for only the selected task and persists both states', () => {
    const storage = createStorage();
    const manager = createManager(storage);
    const first = manager.addTask('First');
    const second = manager.addTask('Second');
    manager.toggleTask(first.id);
    expect(manager.getTasks()).toEqual([{ ...first, completed: true }, second]);
    expect(createManager(storage).getTasks()).toEqual([{ ...first, completed: true }, second]);
    manager.toggleTask(first.id);
    expect(createManager(storage).getTasks()).toEqual([first, second]);
    manager.toggleTask('unknown');
    expect(manager.getTasks()).toEqual([first, second]);
  });

  it('restores legacy and invalid completion values as incomplete', () => {
    const legacy = { id: '1', title: 'Legacy', createdAt: '2026-12-15T10:00:00.000Z' };
    const invalid = { ...legacy, id: '2', completed: 'true' };
    const storage = createStorage({ [STORAGE_KEY]: JSON.stringify([legacy, invalid]) });
    expect(createManager(storage).getTasks()).toEqual([
      { ...legacy, completed: false }, { ...invalid, completed: false },
    ]);
  });

  it.each(['{invalid', 'null', '{}', '42'])('handles invalid stored data: %s', (value) => {
    expect(createManager(createStorage({ [STORAGE_KEY]: value })).getTasks()).toEqual([]);
  });

  it('ignores malformed task entries and preserves valid entries', () => {
    const valid = { id: '1', title: 'Valid', createdAt: '2026-12-15T10:00:00.000Z' };
    const storage = createStorage({ [STORAGE_KEY]: JSON.stringify([null, {}, valid]) });
    expect(createManager(storage).getTasks()).toEqual([{ ...valid, completed: false }]);
  });

  it('starts empty when storage has no data', () => {
    expect(createManager().getTasks()).toEqual([]);
  });

  it('remains usable when storage access fails', () => {
    const storage = {
      getItem: () => { throw new Error('unavailable'); },
      setItem: () => { throw new Error('unavailable'); },
    };
    const manager = createManager(storage);
    const task = manager.addTask('Session only');
    expect(manager.getTasks()).toEqual([task]);
    manager.toggleTask(task.id);
    expect(manager.getTasks()).toEqual([{ ...task, completed: true }]);
    manager.deleteTask(task.id);
    expect(manager.getTasks()).toEqual([]);
  });
});
