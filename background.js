// Keep background alive with a periodic task
let intervalId = setInterval(() => {}, 1000 * 60);
let globalReminderInterval = null;
let isGlobalReminderActive = false;

chrome.runtime.onInstalled.addListener(() => {
  console.log("stayproductive extension installed");
});

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "promptShown") {
    chrome.storage.sync.get(["stats"], (data) => {
      const stats = data.stats || { totalPrompts: 0, successfulAnswers: 0, timeSpent: 0 };
      stats.totalPrompts = (stats.totalPrompts || 0) + 1;
      chrome.storage.sync.set({ stats: stats });
    });
  } else if (message.type === "promptAnswered") {
    if (message.success) {
      chrome.storage.sync.get(["stats"], (data) => {
        const stats = data.stats || { totalPrompts: 0, successfulAnswers: 0, timeSpent: 0 };
        stats.successfulAnswers = (stats.successfulAnswers || 0) + 1;
        chrome.storage.sync.set({ stats: stats });
      });
      
      // If prompt was answered correctly, hide prompts on all tabs
      chrome.tabs.query({}, (tabs) => {
        tabs.forEach(tab => {
          chrome.tabs.sendMessage(tab.id, { type: "hidePrompt" }).catch(() => {
            // Ignore errors for tabs that don't have the content script
          });
        });
      });
    }
  }
});

// Start global reminder system
function startGlobalReminders() {
  if (!isGlobalReminderActive) {
    isGlobalReminderActive = true;
    
    // Initial delay
    setTimeout(() => {
      showGlobalPrompt();
      
      // Set up interval for recurring prompts
      if (!globalReminderInterval) {
        globalReminderInterval = setInterval(() => {
          showGlobalPrompt();
        }, 180000); // 3 minutes
      }
    }, 10000); // 10 second initial delay
  }
}

// Show prompt on all tabs simultaneously
function showGlobalPrompt() {
  chrome.tabs.query({}, (tabs) => {
    tabs.forEach(tab => {
      chrome.tabs.sendMessage(tab.id, { type: "showGlobalPrompt" }).catch(() => {
        // Ignore errors for tabs that don't have the content script
      });
    });
  });
}

// Stop global reminders
function stopGlobalReminders() {
  isGlobalReminderActive = false;
  if (globalReminderInterval) {
    clearInterval(globalReminderInterval);
    globalReminderInterval = null;
  }
}

// Listen for tab updates to start/stop reminders
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete') {
    // Check if we should start global reminders
    chrome.storage.sync.get(["extensionEnabled"], (data) => {
      const extensionEnabled = data.extensionEnabled !== false;
      if (extensionEnabled) {
        startGlobalReminders();
      }
    });
  }
});

// Start reminders when extension loads
chrome.storage.sync.get(["extensionEnabled"], (data) => {
  const extensionEnabled = data.extensionEnabled !== false;
  if (extensionEnabled) {
    startGlobalReminders();
  }
});
