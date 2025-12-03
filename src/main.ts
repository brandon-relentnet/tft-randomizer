// src/main.ts
import './style.css';
import {
  ALL_CHAMPIONS,
  type Champion,
  LS_BANNED_KEY,
  LS_COOLDOWN_KEY,
  LS_CURRENT_TARGET_KEY,
} from './data/champions';

// --- STATE MANAGEMENT ---
let bannedChampions: string[] = JSON.parse(localStorage.getItem(LS_BANNED_KEY) || '[]');
let cooldownChampions: string[] = JSON.parse(localStorage.getItem(LS_COOLDOWN_KEY) || '[]');
let currentTargetId: string | null = localStorage.getItem(LS_CURRENT_TARGET_KEY);

// --- DOM ELEMENTS ---
const rollButton = document.getElementById('roll-button') as HTMLButtonElement;
const spinnerDisplay = document.getElementById('spinner-display') as HTMLElement;
const spinnerTrack = document.getElementById('spinner-track') as HTMLElement;
const targetSection = document.getElementById('target-section') as HTMLElement;
const targetDisplay = document.getElementById('target-display') as HTMLElement;
const targetName = document.getElementById('target-name') as HTMLElement;
const top4Button = document.getElementById('top4-button') as HTMLButtonElement;
const bot4Button = document.getElementById('bot4-button') as HTMLButtonElement;
const bannedGrid = document.getElementById('banned-champs-grid') as HTMLElement;
const cooldownGrid = document.getElementById('cooldown-champs-grid') as HTMLElement;
const bannedCount = document.getElementById('banned-count') as HTMLElement;
const cooldownCount = document.getElementById('cooldown-count') as HTMLElement;
const messageDisplay = document.getElementById('message-display') as HTMLElement;

// --- UTILITY FUNCTIONS ---
function saveState() {
  localStorage.setItem(LS_BANNED_KEY, JSON.stringify(bannedChampions));
  localStorage.setItem(LS_COOLDOWN_KEY, JSON.stringify(cooldownChampions));
  if (currentTargetId) {
    localStorage.setItem(LS_CURRENT_TARGET_KEY, currentTargetId);
  } else {
    localStorage.removeItem(LS_CURRENT_TARGET_KEY);
  }
  renderGrids();
}

function findChampion(id: string): Champion | undefined {
    return ALL_CHAMPIONS.find(c => c.id === id);
}

function showMessage(message: string, type: 'success' | 'error' | 'info' = 'info') {
  messageDisplay.textContent = message;
  messageDisplay.classList.remove('hidden', 'bg-green-500', 'bg-red-500', 'bg-blue-500'); // Clear previous styles
  
  if (type === 'success') {
    messageDisplay.classList.add('bg-green-500');
  } else if (type === 'error') {
    messageDisplay.classList.add('bg-red-500');
  } else {
    messageDisplay.classList.add('bg-blue-500'); // 'info' or default
  }
  messageDisplay.classList.remove('hidden');

  setTimeout(() => {
    messageDisplay.classList.add('hidden');
    messageDisplay.textContent = '';
  }, 5000); // Hide after 5 seconds
}

function createChampionIcon(champ: Champion, status: 'banned' | 'cooldown' | 'target'): string {
  const baseClass = 'w-12 h-12 rounded-full border-2 transition duration-200';
  const statusClasses = {
    banned: 'border-red-500 filter grayscale opacity-50',
    cooldown: 'border-blue-400 opacity-90',
    target: 'border-yellow-500 ring-4 ring-yellow-500'
  };
  // NOTE: You will need to replace the 'image' path with your actual asset path!
  return `
    <div class="flex flex-col items-center">
      <img 
        src="/champions/${champ.image}" 
        alt="${champ.name}" 
        class="${baseClass} ${statusClasses[status]}"
        title="${champ.name}"
      />
      <span class="text-xs mt-1 text-gray-400">${champ.cost}c</span>
    </div>
  `;
}

// --- RENDERING FUNCTIONS ---
function renderGrids() {
  const bannedChamps = ALL_CHAMPIONS.filter(c => bannedChampions.includes(c.id));
  const cooldownChamps = ALL_CHAMPIONS.filter(c => cooldownChampions.includes(c.id));

  bannedGrid.innerHTML = bannedChamps.map(c => createChampionIcon(c, 'banned')).join('');
  cooldownGrid.innerHTML = cooldownChamps.map(c => createChampionIcon(c, 'cooldown')).join('');

  bannedCount.textContent = bannedChampions.length.toString();
  cooldownCount.textContent = cooldownChampions.length.toString();
}

function renderTarget() {
  const targetChamp = currentTargetId ? findChampion(currentTargetId) : undefined;
  
  if (targetChamp) {
    targetSection.classList.remove('hidden');
    // For the larger display, use a simple div with background image logic (or update the <img> tag)
    // For simplicity, we will update the innerHTML with a large version of the icon
    targetDisplay.innerHTML = createChampionIcon(targetChamp, 'target').replace('w-12 h-12', 'w-full h-full').replace('text-xs mt-1', 'hidden');
    targetName.textContent = targetChamp.name;
    rollButton.parentElement?.classList.add('hidden');
  } else {
    targetSection.classList.add('hidden');
    rollButton.parentElement?.classList.remove('hidden');
  }
}

// --- CORE LOGIC ---
function rollNewTarget() {
  const availableChamps = ALL_CHAMPIONS.filter(c => 
    !bannedChampions.includes(c.id) && !cooldownChampions.includes(c.id)
  );

  if (availableChamps.length === 0) {
    showMessage("Congratulations! You have banned or secured all champions. Series complete!", 'success');
    return;
  }

  rollButton.disabled = true;
  spinnerTrack.innerHTML = ''; // Clear previous images
  spinnerTrack.style.transition = 'none'; // Reset transition
  spinnerTrack.style.transform = 'translateX(0)'; // Reset position

  const targetChampion = availableChamps[Math.floor(Math.random() * availableChamps.length)];
  currentTargetId = targetChampion.id;

  const SPIN_DURATION_MS = 4000; // Total spin duration
  const NUM_RANDOM_CHAMPS = 50; // Number of random champs to scroll through

  const spinSequence: Champion[] = [];
  for (let i = 0; i < NUM_RANDOM_CHAMPS; i++) {
    spinSequence.push(ALL_CHAMPIONS[Math.floor(Math.random() * ALL_CHAMPIONS.length)]);
  }
  // Add target champion multiple times to ensure it appears in the final "landing" section
  // Add it in the middle of a short sequence to make the landing smoother
  spinSequence.push(availableChamps[Math.floor(Math.random() * availableChamps.length)]); // Pre-target random
  spinSequence.push(targetChampion); // The actual target
  spinSequence.push(availableChamps[Math.floor(Math.random() * availableChamps.length)]); // Post-target random
  spinSequence.push(availableChamps[Math.floor(Math.random() * availableChamps.length)]); // Post-target random

  // Populate spinner track with images
  spinSequence.forEach(champ => {
    const img = document.createElement('img');
    img.src = `/champions/${champ.image}`;
    img.alt = champ.name;
    img.title = champ.name;
    spinnerTrack.appendChild(img);
  });

  // Defer calculation and animation to ensure images are rendered (with an extra small delay)
  setTimeout(() => { // Added setTimeout here
    requestAnimationFrame(() => {
      // Retrieve actual rendered width of one image (including margins)
      const firstImage = spinnerTrack.children[0] as HTMLElement;
      // Check if firstImage exists and has width, otherwise use a fallback or throw error
      if (!firstImage || firstImage.offsetWidth === 0) {
          console.error("Spinner images not rendered correctly or have zero width.");
          rollButton.disabled = false;
          return;
      }
      const actualImageWidth = firstImage.offsetWidth + 
                               parseFloat(window.getComputedStyle(firstImage).marginLeft) + 
                               parseFloat(window.getComputedStyle(firstImage).marginRight);

      // Ensure spinnerDisplay.offsetWidth is correctly obtained and not zero
      const displayWidth = spinnerDisplay.offsetWidth;
      if (displayWidth === 0) {
          console.error("spinnerDisplay has zero width.");
          rollButton.disabled = false;
          return;
      }

      const updatedFinalPositionOffset = (displayWidth / 2) - (actualImageWidth / 2);
      const targetIndexInSequence = NUM_RANDOM_CHAMPS + 1; // Target is at this 0-indexed position
      const totalScrollDistance = (targetIndexInSequence * actualImageWidth) - updatedFinalPositionOffset;

      console.log('--- Animation Debug Info (After Render) ---');
      console.log('spinnerDisplay.offsetWidth:', displayWidth);
      console.log('actualImageWidth (calculated):', actualImageWidth);
      console.log('firstImage.offsetWidth:', firstImage.offsetWidth);
      console.log('firstImage.marginLeft:', parseFloat(window.getComputedStyle(firstImage).marginLeft));
      console.log('firstImage.marginRight:', parseFloat(window.getComputedStyle(firstImage).marginRight));
      console.log('updatedFinalPositionOffset:', updatedFinalPositionOffset);
      console.log('targetIndexInSequence:', targetIndexInSequence);
      console.log('totalScrollDistance:', totalScrollDistance);
      console.log('spinnerTrack.children.length:', spinnerTrack.children.length);
      console.log('Target Champion:', targetChampion.name);
      console.log('--- End Debug Info (After Render) ---');
      
      spinnerTrack.style.transition = `transform ${SPIN_DURATION_MS / 1000}s cubic-bezier(0.25, 0.1, 0.25, 1)`;
      spinnerTrack.style.transform = `translateX(-${totalScrollDistance}px)`;
    });
  }, 50); // Small delay to allow images to potentially render
  
  setTimeout(() => {
    rollButton.disabled = false;
    saveState();
    renderTarget();
    showMessage(`${targetChampion.name} has been selected!`, 'info');
    // Clear spinner track after a short delay so the target image can be shown clearly in targetDisplay
    setTimeout(() => {
      spinnerTrack.innerHTML = '';
      spinnerTrack.style.transition = 'none'; // Reset transition
      spinnerTrack.style.transform = 'translateX(0)'; // Reset position
    }, 1000); // Wait 1 second after animation ends
  }, SPIN_DURATION_MS);
}

function handleTop4() {
  if (!currentTargetId) return;

  // 1. Move the champion from the general pool to the cooldown/safe pool
  if (!cooldownChampions.includes(currentTargetId)) {
    cooldownChampions.push(currentTargetId);
  }
  
  // 2. Clear the current target
  currentTargetId = null;

  showMessage("SUCCESS! Champion is safe and on cooldown!", 'success');
  saveState();
  renderTarget();
}

function handleBot4() {
  if (!currentTargetId) return;
  
  // 1. Permanently ban the champion
  if (!bannedChampions.includes(currentTargetId)) {
    bannedChampions.push(currentTargetId);
  }
  // 2. Remove it from the cooldown pool if it was somehow there (cleanup)
  cooldownChampions = cooldownChampions.filter(id => id !== currentTargetId);

  // 3. Clear the current target
  currentTargetId = null;

  showMessage("FAILURE! Champion is permanently BANNED!", 'error');
  saveState();
  renderTarget();
}

// --- INITIALIZATION ---
function init() {
  rollButton.addEventListener('click', rollNewTarget);
  top4Button.addEventListener('click', handleTop4);
  bot4Button.addEventListener('click', handleBot4);

  // Initial load
  renderGrids();
  renderTarget();
  
  // If the target was set from a previous session, inform the user
  if (currentTargetId) {
    showMessage(`Welcome back! Your current forced unit is ${findChampion(currentTargetId)?.name}. Time to play!`, 'info');
  }
}

init();