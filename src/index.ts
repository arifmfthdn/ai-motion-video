import React from "react";
import { Composition, registerRoot } from "remotion";
import { MainVideo } from "./Video";

const RemotionRoot: React.FC = () => {
  return React.createElement(Composition, {
    id: "MainVideo",
    component: MainVideo,
    durationInFrames: 1800, // 60 detik @ 30fps
    fps: 30,
    width: 1080,
    height: 1920,
  });
};

registerRoot(RemotionRoot);
