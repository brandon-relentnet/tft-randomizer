# Project Overview: TFT: The Randomizer's Will

This is a client-side web application designed to help Teamfight Tactics (TFT) players randomize their champion choices. Users can "roll" for a new champion, and then mark that champion as either "safe" (on cooldown) if they place in the Top 4, or "permanently banned" if they place in the Bottom 4. The application persists its game state (banned and cooldown champion lists, as well as the current target) using the browser's `localStorage`.

## Technologies Used

*   **TypeScript**: For type-safe JavaScript development.
*   **Vite**: A fast build tool and development server.
*   **Tailwind CSS (v4)**: A utility-first CSS framework for rapid UI development.
*   **HTML**: For the application's structure.
*   **JavaScript**: Core logic and DOM manipulation.

## Architecture

The project is structured as a single-page, front-end-only application.
*   `index.html`: The main entry point and structural layout.
*   `src/main.ts`: Contains the core application logic, including state management, DOM interactions, event listeners, and the randomization algorithm.
*   `src/data/champions.ts`: Stores the data for all TFT champions, including their ID, name, cost, and associated image file. (Note: This list is currently incomplete and needs to be expanded).
*   `src/style.css`: Provides custom styling, complementing Tailwind CSS.
*   `vite.config.ts`: Configuration for Vite, including Tailwind CSS integration.

## Building and Running

This project uses Node.js and npm (or yarn) for dependency management and scripting.

### 1. Install Dependencies

```bash
npm install
```

### 2. Run the Development Server

To start a local development server with hot-reloading:

```bash
npm run dev
```

This will typically open the application in your browser at `http://localhost:5173` (or a similar address).

### 3. Build for Production

To compile the application for production deployment:

```bash
npm run build
```

This command will output the production-ready static files into the `dist/` directory.

### 4. Preview Production Build

To locally preview the production build:

```bash
npm run preview
```

## Development Conventions

*   **Language**: All new features and bug fixes should be implemented using TypeScript to leverage its type-checking benefits.
*   **Styling**: Prefer Tailwind CSS utility classes for styling. `src/style.css` can be used for global styles or specific components where utility classes are not sufficient.
*   **State Persistence**: The application uses `localStorage` for persisting game state. New persistent data should follow the existing pattern using unique keys (e.g., `LS_NEW_KEY`).
*   **Champion Data**: The `src/data/champions.ts` file should be updated to include a comprehensive list of all TFT champions. Each champion object requires an `id`, `name`, `cost`, and `image` property.
*   **Image Assets**: Champion images are expected to be located in the `public/champions/` directory and referenced by their filename in `src/data/champions.ts`.
