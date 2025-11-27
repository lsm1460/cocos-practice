import { _decorator } from "cc";
import { Enemy } from "./Enemy";
const { ccclass, property } = _decorator;

@ccclass("Goblin")
export class Goblin extends Enemy {}
