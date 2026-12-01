function safeStorageGet(key) {
    try {
        return localStorage.getItem(key);
    } catch (error) {
        console.warn("Browser storage is unavailable.", error);
        return null;
    }
}

function safeStorageSet(key, value) {
    try {
        localStorage.setItem(key, value);
        return true;
    } catch (error) {
        console.warn("Could not save " + key + " in browser storage.", error);
        return false;
    }
}

function safeStorageRemove(key) {
    try {
        localStorage.removeItem(key);
        return true;
    } catch (error) {
        console.warn("Could not remove " + key + " from browser storage.", error);
        return false;
    }
}

function readStoredArray(key) {
    try {
        const value = JSON.parse(safeStorageGet(key) || "[]");
        return Array.isArray(value) ? value : [];
    } catch (error) {
        console.warn("Could not read saved data for " + key + ".", error);
        return [];
    }
}

const menuToggle = document.getElementById("menuToggle");
const parent = document.querySelector(".parent");
const navigation = document.querySelector(".navigation");

if (menuToggle && parent && navigation) {
    menuToggle.addEventListener("click", function (event) {
        event.preventDefault();
        if (window.matchMedia("(max-width: 700px)").matches) {
            const isOpen = navigation.classList.toggle("mobile-nav-open");
            menuToggle.setAttribute("aria-expanded", String(isOpen));
        } else {
            parent.classList.toggle("collapsed");
        }
    });
}


const themeToggle = document.getElementById("themeToggle");

function applyWebsiteTheme(theme) {
    document.body.classList.toggle("dark-mode", theme === "dark");
    safeStorageSet("websiteTheme", theme);
    if (themeToggle) themeToggle.textContent = theme === "dark" ? "Light mode" : "Dark mode";
    const themeSelect = document.getElementById("settingsTheme");
    if (themeSelect) themeSelect.value = theme;
}

function applyAccentColor(color) {
    const palettes = {
        blue: ["#1F5FD1", "#E3ECFB"],
        purple: ["#7047C6", "#EEE8FA"],
        green: ["#16835D", "#E1F3EA"]
    };
    const selected = palettes[color] || palettes.blue;
    document.documentElement.style.setProperty("--accent", selected[0]);
    document.documentElement.style.setProperty("--accent-soft", selected[1]);
    document.documentElement.style.setProperty("--user-accent", selected[0]);
    document.documentElement.style.setProperty("--user-accent-soft", color === "purple" ? "#382D50" : color === "green" ? "#203D34" : "#293D5C");
    safeStorageSet("websiteAccent", palettes[color] ? color : "blue");
    const accentSelect = document.getElementById("accentColor");
    if (accentSelect) accentSelect.value = palettes[color] ? color : "blue";
}

function applyLayoutDensity(density) {
    document.body.classList.toggle("compact-layout", density === "compact");
    safeStorageSet("websiteDensity", density === "compact" ? "compact" : "comfortable");
    const densitySelect = document.getElementById("layoutDensity");
    if (densitySelect) densitySelect.value = density === "compact" ? "compact" : "comfortable";
}

applyWebsiteTheme(safeStorageGet("websiteTheme") || "light");
applyAccentColor(safeStorageGet("websiteAccent") || "blue");
applyLayoutDensity(safeStorageGet("websiteDensity") || "comfortable");

if (themeToggle) {
    themeToggle.addEventListener("click", function () {
        const nextTheme = document.body.classList.contains("dark-mode") ? "light" : "dark";
        applyWebsiteTheme(nextTheme);
    });
}

const settingsTheme = document.getElementById("settingsTheme");
const accentColor = document.getElementById("accentColor");
const layoutDensity = document.getElementById("layoutDensity");
const settingsStatus = document.getElementById("settingsStatus");

function showSettingsStatus(message) {
    if (settingsStatus) settingsStatus.textContent = message;
}

if (settingsTheme) settingsTheme.addEventListener("change", function () {
    applyWebsiteTheme(settingsTheme.value);
    showSettingsStatus("Theme preference saved.");
});
if (accentColor) accentColor.addEventListener("change", function () {
    applyAccentColor(accentColor.value);
    showSettingsStatus("Accent color saved.");
});
if (layoutDensity) layoutDensity.addEventListener("change", function () {
    applyLayoutDensity(layoutDensity.value);
    showSettingsStatus("Layout spacing saved.");
});

function updateLocalDataCounts() {
    const projects = readStoredArray("submittedProjects");
    const messages = readStoredArray("supportMessages");
    const projectCount = document.getElementById("projectDataCount");
    const supportCount = document.getElementById("supportDataCount");
    if (projectCount) projectCount.textContent = projects.length;
    if (supportCount) supportCount.textContent = messages.length;
}
updateLocalDataCounts();

const clearProjectsButton = document.getElementById("clearProjects");
if (clearProjectsButton) clearProjectsButton.addEventListener("click", function () {
    if (confirm("Clear all submitted projects saved in this browser? This cannot be undone.")) {
        safeStorageRemove("submittedProjects");
        updateLocalDataCounts();
        showSettingsStatus("Saved projects cleared.");
    }
});
const clearSupportButton = document.getElementById("clearSupport");
if (clearSupportButton) clearSupportButton.addEventListener("click", function () {
    if (confirm("Clear all support messages saved in this browser? This cannot be undone.")) {
        safeStorageRemove("supportMessages");
        updateLocalDataCounts();
        showSettingsStatus("Support messages cleared.");
    }
});
const resetPreferencesButton = document.getElementById("resetPreferences");
if (resetPreferencesButton) resetPreferencesButton.addEventListener("click", function () {
    if (confirm("Reset theme, accent color, and layout spacing to their defaults?")) {
        applyWebsiteTheme("light");
        applyAccentColor("blue");
        applyLayoutDensity("comfortable");
        showSettingsStatus("Appearance preferences restored to defaults.");
    }
});


const liveClock = document.getElementById("liveClock");

function updateClock() {
    if (liveClock) {
        const now = new Date();
        liveClock.textContent = now.toLocaleTimeString();
    }
}

updateClock();
if (liveClock) {
    setInterval(updateClock, 1000);
}


const messageSearch = document.getElementById("messageSearch");

if (messageSearch) {
    messageSearch.addEventListener("input", function () {
        const searchText = messageSearch.value.toLowerCase();
        const chatRows = document.querySelectorAll(".chat-row");

        chatRows.forEach(function (row) {
            const conversation = row.textContent.toLowerCase();
            row.style.display = conversation.includes(searchText) ? "flex" : "none";
        });
    });
}


const faqQuestions = document.querySelectorAll(".faq-question");

faqQuestions.forEach(function (question) {
    question.addEventListener("click", function () {
        const answer = question.nextElementSibling;
        answer.classList.toggle("faq-open");
    });
});


const supportMessage = document.getElementById("message");
const messageCount = document.getElementById("messageCount");

if (supportMessage && messageCount) {
    supportMessage.addEventListener("input", function () {
        messageCount.textContent = supportMessage.value.length + " / 500 characters";
    });
}


const supportForm = document.getElementById("supportForm");
const supportMessageList = document.getElementById("supportMessageList");
const supportStatus = document.getElementById("supportStatus");

function displaySupportMessages() {
    if (!supportMessageList) {
        return;
    }

    const savedMessages = readStoredArray("supportMessages");
    let normalizedMessages = false;
    savedMessages.forEach(function (message, index) {
        if (!message.id) {
            message.id = "support-legacy-" + index + "-" + Date.now();
            normalizedMessages = true;
        }
    });
    if (normalizedMessages) safeStorageSet("supportMessages", JSON.stringify(savedMessages));
    supportMessageList.innerHTML = "";

    if (savedMessages.length === 0) {
        const emptyMessage = document.createElement("p");
        emptyMessage.className = "no-projects-message";
        emptyMessage.textContent = "No support messages have been sent yet.";
        supportMessageList.appendChild(emptyMessage);
        return;
    }

    savedMessages.forEach(function (savedMessage) {
        const messageCard = document.createElement("article");
        messageCard.className = "support-message-item";

        const messageTitle = document.createElement("h4");
        messageTitle.textContent = savedMessage.subject || "No subject";

        const messageDetails = document.createElement("p");
        messageDetails.textContent = savedMessage.name + " (" + savedMessage.email + ")";

        const messageText = document.createElement("p");
        messageText.textContent = savedMessage.message;

        const messageDate = document.createElement("small");
        messageDate.textContent = savedMessage.date || "Date not available";

        const messageHeader = document.createElement("div");
        messageHeader.className = "support-message-header";
        messageHeader.append(messageTitle);

        const menuWrap = document.createElement("div");
        menuWrap.className = "support-message-menu-wrap";

        const menuButton = document.createElement("button");
        menuButton.type = "button";
        menuButton.className = "support-message-menu-button";
        menuButton.setAttribute("aria-label", "Message options");
        menuButton.setAttribute("aria-expanded", "false");
        const menuIcon = document.createElement("img");
        menuIcon.src = "Icons/tripledot.png";
        menuIcon.alt = "";
        menuIcon.className = "support-message-menu-icon";
        menuButton.appendChild(menuIcon);

        const menu = document.createElement("div");
        menu.className = "support-message-menu";
        menu.hidden = true;

        const replyButton = document.createElement("button");
        replyButton.type = "button";
        replyButton.textContent = "Reply";
        const resolveButton = document.createElement("button");
        resolveButton.type = "button";
        resolveButton.textContent = savedMessage.resolved ? "Reopen" : "Mark as resolved";
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.textContent = "Remove";

        menu.append(replyButton, resolveButton, deleteButton);
        menuWrap.append(menuButton, menu);
        messageHeader.appendChild(menuWrap);

        if (savedMessage.resolved) {
            const resolvedTag = document.createElement("span");
            resolvedTag.className = "support-resolved-tag";
            resolvedTag.textContent = "Resolved";
            messageHeader.insertBefore(resolvedTag, menuWrap);
            messageCard.classList.add("support-message-resolved");
        }

        messageCard.append(messageHeader, messageDetails, messageText, messageDate);

        const replyArea = document.createElement("div");
        replyArea.className = "support-reply-area";
        replyArea.hidden = true;
        const replyInput = document.createElement("textarea");
        replyInput.rows = 3;
        replyInput.maxLength = 500;
        replyInput.placeholder = "Write a reply or follow-up...";
        replyInput.value = savedMessage.reply || "";
        const replySave = document.createElement("button");
        replySave.type = "button";
        replySave.className = "contact-btn";
        replySave.textContent = savedMessage.reply ? "Update reply" : "Save reply";
        const replyCancel = document.createElement("button");
        replyCancel.type = "button";
        replyCancel.className = "support-reply-cancel";
        replyCancel.textContent = "Cancel";
        const existingReply = document.createElement("p");
        existingReply.className = "support-saved-reply";
        existingReply.textContent = savedMessage.reply ? "Reply: " + savedMessage.reply : "";
        existingReply.hidden = !savedMessage.reply;
        replyArea.append(replyInput, replySave, replyCancel);
        messageCard.append(existingReply, replyArea);

        menuButton.addEventListener("click", function (event) {
            event.stopPropagation();
            const willOpen = menu.hidden;
            document.querySelectorAll(".support-message-menu").forEach(function (otherMenu) {
                otherMenu.hidden = true;
            });
            document.querySelectorAll(".support-message-menu-button").forEach(function (otherButton) {
                otherButton.setAttribute("aria-expanded", "false");
            });
            menu.hidden = !willOpen;
            menuButton.setAttribute("aria-expanded", String(willOpen));
        });

        replyButton.addEventListener("click", function () {
            menu.hidden = true;
            menuButton.setAttribute("aria-expanded", "false");
            replyArea.hidden = false;
            replyInput.focus();
        });

        replyCancel.addEventListener("click", function () {
            replyArea.hidden = true;
        });

        replySave.addEventListener("click", function () {
            const replyText = replyInput.value.trim();
            if (!replyText) {
                alert("Please write a reply before saving.");
                return;
            }
            const currentMessages = readStoredArray("supportMessages");
            const currentMessage = currentMessages.find(function (item) {
                return item.id === savedMessage.id;
            });
            if (currentMessage) {
                currentMessage.reply = replyText;
                currentMessage.replyDate = new Date().toLocaleString();
                safeStorageSet("supportMessages", JSON.stringify(currentMessages));
                displaySupportMessages();
            }
        });

        resolveButton.addEventListener("click", function () {
            const currentMessages = readStoredArray("supportMessages");
            const currentMessage = currentMessages.find(function (item) {
                return item.id === savedMessage.id;
            });
            if (currentMessage) {
                currentMessage.resolved = !currentMessage.resolved;
                safeStorageSet("supportMessages", JSON.stringify(currentMessages));
                displaySupportMessages();
            }
        });

        deleteButton.addEventListener("click", function () {
            if (!confirm("Remove this support message from this browser?")) return;
            const currentMessages = readStoredArray("supportMessages").filter(function (item) {
                return item.id !== savedMessage.id;
            });
            safeStorageSet("supportMessages", JSON.stringify(currentMessages));
            displaySupportMessages();
            updateLocalDataCounts();
        });

        supportMessageList.appendChild(messageCard);
    });
}

if (supportForm) {
    supportForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const savedMessages = readStoredArray("supportMessages");
        const newMessage = {
            id: "support-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
            name: document.getElementById("name").value.trim(),
            email: document.getElementById("email").value.trim(),
            subject: document.getElementById("subject").value.trim(),
            message: document.getElementById("message").value.trim(),
            date: new Date().toLocaleString()
        };

        try {
            savedMessages.push(newMessage);
            localStorage.setItem("supportMessages", JSON.stringify(savedMessages));
            supportStatus.textContent = "Your message has been saved in this browser.";
            supportForm.reset();

            if (messageCount) {
                messageCount.textContent = "0 / 500 characters";
            }

            displaySupportMessages();
        } catch (error) {
            supportStatus.textContent = "Your message could not be saved. Please try again.";
        }
    });
}

displaySupportMessages();

document.addEventListener("click", function (event) {
    if (!event.target.closest(".support-message-menu-wrap")) {
        document.querySelectorAll(".support-message-menu").forEach(function (menu) {
            menu.hidden = true;
        });
        document.querySelectorAll(".support-message-menu-button").forEach(function (button) {
            button.setAttribute("aria-expanded", "false");
        });
    }
});


const projectForm = document.getElementById("projectForm");
const publishingOption = document.getElementById("publishingOption");
const sellingOptions = document.getElementById("sellingOptions");
const pricingType = document.getElementById("pricingType");
const fixedPriceFields = document.getElementById("fixedPriceFields");
const auctionPriceFields = document.getElementById("auctionPriceFields");
const rangedPriceFields = document.getElementById("rangedPriceFields");

function updatePricingFields() {
    if (!publishingOption || !sellingOptions) return;
    const isSelling = publishingOption.value === "sell";
    sellingOptions.hidden = !isSelling;

    if (pricingType) {
        fixedPriceFields.hidden = pricingType.value !== "fixed";
        auctionPriceFields.hidden = pricingType.value !== "auction";
        rangedPriceFields.hidden = pricingType.value !== "ranged";
    }
}

if (publishingOption) {
    publishingOption.addEventListener("change", updatePricingFields);
    if (pricingType) pricingType.addEventListener("change", updatePricingFields);
    updatePricingFields();
}

function readProjectImage(imageFile) {
    return new Promise(function (resolve, reject) {
        const reader = new FileReader();

        reader.onload = function () {
            resolve({
                name: imageFile.name,
                data: reader.result
            });
        };

        reader.onerror = function () {
            reject(new Error("One of the selected images could not be read."));
        };

        reader.readAsDataURL(imageFile);
    });
}

if (projectForm) {
    projectForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const projectStatus = document.getElementById("projectStatus");
        const selectedFiles = document.getElementById("projectFiles").files;
        const selectedImages = document.getElementById("projectImages").files;
        const fileNames = [];
        const projectImageData = [];
        const maximumImageSize = 1024 * 1024; 
        const maximumTotalImageSize = 2 * 1024 * 1024; 
        let totalImageSize = 0;

        for (let i = 0; i < selectedFiles.length; i++) {
            fileNames.push(selectedFiles[i].name);
        }

        for (let i = 0; i < selectedImages.length; i++) {
            const imageFile = selectedImages[i];

            if (!imageFile.type.startsWith("image/")) {
                projectStatus.textContent = "Please select image files only.";
                return;
            }

            totalImageSize += imageFile.size;

            if (imageFile.size > maximumImageSize || totalImageSize > maximumTotalImageSize) {
                projectStatus.textContent = "Please choose images that are each 1 MB or smaller and 2 MB total or less.";
                return;
            }
        }

        projectStatus.textContent = "Saving project...";

        try {
            for (let i = 0; i < selectedImages.length; i++) {
                projectImageData.push(await readProjectImage(selectedImages[i]));
            }

            const listingType = publishingOption ? publishingOption.value : "share";
            const pricingMethod = pricingType ? pricingType.value : "fixed";
            const listing = { type: listingType };

            if (listingType === "sell") {
                if (pricingMethod === "fixed") {
                    const amount = Number(document.getElementById("fixedPrice").value);
                    if (!amount || amount <= 0) {
                        projectStatus.textContent = "Enter a valid fixed price greater than zero.";
                        return;
                    }
                    listing.pricingType = "fixed";
                    listing.price = amount;
                } else if (pricingMethod === "auction") {
                    const amount = Number(document.getElementById("startingPrice").value);
                    if (!amount || amount <= 0) {
                        projectStatus.textContent = "Enter a valid auction starting price greater than zero.";
                        return;
                    }
                    listing.pricingType = "auction";
                    listing.startingPrice = amount;
                    listing.durationDays = Number(document.getElementById("auctionDuration").value);
                    if (!Number.isFinite(listing.durationDays) || listing.durationDays <= 0) {
                        projectStatus.textContent = "Choose a valid auction duration.";
                        return;
                    }
                    listing.createdAt = new Date().toISOString();
                    listing.endsAt = new Date(Date.now() + listing.durationDays * 86400000).toISOString();
                } else {
                    const minimum = Number(document.getElementById("minimumPrice").value);
                    const maximum = Number(document.getElementById("maximumPrice").value);
                    if (!minimum || !maximum || minimum <= 0 || maximum < minimum) {
                        projectStatus.textContent = "Enter a valid price range. The maximum must be at least the minimum.";
                        return;
                    }
                    listing.pricingType = "ranged";
                    listing.minimumPrice = minimum;
                    listing.maximumPrice = maximum;
                }
            }

            const newProject = {
                id: "project-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9),
                title: document.getElementById("projectTitle").value,
                description: document.getElementById("projectDescription").value,
                category: document.getElementById("projectCategory").value,
                technologies: document.getElementById("projectTechnologies").value,
                files: fileNames,
                images: projectImageData, 
                github: document.getElementById("projectGithub").value,
                demo: document.getElementById("projectDemo").value,
                listing: listing
            };

            const savedProjects = readStoredArray("submittedProjects");
            savedProjects.push(newProject);
            localStorage.setItem("submittedProjects", JSON.stringify(savedProjects));

            projectStatus.textContent = "Project details and images saved in this browser!";
            projectForm.reset();
            if (imagePreview) {
                imagePreview.innerHTML = "";
            }
        } catch (error) {
            projectStatus.textContent = "The project could not be saved. Try using smaller images or fewer files.";
        }
    });
}

const projectImages = document.getElementById("projectImages");
const imagePreview = document.getElementById("imagePreview");
const imageModal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const closeImageModal = document.getElementById("closeImageModal");
let previewImageUrls = [];

if (projectImages && imagePreview) {
    projectImages.addEventListener("change", function () {
        previewImageUrls.forEach(function (imageUrl) {
            URL.revokeObjectURL(imageUrl);
        });

        previewImageUrls = [];
        imagePreview.innerHTML = "";

        for (let i = 0; i < projectImages.files.length; i++) {
            const imageFile = projectImages.files[i];

            if (imageFile.type.startsWith("image/")) {
                const imageUrl = URL.createObjectURL(imageFile);
                const previewImage = document.createElement("img");

                previewImage.src = imageUrl;
                previewImage.alt = imageFile.name;
                previewImage.tabIndex = 0;
                previewImage.title = "Click to view " + imageFile.name;

                previewImage.addEventListener("click", function () {
                    if (imageModal && modalImage) {
                        modalImage.src = imageUrl;
                        imageModal.hidden = false;
                    }
                });

                previewImage.addEventListener("keydown", function (event) {
                    if (event.key === "Enter" || event.key === " ") {
                        event.preventDefault();
                        previewImage.click();
                    }
                });

                imagePreview.appendChild(previewImage);
                previewImageUrls.push(imageUrl);
            }
        }
    });
}

if (closeImageModal && imageModal) {
    closeImageModal.addEventListener("click", function () {
        imageModal.hidden = true;
        modalImage.src = "";
    });

    imageModal.addEventListener("click", function (event) {
        if (event.target === imageModal) {
            imageModal.hidden = true;
            modalImage.src = "";
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !imageModal.hidden) {
            imageModal.hidden = true;
            modalImage.src = "";
        }
    });
}

function getProjectId(project) {
    if (!project.id) {
        project.id = "project-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
    }
    return project.id;
}

function ensureProjectIds() {
    const projects = readStoredArray("submittedProjects");
    let changed = false;
    projects.forEach(function (project) {
        if (!project.id) {
            project.id = "project-" + Date.now() + "-" + Math.random().toString(36).slice(2, 9);
            changed = true;
        }
    });
    if (changed) safeStorageSet("submittedProjects", JSON.stringify(projects));
    return projects;
}

function getFavoriteProjectIds() {
    return readStoredArray("favoriteProjectIds");
}

function isProjectFavorite(project) {
    return getFavoriteProjectIds().includes(getProjectId(project));
}

function setProjectFavorite(project, shouldSave) {
    const id = getProjectId(project);
    const favorites = getFavoriteProjectIds();
    const index = favorites.indexOf(id);
    if (shouldSave && index < 0) favorites.push(id);
    if (!shouldSave && index >= 0) favorites.splice(index, 1);
    safeStorageSet("favoriteProjectIds", JSON.stringify(favorites));
    renderInterestedProjects();
}

function createProjectOptionsMenu(project) {
    const wrap = document.createElement("div");
    wrap.className = "support-message-menu-wrap project-options-wrap";

    const menuButton = document.createElement("button");
    menuButton.type = "button";
    menuButton.className = "support-message-menu-button project-options-button";
    menuButton.setAttribute("aria-label", "Project options");
    menuButton.setAttribute("aria-expanded", "false");
    const icon = document.createElement("img");
    icon.src = "Icons/tripledot.png";
    icon.alt = "";
    icon.className = "support-message-menu-icon";
    menuButton.appendChild(icon);

    const menu = document.createElement("div");
    menu.className = "support-message-menu project-options-menu";
    menu.hidden = true;

    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.textContent = "View Details";
    const saveButton = document.createElement("button");
    saveButton.type = "button";

    function updateSaveLabel() {
        saveButton.textContent = isProjectFavorite(project) ? "Remove from Saved" : "Save to Saved";
    }
    updateSaveLabel();
    menu.append(viewButton, saveButton);
    wrap.append(menuButton, menu);

    menuButton.addEventListener("click", function (event) {
        event.stopPropagation();
        const willOpen = menu.hidden;
        document.querySelectorAll(".support-message-menu").forEach(function (otherMenu) { otherMenu.hidden = true; });
        document.querySelectorAll(".support-message-menu-button").forEach(function (otherButton) { otherButton.setAttribute("aria-expanded", "false"); });
        menu.hidden = !willOpen;
        menuButton.setAttribute("aria-expanded", String(willOpen));
        updateSaveLabel();
    });
    viewButton.addEventListener("click", function () {
        menu.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
        showProjectDetails(project);
    });
    saveButton.addEventListener("click", function () {
        const currentlySaved = isProjectFavorite(project);
        setProjectFavorite(project, !currentlySaved);
        updateSaveLabel();
        menu.hidden = true;
        menuButton.setAttribute("aria-expanded", "false");
    });
    return wrap;
}

function createFavoriteButton(project) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "project-favorite-button";
    function updateButton() {
        const saved = isProjectFavorite(project);
        button.textContent = saved ? "★ Saved" : "☆ Save";
        button.classList.toggle("is-favorite", saved);
        button.setAttribute("aria-pressed", String(saved));
        button.setAttribute("aria-label", saved ? "Remove from Saved" : "Save project");
        button.title = saved ? "Remove from Saved" : "Save project";
    }
    button.addEventListener("click", function () {
        const id = getProjectId(project);
        const favorites = getFavoriteProjectIds();
        const index = favorites.indexOf(id);
        if (index >= 0) favorites.splice(index, 1);
        else favorites.push(id);
        safeStorageSet("favoriteProjectIds", JSON.stringify(favorites));
        updateButton();
        renderInterestedProjects();
    });
    updateButton();
    return button;
}

function renderInterestedProjects() {
    const container = document.getElementById("interestedProjectList");
    const empty = document.getElementById("interestedEmptyMessage");
    const count = document.getElementById("interestedProjectCount");
    if (!container || !empty) return;

    const projects = ensureProjectIds();
    const favorites = getFavoriteProjectIds();
    const savedProjects = projects.filter(function (project) {
        return favorites.includes(project.id);
    });

    container.innerHTML = "";
    if (count) {
        count.textContent = savedProjects.length + (savedProjects.length === 1 ? " saved project" : " saved projects");
    }

    savedProjects.forEach(function (project) {
        const row = document.createElement("article");
        row.className = "saved-project-row";

        const thumbnail = document.createElement("div");
        thumbnail.className = "saved-project-thumbnail";
        const firstImage = project.images && project.images.length ? project.images[0] : null;
        if (firstImage && firstImage.data) {
            const image = document.createElement("img");
            image.src = firstImage.data;
            image.alt = "";
            thumbnail.appendChild(image);
        } else {
            thumbnail.textContent = (project.title || "P").trim().charAt(0).toUpperCase();
            thumbnail.setAttribute("aria-hidden", "true");
        }

        const info = document.createElement("div");
        info.className = "saved-project-info";
        const title = document.createElement("h3");
        title.textContent = project.title || "Untitled project";
        const metadata = document.createElement("p");
        metadata.className = "saved-project-metadata";
        const category = project.category || "Uncategorized";
        const listing = project.listing && project.listing.type === "sell" ? "Marketplace" : "Free project";
        metadata.textContent = category + " · " + listing;
        const description = document.createElement("p");
        description.className = "saved-project-description";
        description.textContent = project.description || "No description provided.";
        info.append(title, metadata, description);

        const actions = document.createElement("div");
        actions.className = "saved-project-actions";
        actions.appendChild(createProjectOptionsMenu(project));
        row.append(thumbnail, info, actions);
        container.appendChild(row);
    });

    empty.hidden = savedProjects.length > 0;
    empty.textContent = "No saved projects yet. Use the ☆ Save option on any project to keep it here.";
}

const projectFilter = document.getElementById("projectFilter");
const browseProjectList = document.getElementById("browseProjectList");
const noProjectsMessage = document.getElementById("noProjectsMessage");

function displayProjects(category, listingType) {
    if (browseProjectList && noProjectsMessage) {
        const savedProjects = ensureProjectIds();
        const selectedListingType = listingType || (document.getElementById("projectTypeFilter") ? document.getElementById("projectTypeFilter").value : "all");
        browseProjectList.innerHTML = "";

        let visibleProjects = 0;

        savedProjects.forEach(function (project, projectIndex) {
            const projectIsPaid = project.listing && project.listing.type === "sell";
            const matchesCategory = category === "all" || project.category === category;
            const matchesType = selectedListingType === "all" ||
                (selectedListingType === "paid" && projectIsPaid) ||
                (selectedListingType === "free" && !projectIsPaid);

            if (matchesCategory && matchesType) {
                const projectCard = document.createElement("article");
                projectCard.className = "browse-project-item";

                const projectTitle = document.createElement("h4");
                projectTitle.textContent = project.title;

                const projectCategory = document.createElement("span");
                projectCategory.className = "project-category-tag";
                projectCategory.textContent = project.category;

                const projectDescription = document.createElement("p");
                projectDescription.textContent = project.description;

                const projectTechnologies = document.createElement("p");
                projectTechnologies.className = "project-technologies";
                projectTechnologies.textContent = "Technologies: " + project.technologies;

                const cardHeading = document.createElement("div");
                cardHeading.className = "project-card-heading";
                cardHeading.append(projectTitle, createProjectOptionsMenu(project));
                projectCard.appendChild(cardHeading);
                projectCard.appendChild(projectCategory);
                projectCard.appendChild(projectDescription);
                projectCard.appendChild(projectTechnologies);

                const deleteProjectButton = document.createElement("button");
                deleteProjectButton.type = "button";
                deleteProjectButton.className = "delete-project-button";
                deleteProjectButton.textContent = "Delete";
                deleteProjectButton.addEventListener("click", function () {
                    const shouldDelete = confirm("Are you sure you want to delete this project?");
                    if (shouldDelete) {
                        const currentProjects = readStoredArray("submittedProjects");
                        currentProjects.splice(projectIndex, 1);
                        localStorage.setItem("submittedProjects", JSON.stringify(currentProjects));
                        displayProjects(category);
                    }
                });
                projectCard.appendChild(deleteProjectButton);

                if (project.github) {
                    const githubLink = document.createElement("a");
                    githubLink.href = project.github;
                    githubLink.textContent = "GitHub repository";
                    githubLink.target = "_blank";
                    githubLink.rel = "noopener noreferrer";
                    projectCard.appendChild(githubLink);
                }

                if (project.demo) {
                    const demoLink = document.createElement("a");
                    demoLink.href = project.demo;
                    demoLink.textContent = "Live demo";
                    demoLink.target = "_blank";
                    demoLink.rel = "noopener noreferrer";
                    projectCard.appendChild(demoLink);
                }

                browseProjectList.appendChild(projectCard);
                visibleProjects++;
            }
        });

        noProjectsMessage.style.display = visibleProjects === 0 ? "block" : "none";
        if (visibleProjects === 0 && savedProjects.length > 0) {
            noProjectsMessage.textContent = "No projects match the selected filters.";
        } else {
            noProjectsMessage.textContent = "No projects have been submitted yet. Be the first to share your work!";
        }
    }
}

const marketplaceFilter = document.getElementById("marketplaceFilter");
const marketplaceProjectList = document.getElementById("marketplaceProjectList");
const marketplaceEmptyMessage = document.getElementById("marketplaceEmptyMessage");

function displayMarketplaceProjects(category) {
    if (!marketplaceProjectList || !marketplaceEmptyMessage) return;
    const savedProjects = ensureProjectIds();
    const listings = savedProjects.filter(function (project) {
        return project.listing && project.listing.type === "sell" && (category === "all" || project.category === category);
    });
    marketplaceProjectList.innerHTML = "";

    listings.forEach(function (project) {
        const card = document.createElement("article");
        card.className = "browse-project-item";

        const title = document.createElement("h4");
        title.textContent = project.title;
        const cardHeading = document.createElement("div");
        cardHeading.className = "project-card-heading";
        cardHeading.append(title, createProjectOptionsMenu(project));
        const categoryTag = document.createElement("span");
        categoryTag.className = "project-category-tag";
        categoryTag.textContent = project.category;
        const listingTag = document.createElement("span");
        listingTag.className = "project-listing-type";

        const price = document.createElement("p");
        price.className = "project-price";
        const listing = project.listing;
        if (listing.pricingType === "fixed") {
            listingTag.textContent = "Fixed Price";
            price.textContent = "₱" + Number(listing.price).toLocaleString("en-PH");
        } else if (listing.pricingType === "auction") {
            listingTag.textContent = "Auction";
            price.textContent = "Starting at ₱" + Number(listing.startingPrice).toLocaleString("en-PH");
            if (listing.endsAt) {
                const endDate = new Date(listing.endsAt);
                const isExpired = !Number.isNaN(endDate.getTime()) && endDate.getTime() <= Date.now();
                if (isExpired) {
                    listingTag.textContent = "Auction ended";
                    listingTag.classList.add("auction-ended");
                    price.textContent += " • Ended " + endDate.toLocaleDateString();
                } else if (!Number.isNaN(endDate.getTime())) {
                    price.textContent += " • Ends " + endDate.toLocaleDateString();
                }
            }
        } else {
            listingTag.textContent = "Ranged Price";
            price.textContent = "₱" + Number(listing.minimumPrice).toLocaleString("en-PH") + " – ₱" + Number(listing.maximumPrice).toLocaleString("en-PH");
        }

        const description = document.createElement("p");
        description.textContent = project.description;
        const technologies = document.createElement("p");
        technologies.className = "project-technologies";
        technologies.textContent = "Technologies: " + project.technologies;
        card.append(cardHeading, categoryTag, listingTag, price, description, technologies);
        marketplaceProjectList.appendChild(card);
    });

    marketplaceEmptyMessage.style.display = listings.length ? "none" : "block";
    if (!listings.length) marketplaceEmptyMessage.textContent = "No projects are currently listed for sale.";
}

if (marketplaceFilter && marketplaceProjectList) {
    displayMarketplaceProjects("all");
    marketplaceFilter.addEventListener("change", function () {
        displayMarketplaceProjects(marketplaceFilter.value);
    });
}

const projectDetailsModal = document.getElementById("projectDetailsModal");
const projectDetailsContent = document.getElementById("projectDetailsContent");
const closeProjectDetails = document.getElementById("closeProjectDetails");

function showProjectDetails(project) {
    if (projectDetailsModal && projectDetailsContent) {
        projectDetailsContent.innerHTML = "";

        
        const tabs = document.createElement("div");
        tabs.className = "project-detail-tabs";
        tabs.setAttribute("role", "tablist");
        tabs.setAttribute("aria-label", "Project information");

        const overviewPanel = document.createElement("div");
        overviewPanel.className = "project-tab-panel";
        overviewPanel.id = "projectOverviewPanel";

        const imagesPanel = document.createElement("div");
        imagesPanel.className = "project-tab-panel";
        imagesPanel.id = "projectImagesPanel";
        imagesPanel.hidden = true;

        const linksPanel = document.createElement("div");
        linksPanel.className = "project-tab-panel";
        linksPanel.id = "projectLinksPanel";
        linksPanel.hidden = true;

        const tabDefinitions = [
            { label: "Overview", panel: overviewPanel },
            { label: "Gallery", panel: imagesPanel },
            { label: "Links", panel: linksPanel }
        ];

        tabDefinitions.forEach(function (tab, index) {
            const tabButton = document.createElement("button");
            tabButton.type = "button";
            tabButton.className = "project-detail-tab" + (index === 0 ? " active" : "");
            tabButton.textContent = tab.label;
            tabButton.setAttribute("role", "tab");
            tabButton.setAttribute("aria-selected", index === 0 ? "true" : "false");
            tabButton.addEventListener("click", function () {
                tabDefinitions.forEach(function (otherTab, otherIndex) {
                    otherTab.panel.hidden = otherIndex !== index;
                    const buttons = tabs.querySelectorAll(".project-detail-tab");
                    buttons[otherIndex].classList.toggle("active", otherIndex === index);
                    buttons[otherIndex].setAttribute("aria-selected", otherIndex === index ? "true" : "false");
                });
            });
            tabs.appendChild(tabButton);
        });

        const projectImages = Array.isArray(project.images) ? project.images.filter(function (image) { return image && image.data; }) : [];

        if (projectImages.length > 0) {
            const showcase = document.createElement("div");
            showcase.className = "project-showcase-image";
            const showcaseImage = document.createElement("img");
            showcaseImage.src = projectImages[0].data;
            showcaseImage.alt = projectImages[0].name || (project.title || "Project") + " preview";
            showcaseImage.title = "Click to enlarge";
            showcaseImage.tabIndex = 0;
            showcaseImage.setAttribute("role", "button");
            showcaseImage.setAttribute("aria-label", "Enlarge project preview image");
            const openImageViewer = function (image) {
                let viewer = document.getElementById("projectImageViewer");
                if (!viewer) {
                    viewer = document.createElement("div");
                    viewer.id = "projectImageViewer";
                    viewer.className = "project-image-viewer";
                    viewer.setAttribute("role", "dialog");
                    viewer.setAttribute("aria-modal", "true");
                    viewer.setAttribute("aria-label", "Project image preview");
                    const closeViewer = document.createElement("button");
                    closeViewer.type = "button";
                    closeViewer.className = "project-image-viewer-close";
                    closeViewer.textContent = "×";
                    closeViewer.setAttribute("aria-label", "Close image preview");
                    const largeImage = document.createElement("img");
                    largeImage.id = "projectImageViewerImage";
                    viewer.append(closeViewer, largeImage);
                    closeViewer.addEventListener("click", function () { viewer.hidden = true; });
                    viewer.addEventListener("click", function (event) { if (event.target === viewer) viewer.hidden = true; });
                    document.addEventListener("keydown", function (event) { if (event.key === "Escape" && !viewer.hidden) viewer.hidden = true; });
                    document.body.appendChild(viewer);
                }
                const largeImage = viewer.querySelector("img");
                largeImage.src = image.data;
                largeImage.alt = image.name || "Project image";
                viewer.hidden = false;
            };
            showcaseImage.addEventListener("click", function () { openImageViewer(projectImages[0]); });
            showcaseImage.addEventListener("keydown", function (event) { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openImageViewer(projectImages[0]); } });
            const showcaseCaption = document.createElement("span");
            showcaseCaption.textContent = "Project preview · Select to enlarge";
            showcase.append(showcaseImage, showcaseCaption);
            overviewPanel.appendChild(showcase);
        } else {
            const noPreview = document.createElement("div");
            noPreview.className = "project-showcase-empty";
            noPreview.textContent = "No preview image was provided for this project.";
            overviewPanel.appendChild(noPreview);
        }

        const description = document.createElement("p");
        description.textContent = project.description || "No description provided.";

        const category = document.createElement("p");
        category.textContent = "Category: " + (project.category || "Not specified");

        const technologies = document.createElement("p");
        technologies.textContent = "Technologies: " + (project.technologies || "Not specified");

        const files = document.createElement("p");
        files.textContent = "Selected files: " + (project.files && project.files.length ? project.files.join(", ") : "None");

        overviewPanel.appendChild(description);
        overviewPanel.appendChild(category);
        overviewPanel.appendChild(technologies);
        overviewPanel.appendChild(files);

        if (project.listing && project.listing.type === "sell") {
            const saleInfo = document.createElement("p");
            saleInfo.className = "project-price";
            if (project.listing.pricingType === "fixed") {
                saleInfo.textContent = "Fixed price: ₱" + Number(project.listing.price).toLocaleString("en-PH");
            } else if (project.listing.pricingType === "auction") {
                saleInfo.textContent = "Auction starting price: ₱" + Number(project.listing.startingPrice).toLocaleString("en-PH") + " • " + project.listing.durationDays + " day(s)";
            } else if (project.listing.pricingType === "ranged") {
                saleInfo.textContent = "Price range: ₱" + Number(project.listing.minimumPrice).toLocaleString("en-PH") + " – ₱" + Number(project.listing.maximumPrice).toLocaleString("en-PH");
            }
            overviewPanel.appendChild(saleInfo);
        } else {
            const sharingInfo = document.createElement("p");
            sharingInfo.textContent = "Availability: Free to view / display";
            overviewPanel.appendChild(sharingInfo);
        }

        if (projectImages.length > 0) {
            const imageGallery = document.createElement("div");
            imageGallery.className = "project-details-gallery";

            projectImages.forEach(function (image) {
                const imageElement = document.createElement("img");
                imageElement.src = image.data;
                imageElement.alt = image.name || "Project image";
                imageElement.title = (image.name || "Project image") + " — click to enlarge";
                imageElement.tabIndex = 0;
                imageElement.setAttribute("role", "button");
                const openGalleryImage = function () {
                    const viewer = document.getElementById("projectImageViewer");
                    if (viewer) {
                        const largeImage = viewer.querySelector("img");
                        largeImage.src = image.data;
                        largeImage.alt = image.name || "Project image";
                        viewer.hidden = false;
                    } else {
                        imageElement.click();
                    }
                };
                imageElement.addEventListener("click", openGalleryImage);
                imageElement.addEventListener("keydown", function (event) { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); openGalleryImage(); } });
                imageGallery.appendChild(imageElement);
            });

            imagesPanel.appendChild(imageGallery);
        } else {
            const noImages = document.createElement("p");
            noImages.textContent = "No project images were saved with this submission.";
            imagesPanel.appendChild(noImages);
        }

        if (project.github) {
            const githubLink = document.createElement("a");
            githubLink.href = project.github;
            githubLink.textContent = "GitHub repository";
            githubLink.target = "_blank";
            githubLink.rel = "noopener noreferrer";
            linksPanel.appendChild(githubLink);
        }

        if (project.demo) {
            const demoLink = document.createElement("a");
            demoLink.href = project.demo;
            demoLink.textContent = "Live demo";
            demoLink.target = "_blank";
            demoLink.rel = "noopener noreferrer";
            linksPanel.appendChild(demoLink);
        }

        if (!project.github && !project.demo) {
            const noLinks = document.createElement("p");
            noLinks.textContent = "No project links were provided.";
            linksPanel.appendChild(noLinks);
        }

        if (project.listing && project.listing.type === "sell") {
            const buyerPanel = document.createElement("section");
            buyerPanel.className = "buyer-action-panel";
            const buyerHeading = document.createElement("h3");
            buyerHeading.textContent = "Interested in this project?";
            const buyerNote = document.createElement("p");
            buyerNote.textContent = "Send a purchase request or propose your own price. This is a frontend demonstration only; no payment or ownership transfer takes place.";

            const buyerActions = document.createElement("div");
            buyerActions.className = "buyer-action-buttons";

            const buyButton = document.createElement("button");
            buyButton.type = "button";
            buyButton.className = "contact-btn buyer-buy-button";
            buyButton.textContent = project.listing.pricingType === "auction" ? "Place a bid" : "Buy / Request project";

            const offerButton = document.createElement("button");
            offerButton.type = "button";
            offerButton.className = "view-project-details buyer-offer-button";
            offerButton.textContent = "Make an offer";

            const offerForm = document.createElement("form");
            offerForm.className = "buyer-offer-form";
            offerForm.hidden = true;

            const buyerNameLabel = document.createElement("label");
            buyerNameLabel.textContent = "Your name";
            const buyerName = document.createElement("input");
            buyerName.type = "text";
            buyerName.required = true;
            buyerName.maxLength = 60;
            buyerName.placeholder = "Enter your name";

            const buyerEmailLabel = document.createElement("label");
            buyerEmailLabel.textContent = "Your email";
            const buyerEmail = document.createElement("input");
            buyerEmail.type = "email";
            buyerEmail.required = true;
            buyerEmail.placeholder = "you@example.com";

            const offerAmountLabel = document.createElement("label");
            offerAmountLabel.textContent = project.listing.pricingType === "auction" ? "Your bid (PHP)" : "Your offer (PHP)";
            const offerAmount = document.createElement("input");
            offerAmount.type = "number";
            offerAmount.min = "1";
            offerAmount.step = "0.01";
            offerAmount.required = true;
            offerAmount.placeholder = "Amount in PHP";

            const offerMessageLabel = document.createElement("label");
            offerMessageLabel.textContent = "Message (optional)";
            const offerMessage = document.createElement("textarea");
            offerMessage.rows = 3;
            offerMessage.maxLength = 300;
            offerMessage.placeholder = "Add a short note to the seller";

            const offerSubmit = document.createElement("button");
            offerSubmit.type = "submit";
            offerSubmit.className = "contact-btn";
            offerSubmit.textContent = "Send offer";
            const offerStatus = document.createElement("p");
            offerStatus.className = "buyer-action-status";
            offerStatus.setAttribute("role", "status");

            offerForm.append(buyerNameLabel, buyerName, buyerEmailLabel, buyerEmail, offerAmountLabel, offerAmount, offerMessageLabel, offerMessage, offerSubmit, offerStatus);
            buyerActions.append(buyButton, offerButton);
            buyerPanel.append(buyerHeading, buyerNote, buyerActions, offerForm);

            function saveBuyerRequest(type, amount, note) {
                const requests = readStoredArray("buyerRequests");
                requests.push({
                    id: "buyer-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
                    projectTitle: project.title || "Untitled project",
                    requestType: type,
                    amount: amount,
                    buyerName: buyerName.value.trim(),
                    buyerEmail: buyerEmail.value.trim(),
                    message: note || "",
                    date: new Date().toLocaleString(),
                    status: "Pending"
                });
                if (!safeStorageSet("buyerRequests", JSON.stringify(requests))) {
                    offerStatus.textContent = "Could not save this request. Browser storage may be full or unavailable.";
                    return false;
                }
                offerStatus.textContent = type === "purchase" ? "Purchase request saved in this browser." : "Your offer has been saved in this browser.";
                return true;
            }

            buyButton.addEventListener("click", function () {
                const buyerDetails = document.createElement("form");
                buyerDetails.className = "buyer-offer-form";
                const nameLabel = document.createElement("label");
                nameLabel.textContent = "Your name";
                const nameInput = document.createElement("input");
                nameInput.required = true;
                nameInput.maxLength = 60;
                nameInput.placeholder = "Enter your name";
                const emailLabel = document.createElement("label");
                emailLabel.textContent = "Your email";
                const emailInput = document.createElement("input");
                emailInput.type = "email";
                emailInput.required = true;
                emailInput.placeholder = "you@example.com";
                const confirmButton = document.createElement("button");
                confirmButton.type = "submit";
                confirmButton.className = "contact-btn";
                confirmButton.textContent = project.listing.pricingType === "auction" ? "Submit bid" : "Send purchase request";
                const requestStatus = document.createElement("p");
                requestStatus.className = "buyer-action-status";
                buyerDetails.append(nameLabel, nameInput, emailLabel, emailInput, confirmButton, requestStatus);
                buyerPanel.appendChild(buyerDetails);
                buyButton.disabled = true;
                buyerDetails.addEventListener("submit", function (event) {
                    event.preventDefault();
                    const requests = readStoredArray("buyerRequests");
                    requests.push({
                        id: "buyer-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
                        projectTitle: project.title || "Untitled project",
                        requestType: project.listing.pricingType === "auction" ? "bid-interest" : "purchase",
                        amount: project.listing.pricingType === "fixed" ? Number(project.listing.price) :
                            project.listing.pricingType === "auction" ? Number(project.listing.startingPrice) : null,
                        buyerName: nameInput.value.trim(),
                        buyerEmail: emailInput.value.trim(),
                        message: "",
                        date: new Date().toLocaleString(),
                        status: "Pending"
                    });
                    if (safeStorageSet("buyerRequests", JSON.stringify(requests))) {
                        requestStatus.textContent = "Request saved in this browser. No payment was made.";
                        confirmButton.disabled = true;
                    } else {
                        requestStatus.textContent = "Could not save the request. Browser storage may be full or unavailable.";
                    }
                });
            });

            offerButton.addEventListener("click", function () {
                offerForm.hidden = !offerForm.hidden;
                if (!offerForm.hidden) offerAmount.focus();
            });

            offerForm.addEventListener("submit", function (event) {
                event.preventDefault();
                const amount = Number(offerAmount.value);
                if (!Number.isFinite(amount) || amount <= 0) {
                    offerStatus.textContent = "Enter a valid amount greater than zero.";
                    return;
                }
                if (project.listing.pricingType === "auction" && amount < Number(project.listing.startingPrice)) {
                    offerStatus.textContent = "Your bid must be at least the starting price.";
                    return;
                }
                if (saveBuyerRequest(project.listing.pricingType === "auction" ? "bid" : "offer", amount, offerMessage.value.trim())) {
                    offerForm.reset();
                }
            });

            overviewPanel.appendChild(buyerPanel);
        }

        projectDetailsContent.appendChild(tabs);
        projectDetailsContent.appendChild(overviewPanel);
        projectDetailsContent.appendChild(imagesPanel);
        projectDetailsContent.appendChild(linksPanel);

        projectDetailsModal.hidden = false;

        if (closeProjectDetails) {
            closeProjectDetails.focus();
        }
    }
}

if (closeProjectDetails && projectDetailsModal) {
    closeProjectDetails.addEventListener("click", function () {
        projectDetailsModal.hidden = true;
    });

    projectDetailsModal.addEventListener("click", function (event) {
        if (event.target === projectDetailsModal) {
            projectDetailsModal.hidden = true;
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && !projectDetailsModal.hidden) {
            projectDetailsModal.hidden = true;
        }
    });
}

const projectTypeFilter = document.getElementById("projectTypeFilter");

if (browseProjectList && noProjectsMessage) {
    displayProjects(projectFilter ? projectFilter.value : "all");

    if (projectFilter) {
        projectFilter.addEventListener("change", function () {
            displayProjects(projectFilter.value);
        });
    }

    if (projectTypeFilter) {
        projectTypeFilter.addEventListener("change", function () {
            displayProjects(projectFilter ? projectFilter.value : "all", projectTypeFilter.value);
        });
    }
}

renderInterestedProjects();
