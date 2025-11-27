import {
  Component,
  EventTouch,
  Input,
  Node,
  Vec2,
  _decorator,
  input,
} from "cc";
import { Enemy } from "./Enemy";
import { Goblin } from "./Goblin";
import { Skeleton } from "./Skeleton";
import { Turn } from "./Turn";
import { ArrowInput } from "./ArrowInput";
const { ccclass, property } = _decorator;

@ccclass("GameCtrl")
export class GameCtrl extends Component {
  @property({
    type: Skeleton,
  })
  public skeleton: Skeleton;

  @property({
    type: Turn,
  })
  public turn: Turn;

  @property({
    type: ArrowInput,
  })
  public arrowInput: ArrowInput;

  @property({
    type: Goblin,
  })
  public goblin: Goblin;

  private enemy: Enemy;

  private _touchStartPos = new Vec2();
  private _swipeMinLength = 200;
  private isPlayerChange = false;

  private touchStart = (e: EventTouch): void => {
    this._touchStartPos = e.getLocation();

    if (this.turn.isPlayerTurn) {
      this.skeleton.ready();
      !this.enemy.isGroggy && this.enemy.readyDodge();
    } else {
      // player guard
    }
  };

  private touchEnd = (e: EventTouch): void => {
    if (!this._touchStartPos) {
      return;
    }

    const start = this._touchStartPos;
    const end = e.getLocation();
    this._touchStartPos = null;

    // get the length and direction of the swipe
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const length = Math.sqrt(dx * dx + dy * dy);
    const isVerticalSwipe = Math.abs(dy) > Math.abs(dx);

    if (this.turn.isPlayerTurn) {
      if (!this.enemy.isGroggy && length < this._swipeMinLength) {
        // hold release..
        // back to idle
        this.skeleton.idle();
        this.enemy.idle();
        return;
      }
      console.log("this.enemy.isGroggy", this.enemy.isGroggy);
      if (this.enemy.isGroggy) {
        let isSuperFlag = false;

        if (isVerticalSwipe) {
          const isUp = dy > 0;
          isSuperFlag = this.arrowInput.set(isUp ? "up" : "down");
        } else {
          const isRight = dx > 0;
          isSuperFlag = this.arrowInput.set(isRight ? "right" : "left");
        }

        console.log("isSuperFlag", isSuperFlag);
        if (isSuperFlag) {
          this.handleSuperAttack();
        }
      } else {
        this.handleAttack();
      }
    } else {
      // enemy turn
      if (length < this._swipeMinLength) {
        console.log("parry...");
        // player parrying
        // play player attack motion
        this.skeleton.attack();
      } else {
        // player dodge
        this.skeleton.dodge();
      }
    }
  };

  async handleSuperAttack() {
    await this.skeleton.superAttack();

    this.enemy.hit(this.skeleton.superDamage);
  }

  handleAttack() {
    this.skeleton.attack();

    this.enemy.hit(this.skeleton.damage);
  }

  initListener() {
    input.on(Input.EventType.MOUSE_MOVE, () => {}, this);
    // this.node.on(Node.EventType.MOUSE_MOVE, () => {});
    this.node.on(Node.EventType.TOUCH_START, this.touchStart);
    this.node.on(Node.EventType.TOUCH_END, this.touchEnd);
    this.node.on(Node.EventType.TOUCH_CANCEL, this.touchEnd);
  }

  startStage() {
    this.enemy = this.goblin;
    this.initListener();
  }

  onLoad() {
    this.startStage();
  }

  showSuperAttackModal() {
    if (this.isPlayerChange) {
      return;
    }

    this.isPlayerChange = true;

    this.arrowInput.show();
  }

  update(deltaTime: number) {
    if (this.turn.isPlayerTurn && this.enemy.isGroggy) {
      this.showSuperAttackModal();
    } else {
      if (this.isPlayerChange) {
        this.isPlayerChange = false;

        this.arrowInput.close();
      }
    }
  }
}
