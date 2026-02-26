var FLOWER_IMAGES = [
  "assets/img/flower1.png",
  "assets/img/flower2.png",
  "assets/img/flower3.png",
  "assets/img/flower4.png",
  "assets/img/flower5.png",
  "assets/img/flower6.png",
  "assets/img/flower7.png",
  "assets/img/flower8.png"
];

// Asset paths and messages come from config.js
var LIAM_IMG = CONFIG.confettiImage;

var ALL_NOTES = [];
var NUM_FLOWERS = 0;

function shuffle(arr) {
  var a = arr.slice();
  for (var i = a.length-1; i > 0; i--) {
    var j = Math.floor(Math.random()*(i+1));
    var t = a[i]; a[i]=a[j]; a[j]=t;
  }
  return a;
}

function buildImgAssignment() {
  var pool = [];
  while (pool.length < NUM_FLOWERS) pool = pool.concat([0,1,2,3,4,5,6,7]);
  return shuffle(pool.slice(0, NUM_FLOWERS));
}

/*
  LAYOUT — key insight:
  The bouquet wrap images are 1024x1536 (2:3 aspect), fixed at 440px wide.
  The cone OPENING (where stems stick out) is at roughly
  y = 17% of image height, spanning about x = 28%..72% of image width.
  We position all flowers so their BOTTOM edge lands at that opening line,
  then fan them upward. wrap-front (z-index:11) covers the lower stem portions.
*/
function getFlowerLayout() {
  var vw = window.innerWidth;
  var vh = window.innerHeight;

  // Fixed wrap dimensions — does not change with window size
  var wrapW = 440;
  var wrapH = wrapW * (1536 / 1024);  // = 660px (2:3 aspect ratio)
  var wrapLeft = (vw - wrapW) / 2;

  // bottom: 30px means wrap bottom is at vh-30, so top is at vh-30-wrapH
  var wrapTop = vh - wrapH - 30;

  // The cone opening in the image is at ~33% from top of image
  // and spans ~28% to 72% horizontally
  var openingY     = wrapTop + wrapH * 0.33;   // Y where stems emerge
  var openingLeft  = wrapLeft + wrapW * 0.28;  // left edge of opening
  var openingRight = wrapLeft + wrapW * 0.72;  // right edge of opening
  var openingCX    = (openingLeft + openingRight) / 2;
  var openingHW    = (openingRight - openingLeft) / 2;

  // Fixed flower size — does not change with window size
  var fH = 230;
  var fW = 230;

  // 22 flowers in 3 rows staggered into the cone
  // Row depths go progressively INTO the cone (higher Y = deeper inside)
  var rows = [
    { n:8, depthFrac:0.00, spreadFrac:1.00, rotMax:50 },  // back row, full spread
    { n:8, depthFrac:0.06, spreadFrac:0.72, rotMax:36 },  // mid row, tighter
    { n:6, depthFrac:0.13, spreadFrac:0.44, rotMax:20 }   // front row, narrow
  ];

  var positions = [];
  var rowZ = [5, 7, 9];

  rows.forEach(function(row, ri) {
    for (var i = 0; i < row.n; i++) {
      var t = row.n === 1 ? 0 : (i / (row.n - 1) - 0.5) * 2; // -1..1
      var rot    = t * row.rotMax;
      // horizontal position inside the opening
      var stemCX = openingCX + t * openingHW * row.spreadFrac;
      // vertical: stem base is AT the opening line + depth into cone
      var stemBaseY = openingY + wrapH * row.depthFrac;
      // flower bottom = stemBaseY, flower top = stemBaseY - fH
      positions.push({
        left:  stemCX - fW / 2,
        top:   stemBaseY - fH,
        w: fW, h: fH,
        rot:   rot,
        zIdx:  rowZ[ri]
      });
    }
  });

  return positions;
}

var letterDismissed = false;
var activeFlowerIdx = null;
var flowerData = [];

function initFlowers() {
  var positions = getFlowerLayout();
  var notes     = shuffle(ALL_NOTES.slice());
  var imgAssign = buildImgAssignment();
  flowerData = positions.map(function(pos, i) {
    return {
      left:pos.left, top:pos.top, w:pos.w, h:pos.h,
      rot:pos.rot, zIdx:pos.zIdx,
      imgIdx:imgAssign[i], note:notes[i], read:false
    };
  });
  renderFlowers();
  updateProgress();
}

function renderFlowers() {
  var scene = document.getElementById("scene");
  scene.querySelectorAll(".flower").forEach(function(el){ el.remove(); });
  var wrapFront = document.getElementById("wrap-front");

  flowerData.forEach(function(f, i) {
    var div = document.createElement("div");
    div.className = "flower" + (f.read ? " read" : "");
    div.dataset.idx = i;
    div.style.left      = f.left + "px";
    div.style.top       = f.top  + "px";
    div.style.width     = f.w    + "px";
    div.style.height    = f.h    + "px";
    div.style.zIndex    = f.zIdx;
    div.style.transform = "rotate(" + f.rot + "deg)";

    (function(flower, el, idx) {
      el.addEventListener("mouseenter", function() {
        if (flower.read) return;
        el.style.transition = "transform 0.32s cubic-bezier(0.34,1.56,0.64,1), filter 0.25s";
        el.style.transform  = "rotate("+flower.rot+"deg) translateY(-20px) scale(1.10)";
        el.style.filter     = "drop-shadow(0 14px 22px rgba(0,0,0,0.35))";
        el.style.zIndex     = 30;
      });
      el.addEventListener("mouseleave", function() {
        el.style.transform = "rotate("+flower.rot+"deg)";
        el.style.filter    = "";
        el.style.zIndex    = flower.zIdx;
      });
      if (!flower.read) {
        el.addEventListener("click", function(){ openFlower(idx); });
      }
    })(f, div, i);

    var img = document.createElement("img");
    img.src = FLOWER_IMAGES[f.imgIdx];
    img.alt = "flower"; img.draggable = false;
    div.appendChild(img);
    scene.insertBefore(div, wrapFront);
  });
}

/* -- CURSOR -- */
var cursor = document.getElementById("cursor");
var cursorImg = document.getElementById("cursor-img");
cursorImg.src = CONFIG.cursorBase;
document.addEventListener("mousemove", function(e){
  cursor.style.left = e.clientX+"px";
  cursor.style.top  = e.clientY+"px";
});
document.addEventListener("mousedown", function(){ cursorImg.src = CONFIG.cursorClick; });
document.addEventListener("mouseup",   function(){ cursorImg.src = CONFIG.cursorBase; });

/* -- LETTER -- */
document.getElementById("letter-overlay").addEventListener("click", function(){
  if (letterDismissed) return;
  letterDismissed = true;
  document.getElementById("letter-overlay").classList.add("slide-away");
  setTimeout(function(){ document.getElementById("letter-overlay").style.display="none"; }, 1100);
});

/* -- OPEN FLOWER -- */
function openFlower(idx) {
  if (!letterDismissed) return;
  var f = flowerData[idx];
  if (f.read) return;
  activeFlowerIdx = idx;
  document.getElementById("modal-flower-img").src = FLOWER_IMAGES[f.imgIdx];
  document.getElementById("note-text").textContent = f.note;
  document.getElementById("flower-modal").classList.add("open");
  spawnLiam();
}

document.getElementById("modal-backdrop").addEventListener("click", closeModal);

function closeModal() {
  if (activeFlowerIdx === null) return;
  var idx = activeFlowerIdx;
  document.getElementById("flower-modal").classList.remove("open");
  activeFlowerIdx = null;
  setTimeout(function() {
    var el = document.querySelector(".flower[data-idx=\"" + idx + "\"]");
    if (!el) return;
    el.classList.add("dismissing");
    flowerData[idx].read = true;
    setTimeout(function() {
      el.style.visibility = "hidden";
      el.classList.remove("dismissing");
      el.classList.add("read");
      updateProgress();
    }, 1000);
  }, 200);
}

/* -- PROGRESS -- */
function updateProgress() {
  var read = flowerData.filter(function(f){ return f.read; }).length;
  var el = document.getElementById("progress-hint");
  if (read === 0) {
    el.textContent = "";
  } else if (read === NUM_FLOWERS) {
    el.textContent = CONFIG.completionMessage;
  } else {
    el.textContent = read + " / " + NUM_FLOWERS + " flowers opened";
  }
}

/* -- LIAM PHOTO CONFETTI -- */
function spawnLiam() {
  for (var i = 0; i < 28; i++) {
    (function(i) {
      setTimeout(function() {
        var piece = document.createElement("div");
        piece.className = "liam-piece";
        var sz = 28 + Math.random() * 32;  // 28-60px squares
        piece.style.width  = sz + "px";
        piece.style.height = sz + "px";
        piece.style.left   = (5 + Math.random() * 90) + "vw";
        piece.style.top    = "-60px";
        piece.style.borderRadius = (Math.random() > 0.5 ? "50%" : "4px");
        piece.style.animationDuration = (2.0 + Math.random() * 2.2) + "s";
        piece.style.animationDelay   = "0s";
        piece.style.transform = "rotate(" + (Math.random()*360) + "deg)";

        var imgEl = document.createElement("img");
        imgEl.src = LIAM_IMG;
        imgEl.style.width  = "100%";
        imgEl.style.height = "100%";
        imgEl.style.objectFit = "cover";
        imgEl.style.display = "block";
        piece.appendChild(imgEl);

        document.body.appendChild(piece);
        piece.addEventListener("animationend", function(){ piece.remove(); });
      }, i * 60);
    })(i);
  }
}

/* -- CSV LOADING -- */
function parseCSV(text) {
  var rows = [];
  var i = 0;
  var len = text.length;
  while (i < len) {
    var row = [];
    while (i < len) {
      var field = '';
      if (text[i] === '"') {
        i++; // skip opening quote
        while (i < len) {
          if (text[i] === '"') {
            if (i + 1 < len && text[i + 1] === '"') {
              field += '"'; i += 2;  // escaped quote
            } else {
              i++; break;  // closing quote
            }
          } else {
            field += text[i++];
          }
        }
      } else {
        while (i < len && text[i] !== ',' && text[i] !== '\n' && text[i] !== '\r') {
          field += text[i++];
        }
        field = field.trim();
      }
      row.push(field);
      if (i < len && text[i] === ',') { i++; } else { break; }
    }
    if (i < len && text[i] === '\r') i++;
    if (i < len && text[i] === '\n') i++;
    if (row.length > 0 && !(row.length === 1 && row[0] === '')) rows.push(row);
  }
  return rows;
}

function loadCSVAndInit() {
  fetch(CONFIG.notesCSV)
    .then(function(r) { return r.text(); })
    .then(function(text) {
      var rows = parseCSV(text);
      // Skip header row; grab second column (index 1), trim whitespace
      ALL_NOTES = rows.slice(1)
        .filter(function(row) { return row.length >= 2; })
        .map(function(row) { return row[1].trim(); })
        .filter(function(note) { return note.length > 0; });
      NUM_FLOWERS = ALL_NOTES.length;
      initFlowers();
    })
    .catch(function(err) {
      console.error('Could not load notes.csv:', err);
    });
}

/* -- INIT -- */
document.title = "Word Bouquet for " + CONFIG.recipientName;
document.getElementById("letter-img").src = CONFIG.letterImage;
loadCSVAndInit();
window.addEventListener("resize", function() {
  if (ALL_NOTES.length > 0) initFlowers();
});
