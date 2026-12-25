import { createPinia, setActivePinia } from "pinia";
import { beforeEach, expect, test } from "vitest";
import { usePlayerStore } from "@/store/modules/player";

let player;

beforeEach(() => {
  setActivePinia(createPinia());
  player = usePlayerStore();
});

test("starts silent", () => {
  expect(player.$state).toEqual({ playing: false, muted: true, volume: 0.75 });
});

test("turns on and off, keeping the volume", () => {
  player.setVolume(0.2);
  player.turnOn();
  expect(player.$state).toEqual({ playing: true, muted: false, volume: 0.2 });
  player.turnOff();
  expect(player.$state).toEqual({ playing: false, muted: true, volume: 0.2 });
});

test("mutes and unmutes without stopping", () => {
  player.turnOn();
  player.mute();
  expect(player.$state).toMatchObject({ playing: true, muted: true });
  player.unmute();
  expect(player.$state).toMatchObject({ playing: true, muted: false });
});

test("accepts both ends of the volume", () => {
  player.setVolume(0);
  expect(player.volume).toBe(0);
  player.setVolume(1);
  expect(player.volume).toBe(1);
});
