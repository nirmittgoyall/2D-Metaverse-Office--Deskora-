import * as Phaser from "phaser";
import socket from "../socket"; // 👈 Import your socket here!

export default function createGame(containerId) {
  return new Phaser.Game({
    type: Phaser.AUTO,
    width: window.innerWidth,
    height: window.innerHeight,
    parent: containerId,
    backgroundColor: "#000",
    physics: {
      default: "arcade",
      arcade: {
        debug: false // Turn to false when you're done testing
      }
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    scene: { preload, create, update }
  });
}

function preload() {
  this.load.image("map", "/Office.png");
  this.load.json("mapData", "/map.tmj");

  const size = { frameWidth: 64, frameHeight: 64 };
  this.load.spritesheet("down", "/player_walk_Forward.png", size);
  this.load.spritesheet("up", "/player_walk_Up.png", size);
  this.load.spritesheet("left", "/player_walk_Left.png", size);
  this.load.spritesheet("right", "/player_walk_Right.png", size);
}

function create() {
  // 1. Setup Map & Scaling
  this.map = this.add.image(0, 0, "map").setOrigin(0);
  const scaleX = this.scale.width / this.map.width;
  const scaleY = this.scale.height / this.map.height;
  const finalScale = Math.max(scaleX, scaleY);
  this.map.setScale(finalScale);

  // 2. Setup Walls & Collisions
  this.walls = this.physics.add.staticGroup();
  const data = this.cache.json.get('mapData');

  if (data && data.layers) {
    const collisionLayer = data.layers.find(l => l.type === 'objectgroup');
    const shiftX = 905;
    const shiftY = 220;

    if (collisionLayer && collisionLayer.objects) {
      collisionLayer.objects.forEach(obj => {
        const wallX = (obj.x * finalScale) + shiftX;
        const wallY = (obj.y * finalScale) + shiftY;
        const wallW = obj.width * finalScale;
        const wallH = obj.height * finalScale;

        const wall = this.add.zone(wallX, wallY, wallW, wallH).setOrigin(0);
        this.physics.add.existing(wall, true);
        wall.body.setSize(wallW, wallH);
        wall.body.setOffset(0, 0);
        this.walls.add(wall);
      });
    }
  }

  // 3. Setup Local Player
  this.player = this.physics.add.sprite(this.scale.width / 2, this.scale.height / 2, "down", 0);
  this.player.body.setSize(25, 15);
  this.player.body.setOffset(20, 35);
  this.player.setCollideWorldBounds(true);
  this.physics.add.collider(this.player, this.walls);

  // 4. Camera & Input
  this.cameras.main.setBounds(0, 0, this.map.displayWidth, this.map.displayHeight);
  this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
  this.cursors = this.input.keyboard.createCursorKeys();
  this.wasd = this.input.keyboard.addKeys({
    W: Phaser.Input.Keyboard.KeyCodes.W, S: Phaser.Input.Keyboard.KeyCodes.S,
    A: Phaser.Input.Keyboard.KeyCodes.A, D: Phaser.Input.Keyboard.KeyCodes.D
  });

  this.lastDir = "down";
  ["down", "up", "left", "right"].forEach(dir => {
    this.anims.create({
      key: `walk-${dir}`,
      frames: this.anims.generateFrameNumbers(dir, { start: 0, end: 3 }),
      frameRate: 10,
      repeat: -1
    });
  });

  // ==========================================
  // 📡 5. MULTIPLAYER SOCKET LOGIC STARTS HERE
  // ==========================================

  this.otherPlayers = this.physics.add.group();

  // Helper function to draw other players
  // Helper function to draw other players
  const addOtherPlayer = (playerInfo) => {
    const exists = this.otherPlayers.getChildren().find(p => p.playerId === playerInfo.id);
    if (exists) return;

    const otherPlayer = this.physics.add.sprite(playerInfo.x, playerInfo.y, playerInfo.direction || "down", 0);
    otherPlayer.playerId = playerInfo.id;

    // 🚀 THE FIX: Give them the same small collision box as you!
    otherPlayer.body.setSize(25, 15);
    otherPlayer.body.setOffset(20, 35);

    this.otherPlayers.add(otherPlayer);
  };

  // 🧹 REMOVE OLD LISTENERS FIRST (This fixes the asymmetric visibility!)
  socket.off("currentPlayers");
  socket.off("playerJoined");
  socket.off("playerMoved");
  socket.off("playerLeft");

  // 🎧 ADD NEW LISTENERS
  socket.on("currentPlayers", (players) => {
    Object.keys(players).forEach((id) => {
      if (id !== socket.id) {
        addOtherPlayer(players[id]);
      }
    });
  });

  socket.on("playerJoined", (playerInfo) => {
    addOtherPlayer(playerInfo);
  });

  socket.on("playerMoved", (playerInfo) => {
    this.otherPlayers.getChildren().forEach((otherPlayer) => {
      if (playerInfo.id === otherPlayer.playerId) {
        otherPlayer.setPosition(playerInfo.x, playerInfo.y);

        // 🚀 CHECK IF THEY ARE MOVING BEFORE PLAYING ANIMATION
        if (playerInfo.isMoving) {
          otherPlayer.anims.play(`walk-${playerInfo.direction}`, true);
        } else {
          // If they stopped, stop the animation and set them to standing still
          otherPlayer.anims.stop();
          if (playerInfo.direction) {
            otherPlayer.setTexture(playerInfo.direction, 0);
          }
        }
      }
    });
  });

  socket.on("playerLeft", (playerId) => {
    this.otherPlayers.getChildren().forEach((otherPlayer) => {
      if (playerId === otherPlayer.playerId) {
        otherPlayer.destroy();
      }
    });
  });

 // Inside create() in Game.js

// 1. Get the name from the config we passed in App.jsx
const myName = this.game.config.userConfig?.name || "Anonymous";

// 2. Update the join event to include the name
socket.emit("join_game", { 
  name: myName,
  office: this.game.config.userConfig?.office 
});
} // <-- End of create() function

function update() {
  if (!this.player || !this.player.body) return;
  const speed = 250;
  let vx = 0; let vy = 0;

  const left = this.cursors.left.isDown || this.wasd.A.isDown;
  const right = this.cursors.right.isDown || this.wasd.D.isDown;
  const up = this.cursors.up.isDown || this.wasd.W.isDown;
  const down = this.cursors.down.isDown || this.wasd.S.isDown;

  if (left) vx = -1; else if (right) vx = 1;
  if (up) vy = -1; else if (down) vy = 1;

  if (vx !== 0 || vy !== 0) {
    if (vx < 0) this.lastDir = "left";
    else if (vx > 0) this.lastDir = "right";
    else if (vy < 0) this.lastDir = "up";
    else if (vy > 0) this.lastDir = "down";

    const length = Math.sqrt(vx * vx + vy * vy);
    this.player.body.setVelocity((vx / length) * speed, (vy / length) * speed);
    this.player.anims.play(`walk-${this.lastDir}`, true);

    // Flag that we are actively moving
    this.isMoving = true;
  } else {
    this.player.body.setVelocity(0, 0);
    this.player.anims.stop();
    if (this.anims.exists(`walk-${this.lastDir}`)) {
      this.player.setTexture(this.lastDir, 0);
    }

    // 🛑 If we JUST stopped, send one final coordinate to snap to a halt
    if (this.isMoving) {
      this.isMoving = false;
      socket.emit("player:move", {
        x: this.player.x,
        y: this.player.y,
        direction: this.lastDir,
        isMoving: false // 👈 Tell the server we stopped!
      });
    }
  }

  // 📡 Send movement coordinates continually WHILE walking
  if (this.isMoving) {
    socket.emit("player:move", {
      x: this.player.x,
      y: this.player.y,
      direction: this.lastDir,
      isMoving: true // 👈 Tell the server we are walking!
    });
  }

  // ==========================================
  // 🎯 PROXIMITY DETECTION (Keep your existing code below here!)
  const INTERACTION_DISTANCE = 100;
  let foundSomeoneNearby = false;
  let closestPlayer = null;
  let shortestDistance = INTERACTION_DISTANCE;

  if (this.otherPlayers) {
    this.otherPlayers.getChildren().forEach((otherPlayer) => {
      const distance = Phaser.Math.Distance.Between(
        this.player.x, this.player.y, otherPlayer.x, otherPlayer.y
      );
      if (distance < shortestDistance) {
        shortestDistance = distance;
        closestPlayer = otherPlayer;
        foundSomeoneNearby = true;
      }
    });
  }

  if (foundSomeoneNearby && this.currentlyNear !== closestPlayer.playerId) {
    this.currentlyNear = closestPlayer.playerId;
    window.dispatchEvent(new CustomEvent("playerNearby", {
      detail: { id: closestPlayer.playerId, name: "Colleague" }
    }));
  } else if (!foundSomeoneNearby && this.currentlyNear !== null) {
    this.currentlyNear = null;
    window.dispatchEvent(new CustomEvent("playerLeft"));
  }
}