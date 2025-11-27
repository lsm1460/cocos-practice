import { _decorator, Animation, Component } from "cc";
import { HPBar } from "./HPBar";
import { Turn } from "./Turn";
import { SoundCtrl } from "./SoundCtrl";
const { ccclass, property } = _decorator;

enum AnimationOrder {
  idle,
  attack,
  ready,
  guard,
  hit,
  superAttack,
}

@ccclass("Skeleton")
export class Skeleton extends Component {
  @property({
    type: Number,
  })
  public damage: number = 1;

  @property({
    type: Number,
  })
  public superDamage: number = 2;

  @property({
    type: Number,
  })
  public hp: number = 3;

  @property({
    type: HPBar,
  })
  public hpBar: HPBar;

  @property({
    type: Turn,
  })
  private turn: Turn;

  @property({
    type: SoundCtrl,
  })
  private sound: SoundCtrl;

  private skeletonAnimation: Animation;
  public isReady: boolean;
  public isDodging: boolean;
  public isAttack: boolean;
  public isParrying: boolean;

  protected onLoad(): void {
    this.hpBar.setTotalHp(this.hp);

    const animation = this.getComponent(Animation);
    animation.on(Animation.EventType.FINISHED, () => {
      this.initializeState();

      const idleClip = animation.clips[AnimationOrder.idle];

      animation.play(idleClip.name);
    });

    this.skeletonAnimation = animation;
  }

  initializeState() {
    this.isDodging = false;
    this.isAttack = false;
    this.isParrying = false;
    this.isReady = false;
  }

  idle() {
    this.initializeState();

    const idleClip = this.skeletonAnimation.clips[AnimationOrder.idle];

    this.skeletonAnimation.play(idleClip.name);
  }

  ready() {
    this.isReady = true;
    const readyClip = this.skeletonAnimation.clips[AnimationOrder.ready];

    this.skeletonAnimation.play(readyClip.name);
  }

  parrying() {
    this.isParrying = true;

    this.sound.play("attack");
  }

  dodge() {
    if (this.isDodging) {
      return;
    }

    this.isDodging = true;

    const guardClip = this.skeletonAnimation.clips[AnimationOrder.guard];

    this.skeletonAnimation.play(guardClip.name);
  }

  attack() {
    if (this.isAttack) {
      return;
    }

    this.isAttack = true;

    const attackClip = this.skeletonAnimation.clips[AnimationOrder.attack];

    this.skeletonAnimation.play(attackClip.name);
  }

  superAttack() {
    if (this.isAttack) {
      return;
    }

    this.isAttack = true;
    const attackClip = this.skeletonAnimation.clips[AnimationOrder.superAttack];

    return new Promise((resolve) => {
      this.skeletonAnimation.play(attackClip.name);

      setTimeout(() => {
        resolve(0);
      }, attackClip.duration * 1000 + 500);
    });
  }

  hit(_damage: number, _type: "normal" | "super" = "normal") {
    if (this.isDodging) {
      this.turn.changeTurn();
      return;
    }

    if (this.isParrying && _type === "normal") {
      this.turn.changeTurn();
      return true;
    }

    this.hp--;

    const hitClip = this.skeletonAnimation.clips[AnimationOrder.hit];

    this.skeletonAnimation.play(hitClip.name);

    this.hpBar.discountHp(_damage);

    setTimeout(() => {
      this.turn.changeTurn();
    }, hitClip.duration * 1000);
  }

  update(deltaTime: number) {}
}
