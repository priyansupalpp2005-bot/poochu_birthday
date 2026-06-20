// TIMER
let time = 10;
let timerElement = document.getElementById("timer");
// show initial
timerElement.innerText = time;
let countdown = setInterval(() => {
  time--;
  timerElement.innerText = time;

  if (time <= 0) {
    clearInterval(countdown);
    document.getElementById("timerScreen").style.display = "none";
    document.getElementById("lockScreen").style.display = "flex";
  }
}, 1000);



function checkPassword() {
  let pass = document.getElementById("password").value;

  if (pass === "21062006") {
    document.getElementById("lockScreen").style.display = "none";
    document.getElementById("mainContent").style.display = "block";

    // ✅ ENABLE SCROLL
    document.body.style.overflow = "auto";
    document.body.classList.remove("no-scroll");

  } else {
    alert("Wrong password 😅");
  }
}

// When timer ends → still no scroll (lock screen)

// When unlocked:
// CREATE FLOATING HEARTS (inside timer screen)
function createHearts() {
  const container = document.querySelector('#timerScreen .hearts');
  if (!container) return;

  const heart = document.createElement('span');
  heart.textContent = '❤️';
  const left = Math.random() * 100; // percent across full width
  heart.style.left = left + 'vw';
  heart.style.fontSize = (Math.random() * 24 + 12) + 'px';
  heart.style.opacity = 0.95;

  container.appendChild(heart);

  setTimeout(() => heart.remove(), 6200);
}

setInterval(createHearts, 450);

/* ASSET MANAGER: load saved assets from localStorage if available */
let currentVideoObjectUrl = null;


function setBirthdayVideoSource(sourceUrl) {
  const video = document.getElementById('birthdayVideo');
  const src = document.getElementById('videoSource');
  if (!video || !src) return;

  if (currentVideoObjectUrl) {
    URL.revokeObjectURL(currentVideoObjectUrl);
    currentVideoObjectUrl = null;
  }

  src.src = sourceUrl;
  video.load();
}

function loadVideoFromFolder() {
  return new Promise((resolve) => {
    const path = 'video/message.mp4';
    const video = document.getElementById('birthdayVideo');
    const src = document.getElementById('videoSource');
    if (!video || !src) {
      return resolve(false);
    }

    let resolved = false;
    const cleanup = () => {
      video.removeEventListener('error', onError);
      video.removeEventListener('loadedmetadata', onLoaded);
      video.removeEventListener('canplaythrough', onLoaded);
    };

    const onError = () => {
      if (resolved) return;
      resolved = true;
      cleanup();
      resolve(false);
    };

    const onLoaded = () => {
      if (resolved) return;
      resolved = true;
      cleanup();
      resolve(true);
    };

    video.addEventListener('error', onError);
    video.addEventListener('loadedmetadata', onLoaded);
    video.addEventListener('canplaythrough', onLoaded);

    if (currentVideoObjectUrl) {
      URL.revokeObjectURL(currentVideoObjectUrl);
      currentVideoObjectUrl = null;
    }
    src.src = path;
    video.load();

    setTimeout(() => {
      if (!resolved) {
        resolved = true;
        cleanup();
        resolve(true);
      }
    }, 2000);
  });
}

async function loadSavedAssets() {
  // teddy
  const teddy = localStorage.getItem('asset_teddy');
  if (teddy) { const el = document.querySelector('.teddy'); if (el) el.src = teddy; }
  // lockphoto
  const lock = localStorage.getItem('asset_lock');
  if (lock) { const el = document.querySelector('.lock-photo'); if (el) el.src = lock; }
  // waiting background
  const waitingBg = localStorage.getItem('asset_waiting_bg');
  if (waitingBg) {
    const bg = document.querySelector('.bg-animated'); if (bg) bg.style.backgroundImage = `url(${waitingBg})`;
  }
  // lock background
  const lockBg = localStorage.getItem('asset_lock_bg');
  if (lockBg) {
    const overlay = document.querySelector('#lockScreen .lock-overlay'); if (overlay) overlay.style.backgroundImage = `url(${lockBg})`, overlay.style.backgroundSize='cover', overlay.style.backgroundPosition='center';
  }
  // video
  const folderVideoLoaded = await loadVideoFromFolder();
  if (!folderVideoLoaded) {
    const videoData = localStorage.getItem('asset_video');
    if (videoData) {
      const video = document.getElementById('birthdayVideo');
      const src = document.getElementById('videoSource');
      if (video && src) {
        src.src = videoData;
        video.load();
      }
    }
  }
  // gallery
  const galleryData = localStorage.getItem('asset_gallery');
  if (galleryData) {
    try {
      const arr = JSON.parse(galleryData);
      const imgs = document.querySelectorAll('.gallery img');
      for (let i=0;i<imgs.length;i++) { if (arr[i]) imgs[i].src = arr[i]; }
      if (arr.length > imgs.length) {
        const gallery = document.querySelector('.gallery');
        for (let i=imgs.length;i<arr.length;i++) { const img = document.createElement('img'); img.src = arr[i]; img.alt = 'memory'; gallery.appendChild(img); }
      }
    } catch(e) { console.warn('Invalid gallery data', e); }
  }
}


// Upload controls removed from the page. Existing written content, photos, and video remain unchanged.

// Load saved assets on page load
window.addEventListener('DOMContentLoaded', async () => {
  // first prune gallery as requested, then load saved assets into the page
  pruneGalleryKeepFirstAndFourth();
  await loadSavedAssets();
});

// If user uploaded duplicate images and wants to keep only 1st and 4th, prune gallery accordingly.
function pruneGalleryKeepFirstAndFourth() {
  const raw = localStorage.getItem('asset_gallery');
  if (!raw) return;
  try {
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr) || arr.length === 0) return;
    const newArr = [];
    if (arr[0]) newArr.push(arr[0]);
    if (arr[3]) newArr.push(arr[3]);
    // if there's only one entry keep it
    if (newArr.length === 0 && arr.length > 0) newArr.push(arr[0]);
    localStorage.setItem('asset_gallery', JSON.stringify(newArr));
    loadSavedAssets();
    console.log('Pruned gallery to keep 1st and 4th items.');
  } catch(e) { console.warn('Failed to prune gallery', e); }
}

// Run prune once on load if a specific flag is set (user requested prune)
if (localStorage.getItem('prune_keep_1_and_4') === 'true') {
  window.addEventListener('DOMContentLoaded', pruneGalleryKeepFirstAndFourth);
}

