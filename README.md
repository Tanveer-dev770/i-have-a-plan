# City Dash

A complete, browser-based 3D endless runner game inspired by the mechanics of Subway Surfers. Built with HTML5, CSS3, TypeScript, Three.js, and Vite.

## Features
- **3D Gameplay:** Procedurally generated infinite track with moving environment.
- **Responsive Controls:** Playable on Desktop (Keyboard) and Mobile (Touch/Swipe).
- **Core Mechanics:** 3-lanes, jump, slide/duck.
- **Entities:** Coins and obstacles (low, high, full-block).
- **Power-ups:** Coin Magnet, Shield, Speed Boost, 2x Score Multiplier.
- **Progression:** Dynamic difficulty curve (speed increases with distance).
- **UI:** Start screen, in-game HUD, pause menu, and game over screen.
- **Persistence:** High score saved to localStorage.
- **Optimized:** Uses object pooling for procedural track generation.

## Controls

**Desktop**
- `A` / `Left Arrow` - Move Left
- `D` / `Right Arrow` - Move Right
- `W` / `Up Arrow` / `Space` - Jump
- `S` / `Down Arrow` - Slide

**Mobile**
- `Swipe Left` - Move Left
- `Swipe Right` - Move Right
- `Swipe Up` - Jump
- `Swipe Down` - Slide

## Technologies Used
- **TypeScript:** For type-safe game logic.
- **Three.js:** For 3D rendering and scene graph.
- **Vite:** For fast development and bundling.
- **GitHub Actions:** Automated deployment to GitHub Pages.

## Project Structure
- `src/main.ts` - Entry point
- `src/game/Game.ts` - Core game loop and state management
- `src/game/Player.ts` - Player logic, physics, and 3D mesh
- `src/game/TrackGenerator.ts` - Procedural level generation
- `src/game/CollisionSystem.ts` - AABB collision detection
- `src/game/Entities.ts` - Obstacles, coins, and powerups definitions
- `src/game/InputManager.ts` - Keyboard and touch inputs
- `src/ui/UIManager.ts` - HTML overlay manipulation
- `src/styles/main.css` - UI styling

## Development

Install dependencies:
```bash
npm install
```

Start the development server:
```bash
npm run dev
```

Build for production:
```bash
npm run build
```

## GitHub Pages Deployment

This project includes a `.github/workflows/deploy.yml` which automatically builds and deploys the game to GitHub Pages whenever you push to the `main` branch.

**Steps to enable:**
1. Push this repository to GitHub.
2. Go to your repository **Settings** > **Pages**.
3. Under **Build and deployment**, ensure the Source is set to **GitHub Actions**.
4. Push a change to the `main` branch to trigger the action, and your game will be live!

*Note: Vite's `base` path in `vite.config.ts` is configured to `'./'` to allow it to work natively on GitHub Pages under a subpath.*

## Customizing the Game

- **Difficulty (Speed):** Modify `this.baseSpeed` and `this.maxSpeed` in `src/game/Game.ts`.
- **Replacing Assets:** Check `Player.ts` and `Entities.ts` to replace the simple `BoxGeometry`/`CylinderGeometry` with `GLTFLoader` for custom 3D models.
- **Audio:** Placeholder logic is ready in `AudioManager.ts`. You can load and map your `.mp3` / `.wav` files into the `playSound` function.
