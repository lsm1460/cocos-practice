import { _decorator, Component, ProgressBar, Node, Sprite, Color } from "cc";
const { ccclass, property } = _decorator;

@ccclass("Turn")
export class Turn extends Component {
  private playerTurnColor = "#FFFFFF";
  private enemyTurnColor = "#FF0000";

  @property({
    type: Number,
  })
  public timer: number = 5000;

  @property({
    type: Boolean,
  })
  public isPlayerTurn: boolean = true;

  private _timer: number = this.timer;
  private progressBar: ProgressBar;
  private sprite: Sprite;

  protected onLoad(): void {
    this.progressBar = this.getComponent(ProgressBar);
    this.sprite = this.getComponent(Sprite);
  }

  changeTurn() {
    const _vec = this.node.getScale();
    _vec.x = _vec.x * -1;
    this.node.setScale(_vec);

    this.isPlayerTurn = !this.isPlayerTurn;
    this._timer = this.timer;

    if (this.isPlayerTurn) {
      this.progressBar.barSprite.color = new Color(this.playerTurnColor);
    } else {
      this.progressBar.barSprite.color = new Color(this.enemyTurnColor);
    }
  }

  start() {}

  update(deltaTime: number) {
    this._timer = this._timer - deltaTime * 1000;
    const gauge = Math.max(0, this._timer / this.timer);

    this.progressBar.progress = gauge;

    if (gauge === 0) {
      this.changeTurn();
    }
  }
}
