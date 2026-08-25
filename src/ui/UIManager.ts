import { GameState } from '../game/GameState';

export class UIManager {
  private menuScreen: HTMLElement;
  private hudScreen: HTMLElement;
  private pauseScreen: HTMLElement;
  private gameOverScreen: HTMLElement;

  private scoreEl: HTMLElement;
  private coinsEl: HTMLElement;
  private goScoreEl: HTMLElement;
  private goCoinsEl: HTMLElement;
  private goBestScoreEl: HTMLElement;
  private menuBestScoreEl: HTMLElement;
  private newBestBadge: HTMLElement;
  private powerupEl: HTMLElement;
  private powerupNameEl: HTMLElement;
  private powerupFillEl: HTMLElement;

  public onPlayClick: () => void = () => {};
  public onPauseClick: () => void = () => {};
  public onResumeClick: () => void = () => {};
  public onRestartClick: () => void = () => {};

  constructor() {
    this.menuScreen = document.getElementById('menu-screen')!;
    this.hudScreen = document.getElementById('hud-screen')!;
    this.pauseScreen = document.getElementById('pause-screen')!;
    this.gameOverScreen = document.getElementById('game-over-screen')!;

    this.scoreEl = document.getElementById('hud-score')!;
    this.coinsEl = document.getElementById('hud-coins')!;
    this.goScoreEl = document.getElementById('go-score')!;
    this.goCoinsEl = document.getElementById('go-coins')!;
    this.goBestScoreEl = document.getElementById('go-best-score')!;
    this.menuBestScoreEl = document.getElementById('menu-best-score')!;
    this.newBestBadge = document.getElementById('new-best-badge')!;
    this.powerupEl = document.getElementById('hud-powerup')!;
    this.powerupNameEl = document.getElementById('powerup-name')!;
    this.powerupFillEl = document.getElementById('powerup-fill')!;

    this.setupEventListeners();
  }

  private setupEventListeners() {
    document.getElementById('btn-play')?.addEventListener('click', () => this.onPlayClick());
    document.getElementById('btn-pause')?.addEventListener('click', () => this.onPauseClick());
    document.getElementById('btn-resume')?.addEventListener('click', () => this.onResumeClick());
    document.getElementById('btn-restart')?.addEventListener('click', () => this.onRestartClick());
    document.getElementById('btn-play-again')?.addEventListener('click', () => this.onRestartClick());
  }

  public updateState(state: GameState) {
    // Hide all
    this.menuScreen.classList.add('hidden');
    this.hudScreen.classList.add('hidden');
    this.pauseScreen.classList.add('hidden');
    this.gameOverScreen.classList.add('hidden');

    switch (state) {
      case GameState.MENU:
        this.menuScreen.classList.remove('hidden');
        break;
      case GameState.PLAYING:
        this.hudScreen.classList.remove('hidden');
        break;
      case GameState.PAUSED:
        this.pauseScreen.classList.remove('hidden');
        this.hudScreen.classList.remove('hidden');
        break;
      case GameState.GAME_OVER:
        this.gameOverScreen.classList.remove('hidden');
        break;
    }
  }

  public updateHUD(score: number, coins: number) {
    this.scoreEl.innerText = Math.floor(score).toString();
    this.coinsEl.innerText = coins.toString();
  }

  public updateGameOver(score: number, coins: number, bestScore: number, isNewBest: boolean) {
    this.goScoreEl.innerText = Math.floor(score).toString();
    this.goCoinsEl.innerText = coins.toString();
    this.goBestScoreEl.innerText = Math.floor(bestScore).toString();
    
    if (isNewBest) {
      this.newBestBadge.classList.remove('hidden');
    } else {
      this.newBestBadge.classList.add('hidden');
    }
  }

  public updateMenuBestScore(bestScore: number) {
    this.menuBestScoreEl.innerText = Math.floor(bestScore).toString();
  }

  public showPowerup(name: string) {
    this.powerupNameEl.innerText = name;
    this.powerupEl.classList.remove('hidden');
  }

  public hidePowerup() {
    this.powerupEl.classList.add('hidden');
  }

  public updatePowerupBar(percentage: number) {
    this.powerupFillEl.style.transform = `scaleX(${Math.max(0, Math.min(1, percentage))})`;
  }
}
