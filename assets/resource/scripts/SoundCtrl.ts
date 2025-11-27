import {
  _decorator,
  Component,
  Node,
  AudioClip,
  AudioSource,
  assert,
} from "cc";
const { ccclass, property } = _decorator;

type SoundList = "attack";

@ccclass("SoundCtrl")
export class SoundCtrl extends Component {
  @property({
    type: AudioSource,
  })
  public attackSound: AudioSource;

  private soundPlayer: AudioSource = new AudioSource();
  private soundList: Partial<Record<SoundList, AudioClip>> = {};

  protected onLoad(): void {}

  play(_type: SoundList) {
    this.soundPlayer.playOneShot(this.attackSound.clip, 0.2);
  }
}
