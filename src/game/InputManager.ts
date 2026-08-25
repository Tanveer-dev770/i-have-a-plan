export class InputManager {
  public left: boolean = false;
  public right: boolean = false;
  public jump: boolean = false;
  public slide: boolean = false;
  
  // To prevent continuous triggering, these acts as one-shot flags per press/swipe
  public leftPressed: boolean = false;
  public rightPressed: boolean = false;
  public jumpPressed: boolean = false;
  public slidePressed: boolean = false;

  private touchStartX: number = 0;
  private touchStartY: number = 0;
  private readonly swipeThreshold: number = 30;

  constructor() {
    window.addEventListener('keydown', this.onKeyDown.bind(this));
    window.addEventListener('keyup', this.onKeyUp.bind(this));
    
    // Touch events for mobile
    window.addEventListener('touchstart', this.onTouchStart.bind(this), { passive: false });
    window.addEventListener('touchend', this.onTouchEnd.bind(this), { passive: false });
  }

  public resetFlags() {
    this.leftPressed = false;
    this.rightPressed = false;
    this.jumpPressed = false;
    this.slidePressed = false;
  }

  private onKeyDown(e: KeyboardEvent) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
      if (!this.left) this.leftPressed = true;
      this.left = true;
    }
    if (e.code === 'ArrowRight' || e.code === 'KeyD') {
      if (!this.right) this.rightPressed = true;
      this.right = true;
    }
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') {
      if (!this.jump) this.jumpPressed = true;
      this.jump = true;
    }
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      if (!this.slide) this.slidePressed = true;
      this.slide = true;
    }
  }

  private onKeyUp(e: KeyboardEvent) {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.left = false;
    if (e.code === 'ArrowRight' || e.code === 'KeyD') this.right = false;
    if (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'Space') this.jump = false;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') this.slide = false;
  }

  private onTouchStart(e: TouchEvent) {
    // Only care about the first touch point
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
  }

  private onTouchEnd(e: TouchEvent) {
    if (!e.changedTouches || e.changedTouches.length === 0) return;

    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;

    const diffX = touchEndX - this.touchStartX;
    const diffY = touchEndY - this.touchStartY;

    // Check which axis had the largest swipe
    if (Math.abs(diffX) > Math.abs(diffY)) {
      // Horizontal swipe
      if (Math.abs(diffX) > this.swipeThreshold) {
        if (diffX > 0) {
          this.rightPressed = true;
        } else {
          this.leftPressed = true;
        }
      }
    } else {
      // Vertical swipe
      if (Math.abs(diffY) > this.swipeThreshold) {
        if (diffY > 0) {
          // Swipe down
          this.slidePressed = true;
        } else {
          // Swipe up
          this.jumpPressed = true;
        }
      }
    }
  }
}
