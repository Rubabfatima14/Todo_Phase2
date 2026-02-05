'use client';

import React from 'react';
import TodoItem from './TodoItem';
import { Todo } from '../api/todos/route'; // Assuming the Todo interface is exported from here

interface TodoListProps {
  todos: Todo[];
  onDelete: (id: string) => Promise<void>;
}

const TodoList: React.FC<TodoListProps> = ({ todos, onDelete }) => {
  return (
    <ul className="mt-4">
      {todos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
};

export default TodoList;
