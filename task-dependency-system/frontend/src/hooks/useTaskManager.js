import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';

export function useTaskManager() {
  const [tasks, setTasks] = useState([]);
  const [dependencies, setDependencies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const showSuccess = (message) => {
    setSuccess(message);
    setTimeout(() => setSuccess(null), 3000);
  };

  const showError = (message) => {
    setError(message);
    setTimeout(() => setError(null), 5000);
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [tasksData, depsData] = await Promise.all([
        api.getTasks(),
        api.getDependencies(),
      ]);
      setTasks(tasksData);
      setDependencies(depsData);
      setError(null);
    } catch (err) {
      showError('Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const createTask = async (data) => {
    try {
      setLoading(true);
      await api.createTask(data);
      await fetchData();
      showSuccess('Task created successfully');
      return true;
    } catch (err) {
      showError(parseError(err));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const updateTask = async (id, data) => {
    try {
      setLoading(true);
      await api.updateTask(id, data);
      await fetchData();
      showSuccess('Task updated successfully');
      return true;
    } catch (err) {
      showError(parseError(err));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteTask = async (id) => {
    try {
      setLoading(true);
      await api.deleteTask(id);
      await fetchData();
      showSuccess('Task deleted successfully');
      return true;
    } catch (err) {
      showError(parseError(err));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const createDependency = async (data) => {
    try {
      setLoading(true);
      await api.createDependency(data);
      await fetchData();
      showSuccess('Dependency added successfully');
      return true;
    } catch (err) {
      showError(parseError(err));
      return false;
    } finally {
      setLoading(false);
    }
  };

  const deleteDependency = async (id) => {
    try {
      setLoading(true);
      await api.deleteDependency(id);
      await fetchData();
      showSuccess('Dependency removed successfully');
      return true;
    } catch (err) {
      showError(parseError(err));
      return false;
    } finally {
      setLoading(false);
    }
  };

  return {
    tasks,
    dependencies,
    loading,
    error,
    success,
    createTask,
    updateTask,
    deleteTask,
    createDependency,
    deleteDependency,
    clearError: () => setError(null),
    clearSuccess: () => setSuccess(null),
  };
}

function parseError(err) {
  try {
    const parsed = JSON.parse(err.message);
    if (parsed.non_field_errors) return parsed.non_field_errors.join(', ');
    if (parsed.error) return `${parsed.error} (${parsed.cycle})`;
    if (parsed.name) return `Name: ${parsed.name.join(', ')}`;
    return Object.values(parsed).flat().join(', ');
  } catch {
    return err.message;
  }
}

