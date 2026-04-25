let mic;
let fft;
let isStarted = false;
let time = 0;

function setup() {
  let cnv = createCanvas(windowWidth, windowHeight);
  cnv.id('chromaWeave-canvas');
  
  colorMode(HSB, 360, 100, 100, 1);
  rectMode(CENTER); 
  noFill();
  
  mic = new p5.AudioIn();
  fft = new p5.FFT(0.8, 64); 
  fft.setInput(mic);
}

function draw() {
  background(0); 

  // --- NAVIGATION UI ---
  drawNavigation();

  if (!isStarted) {
    drawSyncPrompt();
    return;
  }

  // --- GENERATIVE SYSTEM ---
  fft.analyze();
  let vol = mic.getLevel();
  let bass = fft.getEnergy("bass");     
  let treble = fft.getEnergy("treble"); 

  let cols = 8;
  let rows = 8;
  let w = width / cols;
  let h = height / rows;

  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < rows; j++) {
      push();
      translate(i * w + w / 2, j * h + h / 2);
      
      let noiseVal = noise(i * 0.1, j * 0.1, time * 0.5);
      let cellHue = map(noiseVal, 0, 1, 0, 360); 
      let cellSat = map(bass, 0, 255, 40, 90);
      let cellBrigh = map(vol, 0, 0.5, 60, 100);
      
      stroke(cellHue, cellSat, cellBrigh, 0.8);
      strokeWeight(max(1, vol * 20));

      let angleOffset = map(noiseVal, 0, 1, -PI, PI);
      rotate(angleOffset + (vol * 1.5));

      let cellSize = map(bass, 0, 255, 20, w * 1.2);
      let morph = map(treble, 0, 255, cellSize * 0.2, cellSize * 1.5);
      
      rect(0, 0, cellSize, morph, 4);
      pop();
    }
  }
  
  time += 0.01;
}

function drawNavigation() {
  push();
  textFont('Inter');
  noStroke();
  textAlign(RIGHT, TOP);

  // 1. Home Link (Top Right)
  // Hitbox check centered around the "HOME" text area
  let isOverHome = (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55);
  
  textSize(14);
  textStyle(BOLD);
  fill(255, isOverHome ? 255 : 180); 
  text("HOME", width - 40, 40);

  // 2. Variation Label (Muted text below HOME)
  textSize(11);
  textStyle(NORMAL);
  fill(255, 100); 
  text("VARIATION 01", width - 40, 62);
  
  if (isOverHome) cursor(HAND); 
  pop();
}

function mousePressed() {
  // Check for Home Click (Top Right Hitbox)
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return;
  }

  if (!isStarted) initAudio();
}

function touchStarted() {
  if (mouseX > width - 100 && mouseX < width - 40 && mouseY > 30 && mouseY < 55) {
    window.location.href = 'https://riannaphillips152-crypto.github.io/CHROMAWEAVE/';
    return false;
  }

  if (!isStarted) initAudio();
  return false; 
}

function initAudio() {
  userStartAudio().then(() => {
    mic.start(); 
    isStarted = true;
  }).catch((err) => {
    console.error("Mic access error:", err);
  });
}

function drawSyncPrompt() {
  push();
  stroke(0, 0, 100, 0.5); 
  noFill();
  translate(width/2, height/2);
  circle(0, 0, 60 + sin(frameCount * 0.1) * 15);
  
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(11);
  textFont('Inter');
  text("TOUCH TO START WEAVE", 0, 0);
  pop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
