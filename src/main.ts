import './styles/main.css';
import { Game } from './game/Game';

// Ensure the page is fully loaded before initializing
window.addEventListener('load', () => {
  new Game();
});
