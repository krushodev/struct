# Struct

**Struct** is a visual Entity-Relationship Diagram (ERD) editor for SQL databases, built entirely in the browser. Design your schema interactively by dragging tables on a canvas, define columns, establish relationships, and get SQL generated in real-time.

## Features

- **Interactive Canvas** — Drag, connect, and organize tables visually with zoom, snap-to-grid, and minimap.
- **Multiple SQL Dialects** — Generate code for **PostgreSQL**, **MySQL**, **SQLite**, and **SQL Server** with a single click.
- **Live SQL Preview** — Side panel showing DDL generated in real-time while you edit the schema.
- **Table Editor** — Sidebar to create/edit tables, columns (PK, FK, NOT NULL, UNIQUE, DEFAULT) and dialect-specific data types.
- **Relationships** — Support for **one-to-one**, **one-to-many**, and **many-to-many** relationships with automatically generated foreign keys.
- **Export** — Download your schema as `.sql` file, **PNG** (2x) image, or **SVG**.
- **Dark/Light Theme** — Toggle between dark and light mode with one click.
- **Local Persistence** — State automatically saved to `localStorage`; your work persists between sessions.
- **Responsive** — Adaptive sidebar with mobile overlay and full-screen SQL panel on small screens.

## Tech Stack

| Layer      | Technology                   |
| ---------- | ---------------------------- |
| Framework  | React 19 + TypeScript        |
| Bundler    | Vite 8                       |
| Styling    | Tailwind CSS 4               |
| Canvas     | React Flow (`@xyflow/react`) |
| State      | Zustand                      |
| Animations | GSAP                         |
| Export     | html-to-image                |
| Icons      | Lucide React                 |

## Quick Start

```bash
# Clone the repository
git clone https://github.com/your-username/struct.git
cd struct

# Install dependencies
bun install
# or: npm install / pnpm install

# Start development server
bun dev
# or: npm run dev
```

The application will be available at `http://localhost:5173`.

## Scripts

| Command           | Description                                      |
| ----------------- | ------------------------------------------------ |
| `bun dev`         | Start development server with HMR                |
| `bun run build`   | Compile TypeScript and generate production build |
| `bun run preview` | Preview production build locally                 |
| `bun run lint`    | Run ESLint on the project                        |

## Project Structure

```
src/
├── components/
│   ├── Canvas/          # SchemaCanvas and TableNode (React Flow nodes)
│   ├── Sidebar/         # Sidebar and TableEditor
│   └── UI/              # Toolbar, SqlPreview, RelationshipModal
├── store/
│   └── useSchemaStore   # Global state with Zustand + auto-save
├── types/               # TypeScript types (Table, Column, Relation, SqlDialect)
├── utils/
│   ├── sqlGenerators    # DDL generators by dialect (Strategy Pattern)
│   └── exportUtils      # Export to SQL, PNG and SVG
├── App.tsx
├── main.tsx
└── index.css            # Theme and global styles
```

