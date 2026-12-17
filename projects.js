/*
  The projects shown on the page, in the order they appear.

  To add a project, copy one block, paste it where you want it in the list,
  and change the values. Fields:

    name         Display name. Drawn as constellation lettering, so keep it short.
                 Letters A-Z, digits, spaces, - . ' and accented letters work.
    description  One or two sentences.
    play         URL of the live, playable or demoable page.
    repo         URL of the source code (optional).
    kind         "play" for games and toys, "demo" for everything else.
                 Sets the main button's label.
    tags         A few short words. Each tag becomes a filter at the top.
    note         Optional small warning, such as "Needs WebGL 2".
    hidden       Optional. true keeps it in the file but off the page.
    shot         Optional. Leave it out and the deploy takes a screenshot of the
                 play page by itself. Set a path such as "assets/shots/mine.webp"
                 to use your own image (640 x 400), or false for no image.
    shotWait     Optional. Seconds to wait before the screenshot (default 6),
                 for pages with a long loading screen.
    shotHide     Optional. CSS selectors of menus or panels to hide in the
                 screenshot, such as [".menu", "dialog"].

  Screenshots are taken in dark mode. To retake one, delete its file in
  assets/shots/ and push; the next deploy takes it again.

  Each project's emblem is generated from its name, so it stays the same
  on every visit. Change the name and the emblem changes with it.
*/
window.PROJECTS = [
  {
    name: "Body Pong",
    description: "A 2-player side-by-side webcam arcade featuring Classic Duel Pong (Hand Elevator or Squat & Jump) and Smash Volley net duels, plus an AI bot.",
    play: "https://mycresta.github.io/body-pong/",
    repo: "https://github.com/MyCresta/body-pong",
    kind: "play",
    tags: ["game", "webcam", "multiplayer"],
    note: "Webcam or keyboard",
    shotWait: 8,
    shotHide: ["#title-overlay", ".pip-panel", ".hud-top"]
  },
  {
    name: "Bullet Time",
    description: "A Matrix-inspired 3D slow-motion rooftop bullet dodger. Lean and duck past red target rings, graze rounds to charge Focus, and raise both palms to freeze bullets mid-air.",
    play: "https://mycresta.github.io/bullet-time/",
    repo: "https://github.com/MyCresta/bullet-time",
    kind: "play",
    tags: ["game", "webcam", "3d"],
    note: "Webcam or WASD keys",
    shotWait: 8,
    shotHide: ["#setup-overlay", "#pip-panel", "#hud-top"]
  },
  {
    name: "Maestro",
    description: "A gaze-focused webcam symphony conductor. Look left, right, or center to spotlight Strings, Woodwinds, Percussion, or Brass and shape pitch, tempo, volume, and tone with your hands.",
    play: "https://mycresta.github.io/maestro/",
    repo: "https://github.com/MyCresta/maestro",
    kind: "demo",
    tags: ["demo", "webcam", "music"],
    note: "Webcam or mouse",
    shotWait: 8,
    shotHide: [".top-bar", ".guide-card", ".pip-panel"]
  },
  {
    name: "Chop Fruity",
    description: "A 3D webcam karate-chop fruit slicer. Slash approaching fruits at any angle with both arms and watch them split cleanly in mid-air.",
    play: "https://mycresta.github.io/chop-fruity/",
    repo: "https://github.com/MyCresta/chop-fruity",
    kind: "play",
    tags: ["game", "webcam", "3d"],
    note: "Webcam or mouse swipe",
    shotWait: 8,
    shotHide: ["#title-banner", "#pip-panel", "#hud-top"]
  },
  {
    name: "Kabe Pose",
    description: "A 3D Japanese hole-in-the-wall game show tracked by your webcam. Strike the oncoming foam cutout pose before it knocks you into the splash pool.",
    play: "https://mycresta.github.io/kabe-pose/",
    repo: "https://github.com/MyCresta/kabe-pose",
    kind: "play",
    tags: ["game", "webcam", "3d"],
    note: "Webcam or demo keys",
    shotWait: 8,
    shotHide: ["#setup-overlay", "#pip-panel"]
  },
  {
    name: "Deadeye Showdown",
    description: "A Wild West finger-gun quickdraw shooter. Aim with one or two hands on your webcam and yell \"PEW!\" into your mic to outdraw bandits.",
    play: "https://mycresta.github.io/deadeye-showdown/",
    repo: "https://github.com/MyCresta/deadeye-showdown",
    kind: "play",
    tags: ["game", "webcam"],
    note: "Webcam + mic, or mouse",
    shotHide: ["#setup-overlay", "#pip-panel", "#mic-hud"]
  },
  {
    name: "Holo-Museum",
    description: "A head-tracked 3D holographic gallery hall. Lean left, right, or closer to peer around animated exhibits, and swipe or pinch in mid-air to interact.",
    play: "https://mycresta.github.io/holo-museum/",
    repo: "https://github.com/MyCresta/holo-museum",
    kind: "demo",
    tags: ["demo", "webcam", "3d"],
    note: "Webcam or mouse parallax",
    shotWait: 14,
    shotHide: [".top-bar", ".plaque-card", ".exhibit-dock", "#pip-panel", "#loader-pill"]
  },
  {
    name: "Last Spire",
    description: "Defend the Last Spire in an endless, all-ASCII tower defense roguelike.",
    play: "https://mycresta.github.io/asciidefense/",
    repo: "https://github.com/MyCresta/asciidefense",
    kind: "play",
    tags: ["game", "tower defense", "roguelike"],
    shotHide: ["dialog"]
  },
  {
    name: "Glasswood",
    description: "A cosy tower defence inside a terrarium globe on a candle-lit desk.",
    play: "https://mycresta.github.io/glasswood/",
    repo: "https://github.com/MyCresta/glasswood",
    kind: "play",
    tags: ["game", "tower defense"],
    shotHide: ["#overlay"]
  },
  {
    name: "Marbly",
    description: "A physics marble run on a cozy desk. Glass, steel, brass, oak and more, sorted by density.",
    play: "https://mycresta.github.io/marbly/",
    repo: "https://github.com/MyCresta/marbly",
    kind: "play",
    tags: ["toy", "physics"],
    shotWait: 20
  },
  {
    name: "Tsujigiri",
    description: "An illustrated point-and-click mystery for two to four players sharing one screen. Investigate a death in an Edo-period post town.",
    play: "https://mycresta.github.io/tsujigiri/",
    repo: "https://github.com/MyCresta/tsujigiri",
    kind: "play",
    tags: ["game", "mystery", "co-op"],
    shotHide: ["dialog"]
  },
  {
    name: "Wanderwild",
    description: "Walk the real world as a fantasy realm.",
    play: "https://mycresta.github.io/Wanderwild/",
    repo: "https://github.com/MyCresta/Wanderwild",
    kind: "play",
    tags: ["game", "mobile", "outdoors"],
    shotHide: [".sheet", ".sheet-backdrop"]
  },
  {
    name: "Microcosm",
    description: "A tiny living world under glass. Leave food on the moss for the snail and drag to look around.",
    play: "https://mycresta.github.io/microcosm/",
    repo: "https://github.com/MyCresta/microcosm",
    kind: "play",
    tags: ["toy", "3d"],
    note: "Needs WebGL 2",
    shotWait: 15
  },
  {
    name: "Pelagic",
    description: "Explore a satellite Earth, drain its oceans basin by basin, and follow real drifting buoys.",
    play: "https://mycresta.github.io/drainearth/",
    repo: "https://github.com/MyCresta/drainearth",
    kind: "demo",
    tags: ["earth", "science", "3d"]
  },
  {
    name: "Human Scale",
    description: "Interactive 3D comparisons of lifetime consumption, waste and everyday resource use at human scale.",
    play: "https://mycresta.github.io/humanscaleexplorer/",
    repo: "https://github.com/MyCresta/humanscaleexplorer",
    kind: "demo",
    tags: ["data", "science", "3d"]
  },
  {
    name: "Ballpark",
    description: "A daily office quiz. Three questions on the big screen, answers on your phone, and the closest guesses win.",
    play: "https://mycresta.github.io/quizgame/",
    repo: "https://github.com/MyCresta/quizgame",
    kind: "play",
    tags: ["party", "multiplayer"],
    // Hidden until the quiz can be played away from the office screen.
    hidden: true
  },
  {
    name: "Plänning Påker",
    description: "Planning poker for estimating developer tasks.",
    play: "https://mycresta.github.io/guesstimate/",
    repo: "https://github.com/MyCresta/guesstimate",
    kind: "demo",
    tags: ["tool", "multiplayer"]
  }
];
