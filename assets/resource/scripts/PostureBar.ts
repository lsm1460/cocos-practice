import { _decorator, Component, ProgressBar } from "cc";
const { ccclass, property } = _decorator;

@ccclass("PostureBar")
export class PostureBar extends Component {
  private Bar: ProgressBar;
  private total: number = 1;

  protected onLoad(): void {
    this.Bar = this.getComponent(ProgressBar);
  }

  setTotalPosture(_posture: number) {
    this.total = _posture;
  }

  discountPosture(_damage: number) {
    this.Bar.progress = _damage / this.total;
  }
}
