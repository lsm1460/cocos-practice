import { _decorator } from "cc";
import { Enemy } from "./Enemy";
const { ccclass, property } = _decorator;

@ccclass("Mushroom")
export class Mushroom extends Enemy {
  start() {}

  update(deltaTime: number) {}
}
