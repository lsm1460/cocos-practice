import { _decorator, Color, Component, Node, RichText } from "cc";
import _ from "lodash";
const { ccclass, property } = _decorator;

@ccclass("ArrowInput")
export class ArrowInput extends Component {
  @property({
    type: Number,
  })
  public size: number = 3;

  @property({
    type: Color,
  })
  public insertedColor: Color = new Color("#dddddd");

  @property({
    type: RichText,
  })
  public text: RichText;

  private arrows = ["→", "←", "↑", "↓"];
  private arrowsKeywords = ["right", "left", "up", "down"];
  private sample = [];
  private inserted = [];

  show() {
    console.log("show box..");
    const _sample = Array(this.size)
      .fill(undefined)
      .map(() => _.sample(this.arrows));

    this.sample = _sample;
    this.inserted = [];

    this.text.string = _sample.join("");

    this.node.active = true;
  }

  close() {
    this.node.active = false;
  }

  set(_dir: "left" | "right" | "up" | "down") {
    const _index = this.arrowsKeywords.indexOf(_dir);

    const _arrow = this.arrows[_index];

    if (this.sample[0] === _arrow) {
      this.sample.shift();
      this.inserted = [...this.inserted, _arrow];

      const _insertColor = this.insertedColor.toHEX();
      this.text.string =
        this.inserted
          .map((_inserted) => `<color=${_insertColor}>${_inserted}</color>`)
          .join("") + this.sample.join("");

      console.log(this.sample);
      return _.isEmpty(this.sample);
    }
  }

  update(deltaTime: number) {}
}
