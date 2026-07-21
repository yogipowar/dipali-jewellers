# Dipali Jewellers ERP

Premium Jewellery ERP frontend for **Dipali Jewellers** — built with React, Vite, and CSS Modules.

## Tech Stack

- React.js (JavaScript)
- Vite
- React Router DOM
- Lucide React
- CSS Modules (no Tailwind)

## Features (Current Scope)

- Mock authentication login
- Application shell (sidebar + header + content)
- Accounts Management module
  - List with search, type filters, pagination
  - Create / Edit / View account
  - Dynamic fields by account type (Supplier / Karagir / Customer)
  - Opening balance (Gold / Silver / Amount with Dr-Cr)
  - Personal, Bank, and Tax detail tabs with validation

## Getting Started

```bash
cd dipali-jewellers
npm install
npm run dev
```

Open the local URL shown in the terminal (typically `http://localhost:5173`).

### Demo Login

Use any username and password (minimum 4 characters).

## Project Structure

```
src/
  components/
    layout/       # AppLayout, Sidebar, Header
    accounts/     # Accounts module components
    ui/           # Reusable UI primitives
  context/        # Auth & Accounts state
  pages/          # Route-level screens
  routes/         # Router + protected routes
  data/           # Mock data
  constants/      # Shared account constants
  utils/          # Validation & formatters
  styles/         # Design tokens + global CSS
```

## Scripts

| Command        | Description              |
|----------------|--------------------------|
| `npm run dev`  | Start development server |
| `npm run build`| Production build         |
| `npm run preview` | Preview production build |

## Design System

CSS variables live in `src/styles/variables.css` (primary gold `#D4AF37`, ivory background `#F8F7F3`, etc.).
