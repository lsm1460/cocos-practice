import { _decorator, Component, ProgressBar } from "cc";
const { ccclass, property } = _decorator;

@ccclass("HPBar")
export class HPBar extends Component {
  private hpBar: ProgressBar;
  private totalHp: number = 1;
  private hp: number = 1;

  protected onLoad(): void {
    this.hpBar = this.getComponent(ProgressBar);
  }

  setTotalHp(_hp: number) {
    this.totalHp = _hp;
    this.hp = _hp;
  }

  discountHp(_damage: number) {
    this.hp = this.hp - _damage;

    this.hpBar.progress = this.hp / this.totalHp;
  }
}
