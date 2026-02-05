'use client';

import React from 'react';
import { Todo } from '../api/todos/route'; // Assuming the Todo interface is exported from here
import {useState} from 'react'
interface TodoItemProps {
  todo: Todo;
  onDelete: (id: string) => Promise<void>;
}

const TodoItem: React.FC<TodoItemProps> = ({ todo, onDelete }) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);
    await onDelete(todo.id);
    setIsDeleting(false);
  };

  return (
    <li className="flex items-center justify-between p-3 bg-white rounded shadow-sm mb-2">
      <span className={`flex-grow text-lg ${todo.completed ? 'line-through text-gray-500' : 'text-gray-900'}`}>
        {todo.title}
      </span>
      <div className="flex space-x-2">
        <button
          onClick={handleDelete}
          className="px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50"
          disabled={isDeleting}
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </li>
  );
};

export default TodoItem;
