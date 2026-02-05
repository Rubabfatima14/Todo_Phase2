
import { Pool } from 'pg';
import { NextResponse } from 'next/server';

// Define the Todo interface
export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  created_at: string;
}

const neonDbConnectionString = process.env.NEON_DB_CONNECTION_STRING || "postgresql://neondb_owner:npg_mdrh05nXWBck@ep-gentle-breeze-ahhqf3uu-pooler.c-3.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require";

const pool = new Pool({
  connectionString: neonDbConnectionString,
});

async function initializeDatabase() {
  try {
    const client = await pool.connect();
    // Enable the uuid-ossp extension for gen_random_uuid() if not already enabled
    await client.query('CREATE EXTENSION IF NOT EXISTS "uuid-ossp";');
    await client.query(`
      CREATE TABLE IF NOT EXISTS todos (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        title TEXT NOT NULL,
        completed BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    client.release();
    console.log('Database table "todos" ensured to exist and uuid-ossp extension enabled.');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Call initializeDatabase once when the module is loaded
initializeDatabase();

export async function GET() {
  try {
    const client = await pool.connect();
    const result = await client.query<Todo>('SELECT * FROM todos ORDER BY created_at DESC');
    client.release();
    return NextResponse.json(result.rows);
  } catch (error) {
    console.error('Error fetching todos:', error);
    return NextResponse.json({ error: 'Error fetching todos' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { title } = await request.json();
    if (!title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const client = await pool.connect();
    const result = await client.query<Todo>(
      'INSERT INTO todos (title) VALUES ($1) RETURNING *',
      [title]
    );
    client.release();
    return NextResponse.json(result.rows[0], { status: 201 });
  } catch (error) {
    console.error('Error adding todo:', error);
    return NextResponse.json({ error: 'Error adding todo' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, completed } = await request.json();
    if (!id || typeof completed !== 'boolean') {
      return NextResponse.json({ error: 'ID and completed status are required' }, { status: 400 });
    }

    const client = await pool.connect();
    const result = await client.query<Todo>(
      'UPDATE todos SET completed = $1 WHERE id = $2 RETURNING *',
      [completed, id]
    );
    client.release();

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }
    return NextResponse.json(result.rows[0]);
  } catch (error) {
    console.error('Error updating todo:', error);
    return NextResponse.json({ error: 'Error updating todo' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'ID is required' }, { status: 400 });
    }

    const client = await pool.connect();
    const result = await client.query<Todo>(
      'DELETE FROM todos WHERE id = $1 RETURNING *',
      [id]
    );
    client.release();

    if (result.rows.length === 0) {
      return NextResponse.json({ error: 'Todo not found' }, { status: 404 });
    }
    return NextResponse.json({ message: 'Todo deleted successfully' });
  } catch (error) {
    console.error('Error deleting todo:', error);
    return NextResponse.json({ error: 'Error deleting todo' }, { status: 500 });
  }
}
