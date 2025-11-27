import { Animation, Component, _decorator } from "cc";
import _ from "lodash";
import { HPBar } from "./HPBar";
import { Skeleton } from "./Skeleton";
import { Turn } from "./Turn";
import { PostureBar } from "./PostureBar";
import { SoundCtrl } from "./SoundCtrl";
const { ccclass, property } = _decorator;

enum AnimationOrder {
  idle,
  attack,
  readyAttack,
  dodge,
  readyDodge,
  hit,
  groggy,
  superAttack,
}

type TimeArray = { start: number; end: number; pattern: string }[][];

export class Enemy extends Component {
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
    type: Skeleton,
  })
  public skeleton: Skeleton;

  @property({
    type: HPBar,
  })
  public hpBar: HPBar;

  @property({
    type: Turn,
  })
  private turn: Turn;

  @property({
    type: Number,
  })
  public posture: number = 2;
  @property({
    type: PostureBar,
  })
  public postureBar: PostureBar;

  @property({
    type: SoundCtrl,
  })
  private sound: SoundCtrl;

  @property({
    type: String,
    tooltip: `1 is dodgex
        0 is stay
        and pattern is looped
        , is make pattern group
    `,
    group: "defense",
  })
  public defensePattern: String = "100100";

  @property({
    type: Number,
    group: "defense",
  })
  public defenseDodgeStepMs: number = 300;

  @property({
    type: Number,
    group: "defense",
  })
  public defenseStayStepMs: number = 300;

  @property({
    type: String,
    tooltip: `0 is stay
        1 is ready
        2 is attack
        3 is super attack if it has
        , is make pattern group
        attack or super attack is must be end of offense pattern
    `,
    group: "offense",
  })
  public offensePattern: String = "000100012";

  @property({
    type: Number,
    group: "offense",
  })
  public offenseStayStepMs: number = 300;

  @property({
    type: Number,
    group: "offense",
  })
  public offenseReadyStepMs: number = 300;

  public isDodging: boolean;
  public isAttack: boolean; // can both defense or dodge
  public isAttackFlag: boolean; // can both defense or dodge
  public isSuperAttack: boolean; // cant defense only dodge
  public isGroggy = false;

  private isIdle = true;
  private isGroggyFlag = false;
  private isDodgeReady = false;
  private isAttackReady = false;
  private enemyAnimation: Animation;

  private offensePatternArray: string[][];
  private offenseTimeArray: TimeArray;
  private defensePatternArray: string[][];
  private defenseTimeArray: TimeArray;

  private postureGauge = 0;

  initializeState() {
    console.log("init..");
    this.isIdle = true;

    this.isDodgeReady = false;
    this.isDodging = false;
    this.isAttackReady = false;
    this.isAttack = false;
    this.isSuperAttack = false;

    this.isGroggy = false;
    this.isGroggyFlag = false;
  }

  protected onLoad(): void {
    this.hpBar.setTotalHp(this.hp);
    this.postureBar.setTotalPosture(this.posture);

    const animation = this.getComponent(Animation);
    animation.on(Animation.EventType.FINISHED, () => {
      const idleClip = animation.clips[AnimationOrder.idle];

      animation.play(idleClip.name);

      this.initializeState();
    });

    this.enemyAnimation = animation;

    this.offensePatternArray = this.offensePattern
      .split(",")
      .map((_item) => _item.split("")); // 000100012

    this.offenseTimeArray = this.offensePatternArray.map((_pattern) =>
      _pattern.reduce((_acc, _cur, _index) => {
        const _action = { pattern: _cur };

        const _curMs =
          _cur === "0"
            ? this.offenseStayStepMs
            : _cur === "1"
            ? this.offenseReadyStepMs
            : 5000;

        if (_acc.length > 0) {
          const start = _acc[_index - 1].end;
          const end = start + _curMs;

          return [..._acc, { ..._action, start, end }];
        } else {
          const start = 0;
          if (_cur === "0") {
            return [{ ..._action, start, end: this.offenseStayStepMs }];
          } else if (_cur === "1") {
            return [{ ..._action, start, end: this.offenseReadyStepMs }];
          } else {
            return [{ ..._action, start, end: 0 }];
          }
        }
      }, [] as TimeArray[number])
    );

    this.defensePatternArray = this.defensePattern
      .split(",")
      .map((_item) => _item.split("")); // 100100

    this.defenseTimeArray = this.defensePatternArray.map((_pattern) =>
      _pattern.reduce((_acc, _cur, _index) => {
        const _action = { pattern: _cur };

        const _curMs =
          _cur === "0"
            ? this.defenseStayStepMs
            : _cur === "1"
            ? this.defenseDodgeStepMs
            : 0;

        if (_acc.length > 0) {
          const start = _acc[_index - 1].end;
          const end = start + _curMs;

          return [..._acc, { ..._action, start, end }];
        } else {
          const start = 0;
          if (_cur === "0") {
            return [{ ..._action, start, end: this.defenseStayStepMs }];
          } else if (_cur === "1") {
            return [{ ..._action, start, end: this.defenseDodgeStepMs }];
          } else {
            return [{ ..._action, start, end: 0 }];
          }
        }
      }, [] as TimeArray[number])
    );
  }

  hit(_damage: number) {
    if (this.isDodging) {
      this.turn.changeTurn();
      return;
    }

    this.hp--;

    const hitClip = this.enemyAnimation.clips[AnimationOrder.hit];

    this.enemyAnimation.play(hitClip.name);

    this.hpBar.discountHp(_damage);

    setTimeout(() => {
      this.turn.changeTurn();
    }, hitClip.duration * 1000);
  }

  readyAttack() {
    this.isIdle = false;
    this.isAttackReady = true;

    const readyAttackClip =
      this.enemyAnimation.clips[AnimationOrder.readyAttack];

    this.enemyAnimation.play(readyAttackClip.name);
  }

  groggy() {
    if (this.isGroggyFlag) {
      return;
    }

    this.isGroggyFlag = true;

    const groggyClip = this.enemyAnimation.clips[AnimationOrder.groggy];

    this.enemyAnimation.play(groggyClip.name);
  }

  attackEvent() {
    this.sound.play("attack");
    this.isAttack = true;

    const _isParrying = this.skeleton.hit(this.damage);

    if (_isParrying) {
      // gauge up...!
      this.postureGauge++;
      if (this.postureGauge === this.posture) {
        // is groggy
        this.isGroggy = true;
        console.log("is groggy..!");
        // reset posture
        this.postureGauge = 0;
      }

      this.postureBar.discountPosture(this.postureGauge);
    }
  }

  attack() {
    if (this.isAttackFlag) {
      return;
    }

    this.isIdle = false;
    this.isAttackFlag = true;
    const attackClip = this.enemyAnimation.clips[AnimationOrder.attack];

    this.enemyAnimation.play(attackClip.name);
  }

  superAttack() {
    this.isIdle = false;
    this.isSuperAttack = true;
    const attackClip = this.enemyAnimation.clips[AnimationOrder.superAttack];

    this.enemyAnimation.play(attackClip.name);

    this.skeleton.hit(this.superDamage, "super");
  }

  readyDodge() {
    this.isIdle = false;
    this.isDodgeReady = true;
    this.isDodging = false;
    const readyDodgeClip = this.enemyAnimation.clips[AnimationOrder.readyDodge];

    this.enemyAnimation.play(readyDodgeClip.name);
  }

  dodge() {
    this.isIdle = false;
    this.isDodgeReady = false;
    this.isDodging = true;

    const dodgeClip = this.enemyAnimation.clips[AnimationOrder.dodge];

    this.enemyAnimation.play(dodgeClip.name);
  }

  idle() {
    this.initializeState();

    const idleClip = this.enemyAnimation.clips[AnimationOrder.idle];

    this.enemyAnimation.play(idleClip.name);
  }

  private defenseStartTime: number | null = null;
  private defenseTimeDelta = 0;
  private nowDefenseIndex = 0;
  private offenseStartTime: number | null = null;
  private offenseTimeDelta = 0;
  private nowOffenseIndex = 0;

  getNow(_timeDelta: number, _startTime: number) {
    return (_timeDelta - _startTime) * 1000;
  }

  doDefense(deltaTime: number, _isReadyDefense) {
    const initDefenseTime = () => {
      this.defenseStartTime = new Date().getTime();
      this.defenseTimeDelta = this.defenseStartTime;
      this.offenseStartTime = null;
    };

    const findDefenseAction = (_now: number) =>
      this.defenseTimeArray[this.nowDefenseIndex].find(
        (_item) => _now >= _item.start && _now < _item.end
      );

    if (this.defenseStartTime === null) {
      // reset when start defense
      initDefenseTime();

      const nowPattern = _.sample(this.defensePatternArray);
      this.nowDefenseIndex = this.defensePatternArray.indexOf(nowPattern);
    }

    // if enemy is groggy, play groggy animation after init defense time
    if (this.isGroggy) {
      this.groggy();
      return;
    }

    if (!_isReadyDefense) {
      return;
    }

    this.defenseTimeDelta = this.defenseTimeDelta + deltaTime;

    let now = this.getNow(this.defenseTimeDelta, this.defenseStartTime);

    let action = findDefenseAction(now);

    if (!action) {
      initDefenseTime();

      now = this.getNow(this.defenseTimeDelta, this.defenseStartTime);

      action = findDefenseAction(now);
    }

    if (action.pattern === "0") {
      !this.isDodgeReady && this.readyDodge();
    } else {
      !this.isDodging && this.dodge();
    }
  }

  doOffense(deltaTime: number) {
    const initOffenseTime = () => {
      this.isAttackFlag = false;
      this.offenseStartTime = new Date().getTime();
      this.offenseTimeDelta = this.offenseStartTime;
      this.defenseStartTime = null;
    };

    const findOffenseAction = (_now: number) =>
      this.offenseTimeArray[this.nowOffenseIndex].find(
        (_item) => _now >= _item.start && _now < _item.end
      );

    if (this.offenseStartTime === null) {
      // reset when start offense
      initOffenseTime();

      const nowPattern = _.sample(this.offensePatternArray);
      this.nowOffenseIndex = this.offensePatternArray.indexOf(nowPattern);
    }

    this.offenseTimeDelta = this.offenseTimeDelta + deltaTime;

    let now = this.getNow(this.offenseTimeDelta, this.offenseStartTime);

    let action = findOffenseAction(now);

    if (!action) {
      initOffenseTime();

      now = this.getNow(this.offenseTimeDelta, this.offenseStartTime);

      action = findOffenseAction(now);
    }

    if (action.pattern === "0") {
      !this.isIdle && this.idle();
    } else if (action.pattern === "1") {
      !this.isAttackReady && this.readyAttack();
    } else {
      !this.isAttackFlag && this.attack();
    }
  }

  update(deltaTime: number) {
    if (this.turn.isPlayerTurn) {
      this.doDefense(deltaTime, this.skeleton.isReady);
    } else {
      this.doOffense(deltaTime);
    }
  }
}
