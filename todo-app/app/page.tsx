'use client';

import React, { useState, useEffect, useCallback } from 'react';
import TodoForm from './components/TodoForm';
import TodoList from './components/TodoList';
import { Todo } from './api/todos/route'; // Assuming the Todo interface is exported from here

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTodos = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/todos');
      if (!res.ok) {
        throw new Error(`Error: ${res.status}`);
      }
      const data: Todo[] = await res.json();
      setTodos(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch todos');
      console.error('Failed to fetch todos:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodos();
  }, [fetchTodos]);

  const handleAddTodo = async (title: string) => {
    try {
      const res = await fetch('/api/todos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ title }),
      });

      if (!res.ok) {
        throw new Error(`Error: ${res.status}`);
      }

      const newTodo: Todo = await res.json();
      setTodos((prevTodos) => [newTodo, ...prevTodos]);
    } catch (err: any) {
      setError(err.message || 'Failed to add todo');
      console.error('Failed to add todo:', err);
    }
  };

  const handleDeleteTodo = async (id: string) => {
    try {
      const res = await fetch(`/api/todos?id=${id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        throw new Error(`Error: ${res.status}`);
      }

      setTodos((prevTodos) => prevTodos.filter((todo) => todo.id !== id));
    } catch (err: any) {
      setError(err.message || 'Failed to delete todo');
      console.error('Failed to delete todo:', err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-xl">
        <h1 className="text-4xl font-extrabold text-gray-900 text-center mb-6">
          Todo App
        </h1>
        <TodoForm onAdd={handleAddTodo} />
        {loading && <p className="text-center text-gray-600 mt-4">Loading todos...</p>}
        {error && <p className="text-center text-red-500 mt-4">Error: {error}</p>}
        {!loading && !error && todos.length === 0 && (
          <p className="text-center text-gray-600 mt-4">No todos yet. Add one above!</p>
        )}
        {!loading && !error && todos.length > 0 && (
          <TodoList
            todos={todos}
            onDelete={handleDeleteTodo}
          />
        )}
      </div>
    </div>
  );
}
