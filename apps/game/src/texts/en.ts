import type { Shape } from '@game/engine';
import type { NameOf, Texts } from './fr';

const SHAPES: Record<Shape, string> = {
  circle: 'circle',
  square: 'square',
  'triangle-right': 'triangle',
  'triangle-up': 'upward triangle',
  'triangle-down': 'downward triangle',
  'half-circle-left': 'left half-circle',
  'half-circle-right': 'right half-circle',
  'trapezoid-left': 'left trapezoid',
  'trapezoid-right': 'right trapezoid',
};

/** The same explanations come back in several levels, as in French. */
const EAT = 'it eats the tile. The round side is delicious, the flat side tastes awful.';
const TURN_LEFT = 'it makes a quarter turn to its left, without leaving its square.';
const TURN_RIGHT = 'it makes a quarter turn to its right, without leaving its square.';
const FORWARD = 'it moves forward one square. If there is a wall, it bumps into it and stays put.';
const FORWARD_HARD =
  'it moves forward one square. If there is a wall, it bumps into it very hard and stays put.';
const TOUCH_FRONT = 'it touches what is in front, without moving, to find out if the way is clear.';

const newTiles = (name: NameOf) =>
  `The side changes with ${name('flip')}, and new tiles alternate: one good, one bad.`;
const carousel = (name: NameOf) =>
  `With ${name('move')}, it feels the tile in front before going on to the next one. With ${name('flip')}, the tile changes sides.`;
const ring = (name: NameOf) =>
  `With ${name('touchFront')}, it feels what is in front. With ${name('forward')}, it goes there. Each side of the room is three squares long.`;
const raisedTile = (name: NameOf, best: string) =>
  `With ${name(best)}, it jumps on the raised tile. The other one then rises for the next move.`;
const feast = (price: string) => (name: NameOf, best: string) =>
  best === 'eat'
    ? 'This tile and the next one are both on their good side: it can have two treats in a row.'
    : `The tile is on its bad side. Flipping it with ${name(best)} costs ${price}, and then comes the treat.`;
const freeWay = (name: NameOf, best: string) =>
  best === 'forward'
    ? `The square ahead is free: with ${name(best)}, it enjoys it right away.`
    : `It is facing a wall. With ${name(best)}, it turns towards a free square, then moves forward.`;

/** The robot is "it". When a tile is around, the sentence says which of the two it means. */
export const en: Texts = {
  level: (id) => `Level ${id}`,
  menu: 'Menu',
  home: 'Home',
  allLevels: 'All levels',
  notKept: 'This browser does not keep your progress. It will be lost when you close the page.',
  start: 'Start',
  continueLevel: (id) => `Continue, level ${id}`,
  welcome: {
    title: 'A baby robot, a hidden world, and you.',
    text: 'Little AI has just been born and knows nothing about the world. Help it make sense of it, one move at a time.',
    play: 'Play',
    free: 'Free, with no account and nothing to install',
    back: 'Little AI was waiting for you.',
    backText: 'Your game is just where you left it.',
    resume: 'Continue',
    menu: 'Game home',
    how: 'Play in the dark, then turn on the light',
    steps: {
      try: ['Try', 'You have buttons, but nobody told you what they do.'],
      understand: ['Understand', 'Spot what repeats and write your own theory.'],
      discover: ['Discover', 'Turn on the light and see in 3D what you were doing.'],
    },
    guess: 'I think that…',
    room: 'The robot in 3D in a room, facing a wall',
    idea: 'Babies don’t get an instruction manual',
    ideaText: [
      'A baby tries, feels, and tries again. Olivier Georgeon created Little AI to put you in its place, and in the place of a robot that would learn the same way.',
      'The idea comes from research in developmental artificial intelligence and from the work of Jean Piaget.',
    ],
  },
  pitch: 'A baby robot, a hidden world, and you to make sense of it.',
  seeStory: 'See the story again',
  story: {
    title: 'Story',
    progress: (scene, scenes) => `Page ${scene} of ${scenes}`,
    next: 'Next',
    skip: 'Skip',
    start: 'Start level 0',
    scenes: [
      {
        title: 'Little AI has just been born.',
        text: 'It is a baby robot. It knows nothing yet about the world, or even about its own body.',
      },
      {
        title: 'You can’t see anything either.',
        text: 'You have buttons, but nobody told you what they do. You will have to try them.',
      },
      {
        title: 'Listen to how it feels.',
        text: 'A pleasant move earns points, an unpleasant one loses some. Give it 10 points of happiness.',
      },
    ],
  },
  map: {
    won: (moves) => `won, best in ${moves} moves`,
    best: (moves) => `${moves} moves`,
    open: 'open',
    current: 'in progress',
    closed: 'locked',
    coming: 'soon',
    closedLink: (id, before) => `Level ${id} is still locked. Win level ${before} to open it.`,
    unknownLink: 'This level is not available yet.',
    families: {
      regularities: ['Patterns', 'Sequences of moves that feel good'],
      observing: ['Observing', 'Exploring the world without changing it'],
      transforming: ['Transforming', 'Tidying up its world for good'],
      space: ['Space', 'Moving, turning, no more bumping into walls'],
      together: ['Together', 'Dancing with another player'],
      objects: ['Objects', 'Remembering what is out of sight'],
    },
  },
  pause: {
    title: 'Pause',
    resume: 'Resume',
    restart: 'Restart the level',
    home: 'Back to home',
  },
  settings: {
    title: 'Settings',
    sound: 'Robot sounds',
    volume: 'Volume',
    volumeValue: (percent) => `${percent}%`,
    calm: 'Fewer animations',
    language: 'Language',
    progress: 'My progress',
  },
  guide: {
    title: 'Help',
    goal: 'Little AI does not show you its world. Try its commands, watch how it feels and look for a sequence of moves that it likes. You win the level when the last ten beads add up to 10 points.',
    named:
      'Here, the shapes and colors are already chosen, and each bead shows its points. You can change them.',
    unnamed:
      'Here, nothing has a shape or a color, and the beads do not tell their points. It is up to you to mark them to find your way.',
    lit: 'The light is on: try each command to see what it really does. Drag the world to turn around it.',
    gestures: 'Controls',
    list: [
      ['Tap a command', 'to make a move. A bead is added to the thread.'],
      ['Tap a bead', 'to replay its move. The next one lights up.'],
      ['Press and hold', 'a command or a bead to change its shape or color.'],
      ['Drag the thread', 'to look back at your past moves.'],
      ['On the keyboard', 'the digits play the commands and the arrows move along the thread.'],
    ],
    resume: 'Keep playing',
  },
  data: {
    help: 'Export it to a file to get it back on another device. An imported file replaces the progress on this one.',
    export: 'Export',
    import: 'Import',
    erase: 'Erase everything',
    eraseTitle: 'Erase everything?',
    eraseText:
      'The levels you won, your theories, your shapes and your colors will be lost. There is no way to get them back.',
    eraseConfirm: 'Yes, erase everything',
    cancel: 'Cancel',
    erased: 'Your progress has been erased.',
    imported: 'Your progress has been imported.',
    refused: 'This file is not a valid save. Nothing has changed.',
  },
  about: {
    title: 'About',
    origin: 'The idea behind the game',
    originText: [
      'A baby learns about the world by acting: it tries, it feels, it tries again. Little AI puts you in its place, and in the place of a robot that would learn the same way.',
      'This idea comes from research in developmental artificial intelligence and from the work of Jean Piaget.',
    ],
    credits: 'Credits and licenses',
    creditsText: [
      'Original game by Olivier Georgeon, with Michel Chourot, Jonathan Morgan, Jianyong Xue and Sergey Yarushev.',
      'Project taken over by Florian THOLIN, who gave it a new web version and a fresh look.',
      'Game code under the MIT license. Fredoka font, under the SIL Open Font License 1.1. Interface built with React and 3D world built with three.js, under the MIT license.',
    ],
    original: 'See the original app',
    code: 'See the code of the game',
    privacy: 'Your data',
    privacyText: [
      'Your progress and your theories stay in this browser. The game does not ask for an account, does not track you and does not send anything.',
      'In the settings, you can export your progress to a file to get it back on another device, or erase everything.',
    ],
  },
  sound: 'Sounds',
  look: 'Shapes and colors',
  score: 'Score',
  scoreRule: 'from the last ten beads',
  gauge: (gained, lost) =>
    `Points gained: ${gained}. Points lost: ${lost}. The goal is a score of 10.`,
  shape: (shape) => (shape ? SHAPES[shape] : 'no shape yet'),
  color: { white: 'white', green: 'green', red: 'red', blue: 'blue', orange: 'orange' },
  commands: 'Commands',
  command: (position, shape) => `Command ${position}, ${shape}`,
  thread: 'Thread of beads',
  bead: (move, shape, color, points) =>
    `Bead ${move}, ${shape}, ${color}${points === null ? '' : `, ${points}`}`,
  suggested: 'suggested bead',
  present: 'Back to the present',
  reaction: {
    pleasant: ['Loves it!'],
    neutral: ['Meh…', 'Huh…', 'Hmm…'],
    unpleasant: ['Ouch!', 'Yikes!'],
  },
  commandName: (position, shape) => (shape ? `the ${SHAPES[shape]}` : `command ${position}`),
  waiting: 'Little AI is waiting for your first move.',
  announce: (move, shape, color, reaction, score) =>
    `Move ${move}: ${shape}, ${color}. ${reaction} Score ${score}.`,
  won: 'Little AI is happy!',
  wonIn: (id, moves) => `Level ${id} won in ${moves} moves.`,
  lastLevel: 'You have finished all the levels available for now.',
  lightOn: 'Turn on the light',
  lightOff: 'Turn off the light',
  replay: {
    start: 'The light is on. Tap a command to see what it really does.',
    explanation: 'Explanation',
    picture: 'The robot and its world',
    loading: 'The light is coming on…',
    none: 'No 3D here: this is the world as a drawing.',
    robotView: 'Robot’s view',
    turnLeft: 'Turn to the left',
    turnRight: 'Turn to the right',
    understood: 'Got it',
    left: (names) => `Still to try: ${new Intl.ListFormat('en').format(names)}.`,
    events: {
      pushAhead: 'It moves forward and pushes the round tile. So soft!',
      pushBehind: 'It backs into the flat tile. It feels nothing special.',
      pushFacing: 'It moves towards the tile it is looking at. It likes that.',
      pushBackwards: 'It backs up without looking and bumps into the tile.',
      turnAround: 'It turns around, without touching anything.',
      pressRaised: 'It jumps on the raised tile. That tile sinks, and the other one rises.',
      pressLowered: 'It jumps on the tile that is already down. That’s hard!',
      vanish: 'It makes a big jump, and the tiles disappear.',
      arrive: 'It goes to the other side. The trip is tiring.',
      firstPush: 'It pushes the round tile. What a treat! The tile flattens.',
      nextPush: 'It pushes the same tile again. The tile is flat, and the robot bumps into it.',
      touchRound: 'It touches the tile without changing it. It feels the round side.',
      touchFlat: 'It touches the tile without changing it. It feels the flat side.',
      eatRound: 'It eats the tile from the round side. Delicious!',
      eatFlat: 'It eats the tile from the flat side. Yuck!',
      flipToRound: 'It flips the tile. The round side is now in front.',
      flipToFlat: 'It flips the tile. The flat side is now in front.',
      flipUnseen: 'It flips the tile without touching it. It cannot tell which side is in front.',
      passRound: 'It pushes the round tile. So soft! The carousel turns by one tile.',
      passFlat:
        'It pushes the flat tile and feels nothing special. The carousel turns by one tile.',
      advance: 'It moves forward one square. What a joy!',
      bump: 'It moves forward and bumps into the wall. It stays where it is.',
      turnLeft: 'It makes a quarter turn to its left. That is tiring.',
      turnRight: 'It makes a quarter turn to its right. That is tiring.',
      feelFree: 'It touches what is in front, without moving. The square is free.',
      feelWall: 'It touches what is in front, without moving. It feels a wall.',
    },
    worlds: {
      '0': (name) =>
        `A round tile in front, a flat tile behind: ${name('forward')} moves it forward, ${name('backward')} moves it back.`,
      '1': (name) =>
        `One tile on each side: ${name('goLeft')} takes it to the left, ${name('goRight')} to the right. It likes going where it is looking, and ${name('turnAround')} turns it around.`,
      '2': (name) =>
        `Two linked tiles: when one sinks, the other rises. You have to alternate ${name('leftTile')} and ${name('rightTile')}.`,
      '3': (name) =>
        `Two linked tiles that you have to alternate: ${name('leftTile')} and ${name('rightTile')}. After a jump, with ${name('jump')}, both are raised again.`,
      '4': (name) =>
        `One tile on each side: ${name('goLeft')} for the left, ${name('goRight')} for the right. Each one is good only once, then puffs up again when the robot leaves. You have to accept the trip.`,
      '5': (name) =>
        `A tile with two sides: ${name('touch')} touches it, ${name('eat')} eats it, ${name('flip')} flips it. Touching first avoids nasty surprises.`,
      '6': (name) =>
        `The same world as in level 5: ${name('touch')} touches the tile, ${name('eat')} eats it, ${name('flip')} flips it. This time, naming everything was up to you.`,
      '7': (name) =>
        `A tile with two sides: ${name('touch')} touches it, ${name('eat')} eats it. Flipping it with ${name('flip')} costs nothing and shows the other side.`,
      '8': (name) =>
        `A tile with two sides: ${name('eat')} eats it and ${name('flip')} flips it, but without feeling anything. You have to touch it with ${name('touch')} to know.`,
      '9': (name) =>
        `Ten tiles on a carousel: ${name('touch')} touches the one in front, ${name('flip')} flips it, ${name('move')} brings the next one. A flipped tile stays flipped: you have to put them all on their good side.`,
      '10': (name) =>
        `The same carousel as in level 9: ${name('touch')} touches the tile, ${name('flip')} flips it, ${name('move')} brings the next one. What you tidy up stays tidy.`,
      '11': (name) =>
        `A room of four squares, closed by walls: ${name('forward')} moves it forward, ${name('turnLeft')} and ${name('turnRight')} turn it on the spot. One square, one quarter turn: it goes around the room without bumping into anything.`,
      '12': (name) =>
        `A corridor of two squares: ${name('forward')} moves it forward, ${name('turnLeft')} and ${name('turnRight')} turn it on the spot. At the end, it needs two quarter turns to go back.`,
      '13': (name) =>
        `A ring of eight squares around a wall: ${name('touchFront')} touches what is in front, ${name('forward')} moves it forward, ${name('turnLeft')} and ${name('turnRight')} turn it. Two squares straight ahead, then a quarter turn the right way.`,
      '14': (name) =>
        `The same ring as in level 13: ${name('touchFront')} touches what is in front, ${name('forward')} moves it forward, ${name('turnLeft')} and ${name('turnRight')} turn it. Touching costs nothing, bumping into a wall costs a lot.`,
    },
  },
  help: {
    ask: 'Hint',
    title: 'A little hint',
    resume: 'Keep playing',
    next: 'Another hint',
    wait: (moves) => `Play ${moves} more move${moves > 1 ? 's' : ''} to open the next hint.`,
    last: 'That was the last hint. You have everything you need.',
    levels: {
      '1': (name) => [
        'One command brings neither pleasure nor pain. And yet, it changes something.',
        `Play ${name('turnAround')}, then see if Little AI still likes the other commands as much.`,
        'Find a command that it likes. What happens if you play it again without touching the command that changes everything?',
      ],
      '2': () => [
        'It can like a command, then dislike the very same one. What changed in between?',
        'Don’t look at a bead on its own. Look at it together with the one before.',
        'When you see “Ouch!”, compare what you just played with your move before. And when you see “Loves it!”?',
      ],
      '3': (name) => [
        'Does everything look the same? Give each reaction a color, then look for what repeats.',
        'There is one command that it never cares about. Find it and give it a shape.',
        `Play ${name('leftTile')} twice in a row. Then do it again, playing ${name('jump')} in between.`,
      ],
      '4': () => [
        'Here, pleasure has to be prepared. Look at what you played just before.',
        'Play the same command four times in a row. At what point did you see “Loves it!”?',
        'Right after a “Loves it!”, insisting does not work. What do you have to accept to get another one?',
      ],
      '5': (name) => [
        'Which command can you repeat without anything changing?',
        `Play ${name('touch')}, look at the color of its bead, then try ${name('eat')}. Do it again several times.`,
        'One color announces a nice surprise, the other a nasty one. Which command switches between them?',
      ],
      '6': (name) => [
        'One command brings neither pleasure nor pain, but the robot does not always say the same word. Give each word a color.',
        `Play ${name('touch')}, remember the word, then try ${name('eat')}. Do it again several times.`,
        'One word announces a nice surprise, the other a nasty one. Which command switches between them?',
      ],
      '7': (name) => [
        'There are two commands that it does not care about, but they do not do the same thing.',
        `Play ${name('touch')} twice in a row, then ${name('flip')} twice in a row. When does the word change?`,
        `Look at the word you get just before you play ${name('eat')}. Which one announces a nice surprise?`,
      ],
      '8': (name) => [
        'One command always gets the same answer. And yet, it changes something.',
        `Play ${name('touch')}, then ${name('flip')}, then ${name('touch')} again. Compare the first bead and the last one.`,
        `Some commands change the world, another one checks it. Which one should you play just before ${name('eat')}?`,
      ],
      '9': (name) => [
        'Here, nothing hurts. But the world remembers what you did.',
        `Play ${name('move')} about twenty times in a row and watch the sequence of colors. Can you see when it starts over?`,
        `Play ${name('flip')} only once, then ${name('move')} until you are back at the same place. What has changed?`,
      ],
      '10': (name) => [
        'Only one command can bring pleasure, but not every time. Give each word a color.',
        `Play ${name('move')} about twenty times in a row. The pleasure follows a rhythm: what happens in between?`,
        `One command checks, another one changes things for good. What should you do when ${name('touch')} gives the disappointing word?`,
      ],
      '11': (name) => [
        'The same command can feel good, then hurt. What did you play in between?',
        `Play ${name('forward')} twice in a row. Then do it again, playing ${name('turnLeft')} in between.`,
        `Play ${name('turnLeft')}, then ${name('turnRight')}: does it change anything? And what if you keep only one of the two?`,
      ],
      '12': (name) => [
        'There are two commands that it never likes. And yet, they prepare what comes next.',
        `When ${name('forward')} hurts, play ${name('turnLeft')}, then try again. What happens if you insist?`,
        'Imagine the robot turning on the spot at the end of a corridor. How can it go back where it came from?',
      ],
      '13': (name) => [
        'One command never costs anything, but its color can change. What is it telling you?',
        `Play ${name('touchFront')}, then ${name('forward')}, and do it again. Compare the two colors.`,
        `Turning is very tiring. How many times can you play ${name('forward')} before you have to?`,
      ],
      '14': (name) => [
        'One command brings neither pleasure nor pain, but the robot does not always say the same word. Give each word a color.',
        `Play ${name('touchFront')}, remember the word, then try ${name('forward')}. Do it again several times.`,
        `When a wall is in the way, try ${name('turnLeft')}, then check with ${name('touchFront')}. What if it was the other way?`,
      ],
    },
  },
  theory: {
    open: 'My theory',
    title: 'What is your theory?',
    help: 'Before you turn on the light, say what each command does, in your own words.',
    placeholder: 'I think that…',
    skip: 'I don’t know yet',
    compare: 'Your theory and the truth',
    mine: (text) => `You thought: “${text}”`,
    none: 'You had no idea yet.',
    reality: 'In fact:',
    edit: 'Change my theory',
    save: 'Keep my theory',
    real: {
      '0': {
        forward: 'it moves forward and pushes the round tile.',
        backward: 'it backs into the flat tile.',
      },
      '1': {
        goLeft: 'it goes to the tile on the left. It only likes that when it is looking left.',
        goRight: 'it goes to the tile on the right. It only likes that when it is looking right.',
        turnAround: 'it turns around, without touching anything.',
      },
      '2': {
        leftTile: 'it jumps on the left tile. That tile sinks, and the right one rises.',
        rightTile: 'it jumps on the right tile. That tile sinks, and the left one rises.',
      },
      '3': {
        leftTile: 'it jumps on the left tile. That tile sinks, and the right one rises.',
        rightTile: 'it jumps on the right tile. That tile sinks, and the left one rises.',
        jump: 'it makes a big jump. Afterwards, both tiles are raised again.',
      },
      '4': {
        goLeft:
          'it goes left. If it is already there, it pushes the tile, which is good only once.',
        goRight:
          'it goes right. If it is already there, it pushes the tile, which is good only once.',
      },
      '5': {
        touch: 'it touches the tile, without changing it.',
        eat: EAT,
        flip: 'it flips the tile.',
      },
      '6': {
        touch: 'it touches the tile, without changing it.',
        eat: EAT,
        flip: 'it flips the tile, which is a little tiring.',
      },
      '7': {
        touch: 'it touches the tile, without changing it.',
        eat: EAT,
        flip: 'it flips the tile and feels the new side, with no effort.',
      },
      '8': {
        touch: 'it touches the tile, without changing it. That is the only way to know its side.',
        eat: EAT,
        flip: 'it flips the tile, without feeling the new side.',
      },
      '9': {
        touch: 'it touches the tile in front, without changing it.',
        move: 'it pushes the tile, which it likes if the tile is round, then the carousel brings the next one.',
        flip: 'it flips the tile, without feeling the new side. The tile stays that way.',
      },
      '10': {
        touch: 'it touches the tile in front, without changing it.',
        move: 'it pushes the tile, which it likes if the tile is round, then the carousel brings the next one.',
        flip: 'it flips the tile, without feeling the new side. The tile stays that way.',
      },
      '11': { turnLeft: TURN_LEFT, forward: FORWARD, turnRight: TURN_RIGHT },
      '12': { turnLeft: TURN_LEFT, forward: FORWARD, turnRight: TURN_RIGHT },
      '13': {
        turnLeft: TURN_LEFT,
        forward: FORWARD_HARD,
        turnRight: TURN_RIGHT,
        touchFront: TOUCH_FRONT,
      },
      '14': {
        turnLeft: TURN_LEFT,
        forward: FORWARD_HARD,
        turnRight: TURN_RIGHT,
        touchFront: TOUCH_FRONT,
      },
    },
  },
  challenge: {
    open: 'Take the challenge',
    title: (id) => `Level ${id} challenge`,
    lightAgain: 'Turn the light back on',
    progress: (question, questions) => `Question ${question} of ${questions}`,
    recolored:
      'Two different reactions had the same color. For this challenge, each one has its own.',
    shown: 'It has just done this',
    bead: (name, color, points) => `${name}, ${color}, ${points}`,
    predict: (name) => `If you play ${name} now, which bead comes next?`,
    plan: 'You have two moves to earn as many points as possible. Which command do you start with?',
    right: 'Yes!',
    wrong: 'Not this time.',
    next: 'Next question',
    result: 'See my result',
    done: 'Result',
    score: (right, questions) => `${right} out of ${questions}.`,
    perfect: 'You really understood this world, it was not just luck.',
    retry: 'Turn the light back on to see what happens, or try your luck again.',
    best: (right, questions) => `Your best: ${right} out of ${questions}.`,
    again: 'Try the challenge again',
    whyPredict: {
      '1': (name) =>
        `It likes going where it is looking, and it changes sides with ${name('turnAround')}.`,
      '2': () => 'When one tile sinks, the other one rises.',
      '3': (name) =>
        `When one tile sinks, the other one rises. With ${name('jump')}, both of them rise.`,
      '4': () => 'The trip is always unpleasant, and a tile is good only once.',
      '5': newTiles,
      '6': newTiles,
      '7': newTiles,
      '8': (name) =>
        `The side changes with ${name('flip')}, even if the robot does not feel it. To check safely, there is ${name('touch')}.`,
      '9': carousel,
      '10': carousel,
      '11': (name) =>
        `The room is two squares wide: after one step with ${name('forward')}, it is always facing a wall.`,
      '12': (name) =>
        `The corridor is only two squares long: after one step with ${name('forward')}, it is at the end, and it has to turn around.`,
      '13': ring,
      '14': ring,
    },
    whyPlan: {
      '1': (name, best) =>
        `It is already looking the right way to like ${name(best)} twice in a row.`,
      '2': raisedTile,
      '3': raisedTile,
      '4': (name, best) =>
        `The tile next to it is already flat. The trip with ${name(best)} costs one point, then the other tile earns three.`,
      '5': feast('one point'),
      '6': feast('one point'),
      '7': feast('nothing'),
      '8': feast('nothing'),
      '11': freeWay,
      '12': freeWay,
    },
  },
  next: 'Next level',
  stay: 'Stay here',
  lookHelp:
    'Give shapes and colors to find your way. If a shape is already taken, the two are swapped.',
  labelled: (label, value) => `${label}: ${value}`,
  lookEmpty: 'Play a command to be able to color its beads.',
  lookShapes: 'Shapes of the commands',
  lookColors: 'Colors of the beads',
  shapeOf: (command) => `Shape of ${command}`,
  colorOf: (shape, reaction) => `Color of ${shape}, ${reaction}`,
  close: 'Close',
  hints: {
    discover: 'Here are your two commands. Press them to see what they do.',
    other: 'A bead on the thread! Now try the other command.',
    prefer: 'Watch how Little AI reacts. Which command does it prefer?',
    goal: 'The score adds up the last ten beads. Bring it up to 10.',
    replay: 'You can also tap a bead on the thread to replay its move.',
    sequence: 'Tap a bead, then the one that lights up, to replay a whole sequence.',
    ask: 'Not sure? The “Hint” button helps you without giving the solution.',
    name: 'Does everything look the same? Press and hold a command or a bead to choose its shape or color.',
  },
};
