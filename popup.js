document.addEventListener("DOMContentLoaded", () => {
    initializeTheme();
    initializeTabs();
    loadSettings();
    loadAllLists();
    loadCustomMessages();
    initializeListTypeSelector();
    initializeSiteTypeSelector();
    
    document.getElementById("addSiteBtn").addEventListener("click", addSite);
    document.getElementById("addMessageBtn").addEventListener("click", addMessage);
    document.getElementById("blacklistList").addEventListener("click", handleListClick);
    document.getElementById("whitelistList").addEventListener("click", handleListClick);
    document.getElementById("blockList").addEventListener("click", handleListClick);
    document.getElementById("messageList").addEventListener("click", handleMessageClick);
    document.getElementById("reminderInterval").addEventListener("change", saveSettings);
    document.getElementById("initialDelay").addEventListener("change", saveSettings);
    document.getElementById("promptType").addEventListener("change", saveSettings);
    document.getElementById("toggleExtension").addEventListener("click", toggleExtension);
    document.getElementById("resetSettings").addEventListener("click", showResetConfirmation);
    document.getElementById("exportData").addEventListener("click", exportData);
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);
});

// Random paragraphs for extension disabling confirmation
const disableParagraphs = [
    "The quick brown fox jumps over the lazy dog. This sentence contains every letter of the alphabet and is commonly used for typing practice. It helps improve typing speed and accuracy while testing keyboard functionality. Many people use this pangram to practice their typing skills and ensure all keys are working properly on their keyboard. Disabling this extension will remove all productivity reminders from every website you visit.",
    "Productivity is not about doing more things, but about doing the right things at the right time. Focus on what truly matters and eliminate distractions that prevent you from achieving your goals. Time management is crucial for success in both personal and professional life. Learn to prioritize tasks and delegate when necessary. By disabling this extension, you are choosing to remove the tools that help maintain your focus and productivity.",
    "Technology has revolutionized the way we work and communicate in the modern world. From smartphones to artificial intelligence, we are constantly adapting to new tools and methods. However, it's important to maintain a balance between digital convenience and real-world connections. Don't let technology control your life. Disabling productivity tools like this extension may lead to increased distractions and decreased focus.",
    "Success is not a destination but a journey filled with challenges, failures, and lessons learned along the way. Every setback is an opportunity to grow stronger and wiser. Persistence and determination are key qualities that separate successful people from those who give up too easily. Keep pushing forward despite obstacles. This extension helps you stay on track with your goals by providing regular reminders to maintain focus.",
    "Learning is a lifelong process that never ends. Whether you're acquiring new skills, gaining knowledge, or developing personal qualities, education continues throughout your entire life. Embrace curiosity and never stop asking questions. The more you learn, the more you realize how much you don't know. Productivity tools like this extension support your learning journey by helping you stay focused on your educational goals."
];

let currentListType = 'blacklist';
let currentSiteType = 'domain';

function initializeTheme() {
    chrome.storage.sync.get(["theme"], (data) => {
        const theme = data.theme || 'light';
        document.documentElement.setAttribute('data-theme', theme);
        updateThemeToggle(theme);
    });
}

function toggleTheme() {
    chrome.storage.sync.get(["theme"], (data) => {
        const currentTheme = data.theme || 'light';
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        document.documentElement.setAttribute('data-theme', newTheme);
        chrome.storage.sync.set({ theme: newTheme });
        updateThemeToggle(newTheme);
    });
}

function updateThemeToggle(theme) {
    const toggle = document.getElementById('themeToggle');
    toggle.textContent = theme === 'light' ? '' : '';
}

function initializeTabs() {
    const tabs = document.querySelectorAll(".nav-tab");
    const contents = document.querySelectorAll(".tab-content");
    
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            contents.forEach(c => c.classList.remove("active"));
            tab.classList.add("active");
            const tabId = tab.getAttribute("data-tab");
            document.getElementById(tabId).classList.add("active");
        });
    });
}

function initializeListTypeSelector() {
    const listTypeButtons = document.querySelectorAll(".list-type-btn");
    
    listTypeButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            listTypeButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentListType = btn.getAttribute("data-list-type");
            updateInputPlaceholder();
        });
    });
    
    updateInputPlaceholder();
}

function initializeSiteTypeSelector() {
    const typeButtons = document.querySelectorAll(".site-type-btn");
    
    typeButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            typeButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentSiteType = btn.getAttribute("data-type");
            updateInputPlaceholder();
        });
    });
    
    updateInputPlaceholder();
}

function updateInputPlaceholder() {
    const siteInput = document.getElementById("siteInput");
    const helpText = document.getElementById("helpText");
    
    let placeholder = "";
    let help = "";
    
    switch(currentListType) {
        case 'blacklist':
            switch(currentSiteType) {
                case 'domain':
                    placeholder = "Enter domain (e.g., reddit.com)";
                    help = "Blacklist Domain: Add distracting sites where reminders should appear";
                    break;
                case 'path':
                    placeholder = "Enter path (e.g., reddit.com/r/funny)";
                    help = "Blacklist Path: Add specific distracting paths where reminders should appear";
                    break;
                case 'discord_server':
                    placeholder = "Enter Discord server ID (e.g., 123456789)";
                    help = "Blacklist Discord Server: Add distracting Discord servers where reminders should appear";
                    break;
            }
            break;
        case 'whitelist':
            switch(currentSiteType) {
                case 'domain':
                    placeholder = "Enter domain (e.g., github.com)";
                    help = "Whitelist Domain: Add productive sites where reminders should NOT appear";
                    break;
                case 'path':
                    placeholder = "Enter path (e.g., github.com/username/project)";
                    help = "Whitelist Path: Add productive paths where reminders should NOT appear";
                    break;
                case 'discord_server':
                    placeholder = "Enter Discord server ID (e.g., 123456789)";
                    help = "Whitelist Discord Server: Add productive Discord servers where reminders should NOT appear";
                    break;
            }
            break;
        case 'block':
            switch(currentSiteType) {
                case 'domain':
                    placeholder = "Enter domain (e.g., facebook.com)";
                    help = "Block Domain: Completely block access to this site";
                    break;
                case 'path':
                    placeholder = "Enter path (e.g., facebook.com/feed)";
                    help = "Block Path: Completely block access to this path";
                    break;
                case 'discord_server':
                    placeholder = "Enter Discord server ID (e.g., 123456789)";
                    help = "Block Discord Server: Completely block access to this Discord server";
                    break;
            }
            break;
    }
    
    siteInput.placeholder = placeholder;
    helpText.textContent = help;
}

function loadAllLists() {
    loadList('blacklist');
    loadList('whitelist');
    loadList('block');
}

function loadList(listType) {
    const listElement = document.getElementById(listType + 'List');
    const emptyElement = document.getElementById(listType + 'Empty');
    const countElement = document.getElementById(listType + 'Count');
    
    chrome.storage.sync.get([listType + 'edSites'], (data) => {
        const sites = data[listType + 'edSites'] || [];
        listElement.innerHTML = "";
        
        countElement.textContent = sites.length;
        
        if (sites.length === 0) {
            emptyElement.style.display = "block";
        } else {
            emptyElement.style.display = "none";
            sites.forEach((site, index) => {
                const div = document.createElement("div");
                div.className = `site-item ${listType}ed`;
                div.innerHTML = `
                    <div>
                        <span>${site.value}</span>
                        <div class="site-type">${getSiteTypeLabel(site.type)}</div>
                    </div>
                    <button class="btn btn-danger remove-btn" data-list-type="${listType}" data-site-index="${index}"></button>
                `;
                listElement.appendChild(div);
            });
        }
    });
}

function loadCustomMessages() {
    const messageList = document.getElementById("messageList");
    const emptyMessage = document.getElementById("messageEmpty");
    
    chrome.storage.sync.get(["customMessages"], (data) => {
        const messages = data.customMessages || [];
        messageList.innerHTML = "";
        
        if (messages.length === 0) {
            emptyMessage.style.display = "block";
        } else {
            emptyMessage.style.display = "none";
            messages.forEach((message, index) => {
                const div = document.createElement("div");
                div.className = "message-item";
                div.innerHTML = `
                    <div class="message-text">${message}</div>
                    <button class="btn btn-danger remove-btn" data-message-index="${index}"></button>
                `;
                messageList.appendChild(div);
            });
        }
    });
}

function getSiteTypeLabel(type) {
    switch(type) {
        case 'domain': return 'Domain';
        case 'path': return 'Path';
        case 'discord_server': return 'Discord';
        default: return 'Unknown';
    }
}

function handleListClick(e) {
    if (e.target.classList.contains("remove-btn")) {
        const listType = e.target.getAttribute("data-list-type");
        const siteIndex = parseInt(e.target.getAttribute("data-site-index"));
        showRemovalConfirmation(listType, siteIndex);
    }
}

function handleMessageClick(e) {
    if (e.target.classList.contains("remove-btn")) {
        const messageIndex = parseInt(e.target.getAttribute("data-message-index"));
        removeMessage(messageIndex);
    }
}

function disableCopyPaste(element) {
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
    
    element.addEventListener('keydown', (e) => {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'v' || e.key === 'x' || e.key === 'a')) {
            e.preventDefault();
            return false;
        }
    });
}

function showRemovalConfirmation(listType, siteIndex) {
    const randomParagraph = disableParagraphs[Math.floor(Math.random() * disableParagraphs.length)];
    const listTypeLabel = listType.charAt(0).toUpperCase() + listType.slice(1);
    
    const modal = document.createElement("div");
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="
            background: var(--bg-primary);
            border-radius: 8px;
            padding: 24px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 4px 20px var(--shadow);
            border: 1px solid var(--border-color);
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
        ">
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
                border-bottom: 1px solid var(--danger);
                padding-bottom: 12px;
            ">
                <h3 style="margin: 0; color: var(--danger); font-size: 18px;">Remove ${listTypeLabel} Site</h3>
                <button id="closeModal" style="
                    background: var(--text-secondary);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    width: 24px;
                    height: 24px;
                    font-size: 16px;
                    cursor: pointer;
                "></button>
            </div>
            
            <div style="margin-bottom: 16px;">
                <p style="color: var(--text-primary); font-size: 14px; margin-bottom: 12px;">
                    <strong>Are you sure you want to remove this ${listType}ed site?</strong>
                </p>
                <p style="color: var(--text-secondary); font-size: 12px; margin-bottom: 16px;">
                    This action requires typing verification to prevent accidental removal.
                </p>
            </div>
            
            <div style="margin-bottom: 16px;">
                <h4 style="color: var(--text-primary); margin-bottom: 8px; font-size: 14px;">Type this paragraph exactly to confirm removal:</h4>
                <div style="
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                    padding: 12px;
                    margin-bottom: 12px;
                    font-family: monospace;
                    font-size: 12px;
                    line-height: 1.4;
                    color: var(--text-primary);
                    -webkit-user-select: none;
                    -moz-user-select: none;
                    -ms-user-select: none;
                    user-select: none;
                ">${randomParagraph}</div>
            </div>
            
            <div style="margin-bottom: 16px;">
                <textarea id="confirmationText" placeholder="Type the paragraph above exactly..." style="
                    width: 100%;
                    height: 100px;
                    padding: 10px;
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                    font-size: 12px;
                    font-family: inherit;
                    resize: vertical;
                    background: var(--bg-primary);
                    color: var(--text-primary);
                "></textarea>
            </div>
            
            <div style="display: flex; gap: 8px; justify-content: flex-end;">
                <button id="cancelRemoval" style="
                    padding: 8px 16px;
                    background: var(--text-secondary);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 12px;
                ">Cancel</button>
                <button id="confirmRemoval" style="
                    padding: 8px 16px;
                    background: var(--danger);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 12px;
                ">Remove Site</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Disable copy/paste on the entire modal
    disableCopyPaste(modal);
    
    const textarea = modal.querySelector("#confirmationText");
    const confirmBtn = modal.querySelector("#confirmRemoval");
    const cancelBtn = modal.querySelector("#cancelRemoval");
    const closeBtn = modal.querySelector("#closeModal");
    
    textarea.focus();
    
    function checkText() {
        const typedText = textarea.value.trim();
        if (typedText === randomParagraph) {
            confirmBtn.style.backgroundColor = "var(--success)";
            confirmBtn.textContent = " Confirm Removal";
        } else {
            confirmBtn.style.backgroundColor = "var(--danger)";
            confirmBtn.textContent = "Remove Site";
        }
    }
    
    textarea.addEventListener("input", checkText);
    
    confirmBtn.addEventListener("click", () => {
        if (textarea.value.trim() === randomParagraph) {
            removeSite(listType, siteIndex);
            document.body.removeChild(modal);
        } else {
            alert("Text does not match! Please type the paragraph exactly as shown.");
        }
    });
    
    cancelBtn.addEventListener("click", () => {
        document.body.removeChild(modal);
    });
    
    closeBtn.addEventListener("click", () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function showResetConfirmation() {
    const randomParagraph = disableParagraphs[Math.floor(Math.random() * disableParagraphs.length)];
    
    const modal = document.createElement("div");
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.8);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="
            background: var(--bg-primary);
            border-radius: 8px;
            padding: 24px;
            max-width: 500px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 4px 20px var(--shadow);
            border: 1px solid var(--border-color);
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
        ">
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
                border-bottom: 1px solid var(--danger);
                padding-bottom: 12px;
            ">
                <h3 style="margin: 0; color: var(--danger); font-size: 18px;">Reset Settings</h3>
                <button id="closeModal" style="
                    background: var(--text-secondary);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    width: 24px;
                    height: 24px;
                    font-size: 16px;
                    cursor: pointer;
                "></button>
            </div>
            
            <div style="margin-bottom: 16px;">
                <p style="color: var(--text-primary); font-size: 14px; margin-bottom: 12px;">
                    <strong>Are you sure you want to reset all settings to defaults?</strong>
                </p>
                <p style="color: var(--text-secondary); font-size: 12px; margin-bottom: 16px;">
                    This will clear all lists, messages, and settings. This action requires typing verification.
                </p>
            </div>
            
            <div style="margin-bottom: 16px;">
                <h4 style="color: var(--text-primary); margin-bottom: 8px; font-size: 14px;">Type this paragraph exactly to confirm reset:</h4>
                <div style="
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                    padding: 12px;
                    margin-bottom: 12px;
                    font-family: monospace;
                    font-size: 12px;
                    line-height: 1.4;
                    color: var(--text-primary);
                    -webkit-user-select: none;
                    -moz-user-select: none;
                    -ms-user-select: none;
                    user-select: none;
                ">${randomParagraph}</div>
            </div>
            
            <div style="margin-bottom: 16px;">
                <textarea id="confirmationText" placeholder="Type the paragraph above exactly..." style="
                    width: 100%;
                    height: 100px;
                    padding: 10px;
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                    font-size: 12px;
                    font-family: inherit;
                    resize: vertical;
                    background: var(--bg-primary);
                    color: var(--text-primary);
                "></textarea>
            </div>
            
            <div style="display: flex; gap: 8px; justify-content: flex-end;">
                <button id="cancelReset" style="
                    padding: 8px 16px;
                    background: var(--text-secondary);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 12px;
                ">Cancel</button>
                <button id="confirmReset" style="
                    padding: 8px 16px;
                    background: var(--danger);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 12px;
                ">Reset Settings</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Disable copy/paste on the entire modal
    disableCopyPaste(modal);
    
    const textarea = modal.querySelector("#confirmationText");
    const confirmBtn = modal.querySelector("#confirmReset");
    const cancelBtn = modal.querySelector("#cancelReset");
    const closeBtn = modal.querySelector("#closeModal");
    
    textarea.focus();
    
    function checkText() {
        const typedText = textarea.value.trim();
        if (typedText === randomParagraph) {
            confirmBtn.style.backgroundColor = "var(--success)";
            confirmBtn.textContent = " Confirm Reset";
        } else {
            confirmBtn.style.backgroundColor = "var(--danger)";
            confirmBtn.textContent = "Reset Settings";
        }
    }
    
    textarea.addEventListener("input", checkText);
    
    confirmBtn.addEventListener("click", () => {
        if (textarea.value.trim() === randomParagraph) {
            resetSettings();
            document.body.removeChild(modal);
        } else {
            alert("Text does not match! Please type the paragraph exactly as shown.");
        }
    });
    
    cancelBtn.addEventListener("click", () => {
        document.body.removeChild(modal);
    });
    
    closeBtn.addEventListener("click", () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function addSite() {
    const input = document.getElementById("siteInput");
    const siteValue = input.value.trim();
    
    if (siteValue) {
        const storageKey = currentListType + 'edSites';
        
        chrome.storage.sync.get([storageKey], (data) => {
            const sites = data[storageKey] || [];
            const newSite = {
                type: currentSiteType,
                value: siteValue,
                addedAt: new Date().toISOString()
            };
            
            // Check for duplicates
            const isDuplicate = sites.some(site => 
                site.type === newSite.type && site.value === newSite.value
            );
            
            if (!isDuplicate) {
                sites.push(newSite);
                chrome.storage.sync.set({ [storageKey]: sites }, () => {
                    loadList(currentListType);
                    input.value = "";
                });
            } else {
                alert(`This site is already ${currentListType}ed!`);
            }
        });
    } else {
        alert("Please enter a site value.");
    }
}

function addMessage() {
    const input = document.getElementById("messageInput");
    const messageValue = input.value.trim();
    
    if (messageValue) {
        chrome.storage.sync.get(["customMessages"], (data) => {
            const messages = data.customMessages || [];
            
            // Check for duplicates
            if (!messages.includes(messageValue)) {
                messages.push(messageValue);
                chrome.storage.sync.set({ customMessages: messages }, () => {
                    loadCustomMessages();
                    input.value = "";
                });
            } else {
                alert("This message already exists!");
            }
        });
    } else {
        alert("Please enter a message.");
    }
}

function removeSite(listType, siteIndex) {
    const storageKey = listType + 'edSites';
    
    chrome.storage.sync.get([storageKey], (data) => {
        const sites = data[storageKey] || [];
        sites.splice(siteIndex, 1);
        chrome.storage.sync.set({ [storageKey]: sites }, () => {
            loadList(listType);
        });
    });
}

function removeMessage(messageIndex) {
    chrome.storage.sync.get(["customMessages"], (data) => {
        const messages = data.customMessages || [];
        messages.splice(messageIndex, 1);
        chrome.storage.sync.set({ customMessages: messages }, () => {
            loadCustomMessages();
        });
    });
}

function loadSettings() {
    chrome.storage.sync.get(["reminderInterval", "initialDelay", "promptType", "extensionEnabled"], (data) => {
        document.getElementById("reminderInterval").value = data.reminderInterval || "180000";
        document.getElementById("initialDelay").value = data.initialDelay || "10000";
        document.getElementById("promptType").value = data.promptType || "exact";
        
        const isEnabled = data.extensionEnabled !== false;
        updateExtensionStatus(isEnabled);
    });
}

function saveSettings() {
    const settings = {
        reminderInterval: document.getElementById("reminderInterval").value,
        initialDelay: document.getElementById("initialDelay").value,
        promptType: document.getElementById("promptType").value
    };
    
    chrome.storage.sync.set(settings);
}

function toggleExtension() {
    const randomParagraph = disableParagraphs[Math.floor(Math.random() * disableParagraphs.length)];
    
    const modal = document.createElement("div");
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background-color: rgba(0, 0, 0, 0.9);
        z-index: 10000;
        display: flex;
        align-items: center;
        justify-content: center;
    `;
    
    modal.innerHTML = `
        <div style="
            background: var(--bg-primary);
            border-radius: 8px;
            padding: 24px;
            max-width: 600px;
            width: 90%;
            max-height: 80vh;
            overflow-y: auto;
            box-shadow: 0 4px 20px var(--shadow);
            border: 1px solid var(--border-color);
            -webkit-user-select: none;
            -moz-user-select: none;
            -ms-user-select: none;
            user-select: none;
        ">
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 16px;
                border-bottom: 2px solid var(--danger);
                padding-bottom: 12px;
            ">
                <h3 style="margin: 0; color: var(--danger); font-size: 20px;">DISABLE EXTENSION</h3>
                <button id="closeModal" style="
                    background: var(--text-secondary);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    width: 24px;
                    height: 24px;
                    font-size: 16px;
                    cursor: pointer;
                "></button>
            </div>
            
            <div style="margin-bottom: 16px;">
                <p style="color: var(--text-primary); font-size: 16px; margin-bottom: 12px;">
                    <strong> WARNING: Disabling this extension will remove ALL productivity reminders!</strong>
                </p>
                <p style="color: var(--text-secondary); font-size: 14px; margin-bottom: 16px;">
                    This will disable reminders on every website you visit. This action requires typing verification to prevent accidental disabling.
                </p>
            </div>
            
            <div style="margin-bottom: 16px;">
                <h4 style="color: var(--text-primary); margin-bottom: 8px; font-size: 14px;">Type this paragraph exactly to confirm disabling:</h4>
                <div style="
                    background: var(--bg-secondary);
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                    padding: 12px;
                    margin-bottom: 12px;
                    font-family: monospace;
                    font-size: 12px;
                    line-height: 1.4;
                    color: var(--text-primary);
                    -webkit-user-select: none;
                    -moz-user-select: none;
                    -ms-user-select: none;
                    user-select: none;
                ">${randomParagraph}</div>
            </div>
            
            <div style="margin-bottom: 16px;">
                <textarea id="confirmationText" placeholder="Type the paragraph above exactly..." style="
                    width: 100%;
                    height: 120px;
                    padding: 10px;
                    border: 1px solid var(--border-color);
                    border-radius: 4px;
                    font-size: 12px;
                    font-family: inherit;
                    resize: vertical;
                    background: var(--bg-primary);
                    color: var(--text-primary);
                "></textarea>
            </div>
            
            <div style="display: flex; gap: 8px; justify-content: flex-end;">
                <button id="cancelDisable" style="
                    padding: 10px 20px;
                    background: var(--text-secondary);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                ">Cancel</button>
                <button id="confirmDisable" style="
                    padding: 10px 20px;
                    background: var(--danger);
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                ">DISABLE EXTENSION</button>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    
    // Disable copy/paste on the entire modal
    disableCopyPaste(modal);
    
    const textarea = modal.querySelector("#confirmationText");
    const confirmBtn = modal.querySelector("#confirmDisable");
    const cancelBtn = modal.querySelector("#cancelDisable");
    const closeBtn = modal.querySelector("#closeModal");
    
    textarea.focus();
    
    function checkText() {
        const typedText = textarea.value.trim();
        if (typedText === randomParagraph) {
            confirmBtn.style.backgroundColor = "var(--success)";
            confirmBtn.textContent = " DISABLE EXTENSION";
        } else {
            confirmBtn.style.backgroundColor = "var(--danger)";
            confirmBtn.textContent = "DISABLE EXTENSION";
        }
    }
    
    textarea.addEventListener("input", checkText);
    
    confirmBtn.addEventListener("click", () => {
        if (textarea.value.trim() === randomParagraph) {
            chrome.storage.sync.get(["extensionEnabled"], (data) => {
                const isEnabled = data.extensionEnabled !== false;
                const newState = !isEnabled;
                
                chrome.storage.sync.set({ extensionEnabled: newState }, () => {
                    updateExtensionStatus(newState);
                    document.body.removeChild(modal);
                });
            });
        } else {
            alert("Text does not match! Please type the paragraph exactly as shown.");
        }
    });
    
    cancelBtn.addEventListener("click", () => {
        document.body.removeChild(modal);
    });
    
    closeBtn.addEventListener("click", () => {
        document.body.removeChild(modal);
    });
    
    modal.addEventListener("click", (e) => {
        if (e.target === modal) {
            document.body.removeChild(modal);
        }
    });
}

function updateExtensionStatus(isEnabled) {
    const statusIndicator = document.getElementById("extensionStatus");
    const toggleBtn = document.getElementById("toggleExtension");
    
    if (isEnabled) {
        statusIndicator.className = "status-indicator status-active";
        toggleBtn.textContent = "Disable Extension";
        toggleBtn.className = "btn btn-danger";
    } else {
        statusIndicator.className = "status-indicator status-inactive";
        toggleBtn.textContent = "Enable Extension";
        toggleBtn.className = "btn btn-success";
    }
}

function resetSettings() {
    chrome.storage.sync.clear(() => {
        loadSettings();
        loadAllLists();
        loadCustomMessages();
    });
}

function exportData() {
    chrome.storage.sync.get(null, (data) => {
        const exportData = {
            settings: {
                reminderInterval: data.reminderInterval || "180000",
                initialDelay: data.initialDelay || "10000",
                promptType: data.promptType || "exact",
                extensionEnabled: data.extensionEnabled !== false,
                theme: data.theme || "light"
            },
            blacklistedSites: data.blacklistedSites || [],
            whitelistedSites: data.whitelistedSites || [],
            blockedSites: data.blockedSites || [],
            customMessages: data.customMessages || [],
            stats: data.stats || {
                totalPrompts: 0,
                successfulAnswers: 0
            },
            exportDate: new Date().toISOString()
        };
        
        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `stayproductive-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    });
}
