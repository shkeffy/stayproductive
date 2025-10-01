let lastServerId = null;
let reminderInterval = null;
let isReminderActive = false;
let isPageLoaded = false;
let promptDiv = null;
let currentPrompt = "";

// Random sentences instead of questions
const productivityPrompts = [
    "The quick brown fox jumps over the lazy dog.",
    "Success requires dedication and consistent effort every single day.",
    "Time management is the foundation of all productivity and achievement.",
    "Focus is a muscle that gets stronger with practice and repetition.",
    "Every moment spent on distractions is a moment stolen from your goals.",
    "Discipline is choosing between what you want now and what you want most.",
    "Productivity is not about doing more things but doing the right things.",
    "The best time to plant a tree was twenty years ago, the second best time is now.",
    "Your future self will thank you for the choices you make today.",
    "Consistency beats intensity when it comes to building lasting habits.",
    "Progress is made one small step at a time, not giant leaps.",
    "The only way to do great work is to love what you do.",
    "Excellence is not a skill, it is an attitude that becomes a habit.",
    "Success is the sum of small efforts repeated day in and day out.",
    "The difference between ordinary and extraordinary is that little extra effort.",
    "You are never too old to set another goal or to dream a new dream.",
    "The way to get started is to quit talking and begin doing.",
    "Don't watch the clock, do what it does and keep going.",
    "The only impossible journey is the one you never begin.",
    "Believe you can and you're halfway there to achieving your dreams.",
    "Success is not final, failure is not fatal, it is the courage to continue that counts.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "It is during our darkest moments that we must focus to see the light.",
    "The only way to do great work is to love what you do passionately.",
    "Innovation distinguishes between a leader and a follower in any field.",
    "Your limitation is only your imagination when it comes to achieving goals.",
    "The way to get started is to quit talking and begin taking action.",
    "Don't be pushed around by the fears in your mind, be led by the dreams in your heart.",
    "The only person you are destined to become is the person you decide to be.",
    "Life is what happens to you while you're busy making other plans.",
    "The future depends on what you do today, not tomorrow or next week.",
    "Success is walking from failure to failure with no loss of enthusiasm.",
    "The only impossible journey is the one you never begin to take.",
    "You miss one hundred percent of the shots you don't take in life.",
    "The way to get started is to quit talking and begin doing immediately.",
    "Don't let yesterday take up too much of today's valuable time.",
    "The only way to do great work is to love what you do completely.",
    "Your time is limited, so don't waste it living someone else's life.",
    "The difference between ordinary and extraordinary is that little extra.",
    "Success is not about being the best, it's about being better than yesterday.",
    "The only person you are destined to become is the person you decide to become.",
    "Life is ten percent what happens to you and ninety percent how you respond.",
    "The future belongs to those who believe in the beauty of their dreams.",
    "It is during our darkest moments that we must focus to see the light ahead.",
    "The only way to do great work is to love what you do with passion.",
    "Innovation distinguishes between a leader and a follower in any industry.",
    "Your limitation is only your imagination when it comes to achieving success.",
    "The way to get started is to quit talking and begin taking immediate action."
];

function getCurrentSite() {
  const hostname = window.location.hostname;
  const pathname = window.location.pathname;
  const fullUrl = hostname + pathname;
  
  return {
    hostname: hostname,
    pathname: pathname,
    fullUrl: fullUrl,
    discordServerId: hostname === 'discord.com' ? pathname.match(/^\/channels\/(\d+)/)?.[1] : null
  };
}

function isSiteBlocked() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["blockedSites"], (data) => {
      const blockedSites = data.blockedSites || [];
      const currentSite = getCurrentSite();
      
      for (const blockedSite of blockedSites) {
        if (blockedSite.type === 'domain' && currentSite.hostname === blockedSite.value) {
          resolve(true);
          return;
        }
        if (blockedSite.type === 'path' && currentSite.fullUrl.startsWith(blockedSite.value)) {
          resolve(true);
          return;
        }
        if (blockedSite.type === 'discord_server' && currentSite.discordServerId === blockedSite.value) {
          resolve(true);
          return;
        }
      }
      
      resolve(false);
    });
  });
}

function shouldShowReminder() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["blacklistedSites", "whitelistedSites"], (data) => {
      const blacklistedSites = data.blacklistedSites || [];
      const whitelistedSites = data.whitelistedSites || [];
      const currentSite = getCurrentSite();
      
      // Check whitelist first (overrides blacklist)
      for (const whitelistedSite of whitelistedSites) {
        if (whitelistedSite.type === 'domain' && currentSite.hostname === whitelistedSite.value) {
          resolve(false);
          return;
        }
        if (whitelistedSite.type === 'path' && currentSite.fullUrl.startsWith(whitelistedSite.value)) {
          resolve(false);
          return;
        }
        if (whitelistedSite.type === 'discord_server' && currentSite.discordServerId === whitelistedSite.value) {
          resolve(false);
          return;
        }
      }
      
      // Check blacklist
      for (const blacklistedSite of blacklistedSites) {
        if (blacklistedSite.type === 'domain' && currentSite.hostname === blacklistedSite.value) {
          resolve(true);
          return;
        }
        if (blacklistedSite.type === 'path' && currentSite.fullUrl.startsWith(blacklistedSite.value)) {
          resolve(true);
          return;
        }
        if (blacklistedSite.type === 'discord_server' && currentSite.discordServerId === blacklistedSite.value) {
          resolve(true);
          return;
        }
      }
      
      resolve(false);
    });
  });
}

function getCustomMessage() {
  return new Promise((resolve) => {
    chrome.storage.sync.get(["customMessages"], (data) => {
      const customMessages = data.customMessages || [];
      if (customMessages.length > 0) {
        const randomMessage = customMessages[Math.floor(Math.random() * customMessages.length)];
        resolve(randomMessage);
      } else {
        resolve(null);
      }
    });
  });
}

function disableCopyPaste(element) {
  // Disable all copy/paste methods
  element.addEventListener('paste', (e) => {
    e.preventDefault();
    return false;
  });
  
  element.addEventListener('copy', (e) => {
    e.preventDefault();
    return false;
  });
  
  element.addEventListener('cut', (e) => {
    e.preventDefault();
    return false;
  });
  
  element.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    return false;
  });
  
  element.addEventListener('selectstart', (e) => {
    e.preventDefault();
    return false;
  });
  
  element.addEventListener('dragstart', (e) => {
    e.preventDefault();
    return false;
  });
  
  // Disable keyboard shortcuts
  element.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'a')) {
      e.preventDefault();
      return false;
    }
  });
}

function createPromptDiv() {
  if (!promptDiv) {
    promptDiv = document.createElement("div");
    promptDiv.id = "productivityPrompt";
    promptDiv.innerHTML = `
      <div class="prompt-content">
        <div class="prompt-header">
          <h3>stayproductive</h3>
          <button class="close-btn" id="closePrompt"></button>
        </div>
        <div class="custom-message" id="customMessage" style="display: none;"></div>
        <div class="prompt-question" id="promptQuestion"></div>
        <div class="prompt-input-section">
          <input type="text" id="promptInput" placeholder="Type the exact sentence above..." maxlength="200" autocomplete="off" spellcheck="false">
          <button id="submitPrompt">Submit</button>
        </div>
        <div class="prompt-footer">
          <small>You must type the exact sentence to dismiss this prompt</small>
        </div>
      </div>
    `;
    document.body.appendChild(promptDiv);
    
    // Disable copy/paste on the entire prompt
    disableCopyPaste(promptDiv);
    
    // Disable copy/paste on the prompt question specifically
    const promptQuestion = document.getElementById('promptQuestion');
    disableCopyPaste(promptQuestion);
    
    // Disable copy/paste on the input
    const input = document.getElementById('promptInput');
    disableCopyPaste(input);
    
    document.getElementById('closePrompt').addEventListener('click', () => {
      showPrompt();
    });
    
    document.getElementById('submitPrompt').addEventListener('click', () => {
      const input = document.getElementById('promptInput');
      if (input.value.trim() === currentPrompt) {
        hidePrompt();
        // Notify background script that prompt was answered correctly
        chrome.runtime.sendMessage({ type: "promptAnswered", success: true });
      } else {
        const submitBtn = document.getElementById('submitPrompt');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Try Again';
        submitBtn.style.backgroundColor = '#e74c3c';
        setTimeout(() => {
          submitBtn.textContent = originalText;
          submitBtn.style.backgroundColor = '#27ae60';
        }, 1000);
        // Notify background script that prompt was answered incorrectly
        chrome.runtime.sendMessage({ type: "promptAnswered", success: false });
      }
    });
    
    document.getElementById('promptInput').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        const input = document.getElementById('promptInput');
        if (input.value.trim() === currentPrompt) {
          hidePrompt();
          // Notify background script that prompt was answered correctly
          chrome.runtime.sendMessage({ type: "promptAnswered", success: true });
        } else {
          const submitBtn = document.getElementById('submitPrompt');
          const originalText = submitBtn.textContent;
          submitBtn.textContent = 'Try Again';
          submitBtn.style.backgroundColor = '#e74c3c';
          setTimeout(() => {
            submitBtn.textContent = originalText;
            submitBtn.style.backgroundColor = '#27ae60';
          }, 1000);
          // Notify background script that prompt was answered incorrectly
          chrome.runtime.sendMessage({ type: "promptAnswered", success: false });
        }
      }
    });
  }
}

async function showPrompt() {
  if (!promptDiv) createPromptDiv();
  
  // Get completely random sentence
  const randomPrompt = productivityPrompts[Math.floor(Math.random() * productivityPrompts.length)];
  currentPrompt = randomPrompt;
  
  // Get custom message
  const customMessage = await getCustomMessage();
  const customMessageDiv = document.getElementById('customMessage');
  
  if (customMessage) {
    customMessageDiv.textContent = customMessage;
    customMessageDiv.style.display = 'block';
    disableCopyPaste(customMessageDiv);
  } else {
    customMessageDiv.style.display = 'none';
  }
  
  document.getElementById('promptQuestion').textContent = randomPrompt;
  document.getElementById('promptInput').value = '';
  
  promptDiv.classList.add('show');
  document.getElementById('promptInput').focus();
  
  // Notify background script that prompt was shown
  chrome.runtime.sendMessage({ type: "promptShown" });
}

function hidePrompt() {
  if (promptDiv) {
    promptDiv.classList.remove('show');
  }
}

async function updateReminder() {
  const isBlocked = await isSiteBlocked();
  const shouldShow = await shouldShowReminder();
  
  if (isBlocked) {
    showBlockedMessage();
    return;
  }
  
  if (!shouldShow) {
    isReminderActive = false;
    hidePrompt();
    if (reminderInterval) {
      clearInterval(reminderInterval);
      reminderInterval = null;
    }
    return;
  }
  
  // Don't start local reminders - let background script handle global timing
}

function showBlockedMessage() {
  if (!promptDiv) createPromptDiv();
  
  document.getElementById('promptQuestion').textContent = 'This site is blocked for productivity.';
  document.getElementById('promptInput').style.display = 'none';
  document.getElementById('submitPrompt').style.display = 'none';
  document.querySelector('.prompt-footer small').textContent = 'This site has been blocked to help maintain focus.';
  
  promptDiv.classList.add('show');
}

function checkSiteChange() {
  const currentSite = getCurrentSite();
  const siteKey = currentSite.fullUrl;
  
  if (siteKey !== lastServerId) {
    lastServerId = siteKey;
    updateReminder();
  }
}

// Listen for messages from background script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "showGlobalPrompt") {
    const shouldShow = shouldShowReminder();
    shouldShow.then(show => {
      if (show) {
        showPrompt();
      }
    });
  } else if (message.type === "hidePrompt") {
    hidePrompt();
  }
});

// Initialize immediately and keep checking
createPromptDiv();
setInterval(checkSiteChange, 1000);

// Start reminder system immediately
setTimeout(() => {
  isPageLoaded = true;
  updateReminder();
}, 1000);
