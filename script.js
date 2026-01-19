// Helper function to get color name from hex
function getColorName(hex) {
    const colorMap = {
        '#ff0000': 'red', '#00ff00': 'green', '#0000ff': 'blue',
        '#ffff00': 'yellow', '#ff00ff': 'magenta', '#00ffff': 'cyan',
        '#ffa500': 'orange', '#800080': 'purple', '#ffc0cb': 'pink',
        '#a52a2a': 'brown', '#000000': 'black', '#ffffff': 'white',
        '#808080': 'gray', '#c0c0c0': 'silver', '#ffd700': 'gold'
    };
    
    const normalized = hex.toLowerCase();
    if (colorMap[normalized]) {
        return colorMap[normalized];
    }
    
    // Convert hex to RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    
    // Determine color name based on RGB values
    if (r > g && r > b) {
        if (r > 200 && g < 100 && b < 100) return 'red';
        if (r > 150 && g > 100) return 'orange';
        return 'reddish';
    } else if (g > r && g > b) {
        if (g > 200 && r < 100 && b < 100) return 'green';
        return 'greenish';
    } else if (b > r && b > g) {
        if (b > 200 && r < 100 && g < 100) return 'blue';
        return 'bluish';
    } else if (r === g && g === b) {
        if (r > 200) return 'light';
        if (r < 50) return 'dark';
        return 'gray';
    } else if (r > 200 && g > 150 && b < 100) {
        return 'yellow';
    } else if (r > 150 && g < 100 && b > 150) {
        return 'purple';
    } else if (r > 200 && g < 150 && b > 150) {
        return 'pink';
    }
    
    return 'colored';
}

// Theme management
const themeToggle = document.getElementById('themeToggle');
const themeIcon = themeToggle.querySelector('.theme-icon');
const html = document.documentElement;

// Load saved theme or default to light
const savedTheme = localStorage.getItem('theme') || 'light';
html.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggle.addEventListener('click', () => {
    const currentTheme = html.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    updateThemeIcon(newTheme);
});

function updateThemeIcon(theme) {
    themeIcon.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// Style selection
const styleButtons = document.querySelectorAll('.style-btn');
let selectedStyle = 'watercolor';

styleButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        styleButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedStyle = btn.dataset.style;
    });
});

// Mood selection
const moodButtons = document.querySelectorAll('.mood-btn');
let selectedMood = null;

moodButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        if (btn.classList.contains('active')) {
            btn.classList.remove('active');
            selectedMood = null;
        } else {
            moodButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedMood = btn.dataset.mood;
        }
    });
});

// Color picker
const colorPicker = document.getElementById('colorPicker');
const colorHex = document.getElementById('colorHex');
const clearColorBtn = document.getElementById('clearColorBtn');
let selectedColor = null;

colorPicker.addEventListener('input', (e) => {
    const color = e.target.value;
    colorHex.value = color;
    selectedColor = color;
});

colorHex.addEventListener('input', (e) => {
    const hex = e.target.value;
    if (/^#[0-9A-F]{6}$/i.test(hex)) {
        colorPicker.value = hex;
        selectedColor = hex;
    }
});

clearColorBtn.addEventListener('click', () => {
    colorPicker.value = '#6366f1';
    colorHex.value = '#6366f1';
    selectedColor = null;
});

// Gradient colors
const gradientColors = document.getElementById('gradientColors');
const addGradientColorBtn = document.getElementById('addGradientColorBtn');
let gradientColorValues = [];

function updateGradientColors() {
    gradientColorValues = [];
    const colorPickers = gradientColors.querySelectorAll('.gradient-color-picker');
    colorPickers.forEach(picker => {
        if (picker.value) {
            gradientColorValues.push(picker.value);
        }
    });
}

function addGradientColor(color = '#6366f1') {
    const colorItem = document.createElement('div');
    colorItem.className = 'gradient-color-item';
    colorItem.innerHTML = `
        <input type="color" class="gradient-color-picker" value="${color}">
        <button class="remove-gradient-btn">×</button>
    `;
    
    const removeBtn = colorItem.querySelector('.remove-gradient-btn');
    removeBtn.addEventListener('click', () => {
        colorItem.remove();
        updateGradientColors();
    });
    
    const picker = colorItem.querySelector('.gradient-color-picker');
    picker.addEventListener('input', updateGradientColors);
    
    gradientColors.appendChild(colorItem);
    updateGradientColors();
}

addGradientColorBtn.addEventListener('click', () => {
    addGradientColor();
});

// Initialize gradient colors
gradientColors.querySelectorAll('.gradient-color-picker').forEach(picker => {
    picker.addEventListener('input', updateGradientColors);
});

gradientColors.querySelectorAll('.remove-gradient-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        btn.parentElement.remove();
        updateGradientColors();
    });
});

updateGradientColors();

// Art generation using Hugging Face API
const generateBtn = document.getElementById('generateBtn');
const promptInput = document.getElementById('promptInput');
const resultSection = document.getElementById('resultSection');
const generatedImage = document.getElementById('generatedImage');
const btnText = generateBtn.querySelector('.btn-text');
const btnLoader = generateBtn.querySelector('.btn-loader');

// Using Hugging Face Inference API (free, no API key required for public models)
// We'll use a proxy approach or direct API call
const HF_API_URL = 'https://api-inference.huggingface.co/models/runwayml/stable-diffusion-v1-5';

generateBtn.addEventListener('click', async () => {
    const prompt = promptInput.value.trim();
    if (!prompt) {
        alert('Please enter a prompt!');
        return;
    }

    // Enhance prompt with style
    const stylePrompts = {
        'watercolor': 'watercolor painting style, soft brushstrokes, translucent colors',
        'oil pastel': 'oil pastel art style, vibrant colors, textured surface',
        'pencil': 'pencil sketch style, detailed shading, black and white',
        'anime': 'anime style, manga art, vibrant colors, detailed',
        'digital': 'digital art style, high quality, detailed, professional',
        'mesh': 'mesh art style, geometric patterns, 3D wireframe'
    };

    // Add mood to prompt
    const moodPrompts = {
        'happy': 'happy, cheerful, bright, joyful atmosphere',
        'calm': 'calm, peaceful, serene, tranquil atmosphere',
        'energetic': 'energetic, dynamic, vibrant, lively atmosphere',
        'mysterious': 'mysterious, dark, enigmatic, moody atmosphere',
        'melancholic': 'melancholic, somber, contemplative, emotional atmosphere',
        'vibrant': 'vibrant, colorful, energetic, lively atmosphere',
        'serene': 'serene, peaceful, calm, soothing atmosphere',
        'dramatic': 'dramatic, intense, powerful, striking atmosphere'
    };

    // Build color description
    let colorDescription = '';
    if (selectedColor) {
        const colorName = getColorName(selectedColor);
        colorDescription = `, primarily ${colorName} color scheme, ${selectedColor}`;
    }

    // Build gradient description
    let gradientDescription = '';
    if (gradientColorValues.length >= 2) {
        const colorNames = gradientColorValues.map(c => getColorName(c));
        gradientDescription = `, smooth gradient transitioning from ${colorNames.join(' to ')}, seamless color blend`;
    } else if (gradientColorValues.length === 1) {
        const colorName = getColorName(gradientColorValues[0]);
        gradientDescription = `, ${colorName} gradient tones`;
    }

    // Build enhanced prompt
    let enhancedPrompt = prompt;
    enhancedPrompt += `, ${stylePrompts[selectedStyle] || stylePrompts['digital']}`;
    
    if (selectedMood) {
        enhancedPrompt += `, ${moodPrompts[selectedMood]}`;
    }
    
    if (colorDescription) {
        enhancedPrompt += colorDescription;
    }
    
    if (gradientDescription) {
        enhancedPrompt += gradientDescription;
    }
    
    enhancedPrompt += ', high quality, detailed';

    // Disable button and show loading screen
    generateBtn.disabled = true;
    btnText.style.display = 'none';
    btnLoader.style.display = 'inline';
    
    // Show loading modal
    const loadingModal = document.getElementById('loadingModal');
    loadingModal.style.display = 'block';

    try {
        // Using a CORS proxy or direct API call
        // Note: Hugging Face API may require API token for some models
        // For demo purposes, we'll use a free alternative approach
        
        // Alternative: Use Replicate API or another free service
        // For now, let's use a mock approach that can be replaced with actual API
        
        const imageData = await generateImageWithAPI(enhancedPrompt);
        
        if (imageData) {
            // Wait for the image to actually load before hiding the loading screen
            await new Promise((resolve, reject) => {
                generatedImage.onload = () => {
                    resolve();
                };
                generatedImage.onerror = () => {
                    reject(new Error('Failed to load image'));
                };
                
                // Set the src to start loading
                generatedImage.src = imageData;
                
                // Check if image is already loaded (cached)
                if (generatedImage.complete && generatedImage.naturalHeight !== 0) {
                    resolve();
                }
            });
            
            resultSection.style.display = 'block';
            resultSection.scrollIntoView({ behavior: 'smooth' });
            
            // Store current image data for sharing/downloading
            window.currentImageData = imageData;
            window.currentPrompt = prompt;
            window.currentStyle = selectedStyle;
            window.originalPrompt = prompt;
            
            // Initialize chat with the generated art
            initializeChat();
        } else {
            throw new Error('Failed to generate image');
        }
    } catch (error) {
        console.error('Error generating image:', error);
        alert('Failed to generate image. Please try again. Note: This demo uses a free API that may have rate limits.');
    } finally {
        // Hide loading screen only after image is loaded or error occurs
        loadingModal.style.display = 'none';
        generateBtn.disabled = false;
        btnText.style.display = 'inline';
        btnLoader.style.display = 'none';
    }
});

// Image generation function
async function generateImageWithAPI(prompt) {
    // Option 1: Try Hugging Face API (may require API token)
    try {
        const response = await fetch(HF_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ inputs: prompt }),
        });

        if (response.ok) {
            const blob = await response.blob();
            return URL.createObjectURL(blob);
        }
    } catch (error) {
        console.log('Hugging Face API failed, trying alternative...');
    }

    // Option 2: Use a free image generation service
    // Using Pollinations.ai as a free alternative
    try {
        const pollinationsUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${Math.random()}`;
        return pollinationsUrl;
    } catch (error) {
        console.error('Pollinations API failed:', error);
        return null;
    }
}

// Download functionality
const downloadBtn = document.getElementById('downloadBtn');
downloadBtn.addEventListener('click', () => {
    if (!window.currentImageData) return;
    
    const link = document.createElement('a');
    link.href = window.currentImageData;
    link.download = `artify-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
});

// Gallery management
let gallery = JSON.parse(localStorage.getItem('artifyGallery') || '[]');

function saveToGallery() {
    if (!window.currentImageData) return;
    
    const artItem = {
        id: Date.now(),
        image: window.currentImageData,
        prompt: window.currentPrompt,
        style: window.currentStyle,
        date: new Date().toISOString()
    };
    
    gallery.unshift(artItem);
    localStorage.setItem('artifyGallery', JSON.stringify(gallery));
    renderGallery();
    alert('Art saved to gallery!');
}

const saveToGalleryBtn = document.getElementById('saveToGalleryBtn');
saveToGalleryBtn.addEventListener('click', saveToGallery);

function renderGallery() {
    const galleryGrid = document.getElementById('gallery');
    
    if (gallery.length === 0) {
        galleryGrid.innerHTML = '<p class="empty-gallery">No art in gallery yet. Generate some art to get started!</p>';
        return;
    }
    
    galleryGrid.innerHTML = gallery.map(item => `
        <div class="gallery-item" data-id="${item.id}">
            <img src="${item.image}" alt="${item.prompt}">
            <div class="gallery-item-overlay">
                <p><strong>${item.prompt}</strong></p>
                <p style="font-size: 0.9rem; opacity: 0.9;">Style: ${item.style}</p>
                <div class="gallery-item-actions">
                    <button class="gallery-item-btn" onclick="downloadGalleryItem(${item.id})">💾</button>
                    <button class="gallery-item-btn" onclick="shareGalleryItem(${item.id})">🔗</button>
                    <button class="gallery-item-btn" onclick="deleteGalleryItem(${item.id})">🗑️</button>
                </div>
            </div>
        </div>
    `).join('');
}

// Gallery item functions (global for onclick handlers)
window.downloadGalleryItem = function(id) {
    const item = gallery.find(i => i.id === id);
    if (!item) return;
    
    const link = document.createElement('a');
    link.href = item.image;
    link.download = `artify-${id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
};

window.shareGalleryItem = function(id) {
    const item = gallery.find(i => i.id === id);
    if (!item) return;
    
    window.currentImageData = item.image;
    window.currentPrompt = item.prompt;
    window.currentStyle = item.style;
    openShareModal();
};

window.deleteGalleryItem = function(id) {
    if (confirm('Are you sure you want to delete this art from your gallery?')) {
        gallery = gallery.filter(i => i.id !== id);
        localStorage.setItem('artifyGallery', JSON.stringify(gallery));
        renderGallery();
    }
};

// Share functionality
const shareBtn = document.getElementById('shareBtn');
const shareModal = document.getElementById('shareModal');
const shareUrl = document.getElementById('shareUrl');
const copyUrlBtn = document.getElementById('copyUrlBtn');
const closeModal = document.querySelector('.close-modal');

function openShareModal() {
    if (!window.currentImageData) return;
    
    // Create a data URL for sharing
    const shareData = {
        image: window.currentImageData,
        prompt: window.currentPrompt,
        style: window.currentStyle
    };
    
    // For demo, we'll create a shareable link using data URI
    // In production, you'd upload to a server and get a real URL
    const shareableData = btoa(JSON.stringify(shareData));
    const currentUrl = window.location.origin + window.location.pathname;
    shareUrl.value = `${currentUrl}?share=${shareableData}`;
    
    shareModal.style.display = 'block';
}

shareBtn.addEventListener('click', openShareModal);

closeModal.addEventListener('click', () => {
    shareModal.style.display = 'none';
});

window.addEventListener('click', (e) => {
    if (e.target === shareModal) {
        shareModal.style.display = 'none';
    }
});

copyUrlBtn.addEventListener('click', () => {
    shareUrl.select();
    document.execCommand('copy');
    copyUrlBtn.textContent = '✓ Copied!';
    setTimeout(() => {
        copyUrlBtn.textContent = '📋 Copy Link';
    }, 2000);
});

// Social sharing
document.getElementById('shareTwitter').addEventListener('click', () => {
    const text = encodeURIComponent(`Check out my AI art: "${window.currentPrompt}"`);
    const url = encodeURIComponent(shareUrl.value);
    window.open(`https://twitter.com/intent/tweet?text=${text}&url=${url}`, '_blank');
});

document.getElementById('shareFacebook').addEventListener('click', () => {
    const url = encodeURIComponent(shareUrl.value);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, '_blank');
});

document.getElementById('shareWhatsApp').addEventListener('click', () => {
    const text = encodeURIComponent(`Check out my AI art: "${window.currentPrompt}" - ${shareUrl.value}`);
    window.open(`https://wa.me/?text=${text}`, '_blank');
});

// Chat System
let chatHistory = [];
let refinedPrompt = '';

function initializeChat() {
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = '';
    chatHistory = [];
    refinedPrompt = window.currentPrompt || '';
    
    // Wait a moment for the image to be visible, then send automatic AI message
    setTimeout(() => {
        sendAutomaticAIMessage();
    }, 1500);
}

async function sendAutomaticAIMessage() {
    const prompt = window.currentPrompt || '';
    const style = window.currentStyle || 'digital';
    
    // Create an engaging AI message based on the generated art
    const messages = [
        `🎨 Great! I've created your ${style} artwork based on "${prompt}". How do you like it?`,
        `✨ Your ${style} art is ready! What would you like to adjust or improve?`,
        `🎭 Here's your artwork in ${style} style! Want to make any changes? I can help you refine colors, add details, or modify the style.`,
        `🌟 Beautiful ${style} artwork generated! Tell me what you'd like to change - I can make it brighter, darker, add more details, or adjust the colors.`,
        `💫 Your ${style} creation is complete! What aspects would you like to enhance or modify?`
    ];
    
    // Pick a random message for variety
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    
    // Show thinking indicator
    const thinkingDiv = document.createElement('div');
    thinkingDiv.className = 'chat-message ai thinking';
    thinkingDiv.textContent = 'AI is typing...';
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.appendChild(thinkingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Simulate AI typing delay for more natural conversation
    setTimeout(() => {
        thinkingDiv.remove();
        addChatMessage('ai', randomMessage);
        chatHistory.push({ role: 'assistant', content: randomMessage });
    }, 1000 + Math.random() * 1000); // Random delay between 1-2 seconds
}

function addChatMessage(role, message) {
    const chatMessages = document.getElementById('chatMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${role}`;
    messageDiv.textContent = message;
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

const chatInput = document.getElementById('chatInput');
const sendChatBtn = document.getElementById('sendChatBtn');
const applyChangesBtn = document.getElementById('applyChangesBtn');

// Send chat message
async function sendChatMessage() {
    const message = chatInput.value.trim();
    if (!message) return;
    
    // Add user message
    addChatMessage('user', message);
    chatHistory.push({ role: 'user', content: message });
    chatInput.value = '';
    sendChatBtn.disabled = true;
    
    // Show thinking message
    const thinkingDiv = document.createElement('div');
    thinkingDiv.className = 'chat-message ai thinking';
    thinkingDiv.textContent = 'Thinking...';
    const chatMessages = document.getElementById('chatMessages');
    chatMessages.appendChild(thinkingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    try {
        // Get AI response
        const aiResponse = await getAIResponse(message);
        
        // Remove thinking message
        thinkingDiv.remove();
        
        // Add AI response
        addChatMessage('ai', aiResponse.text);
        chatHistory.push({ role: 'assistant', content: aiResponse.text });
        
        // Update refined prompt if AI suggests changes
        if (aiResponse.refinedPrompt) {
            refinedPrompt = aiResponse.refinedPrompt;
            applyChangesBtn.style.display = 'block';
        }
    } catch (error) {
        console.error('Error getting AI response:', error);
        thinkingDiv.remove();
        addChatMessage('ai', 'Sorry, I encountered an error. Please try again.');
    } finally {
        sendChatBtn.disabled = false;
        chatInput.focus();
    }
}

// Get AI response using free API
async function getAIResponse(userMessage) {
    const currentPrompt = refinedPrompt || window.currentPrompt || '';
    const currentStyle = window.currentStyle || 'digital';
    
    // Create context for the AI
    const context = `You are an AI art assistant helping to refine artwork. 
Current artwork prompt: "${currentPrompt}"
Current style: ${currentStyle}
User's request: "${userMessage}"

Analyze the user's request and provide:
1. A helpful response acknowledging their request
2. A refined prompt that incorporates their changes

Respond in JSON format: {"text": "your response", "refinedPrompt": "refined prompt with changes"}`;

    try {
        // Try using Hugging Face's text generation API
        const response = await fetch('https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                inputs: {
                    past_user_inputs: chatHistory.filter(m => m.role === 'user').slice(-3).map(m => m.content),
                    generated_responses: chatHistory.filter(m => m.role === 'assistant').slice(-3).map(m => m.content),
                    text: userMessage
                }
            }),
        });

        if (response.ok) {
            const data = await response.json();
            // Process the response
            let aiText = data.generated_text || "I understand. Let me help you refine that.";
            
            // Create refined prompt based on user message
            let newPrompt = currentPrompt;
            const lowerMessage = userMessage.toLowerCase();
            
            // Simple prompt refinement logic
            if (lowerMessage.includes('brighter') || lowerMessage.includes('lighter')) {
                newPrompt += ', brighter, more light';
            }
            if (lowerMessage.includes('darker')) {
                newPrompt += ', darker, more shadows';
            }
            if (lowerMessage.includes('color') || lowerMessage.includes('colour')) {
                newPrompt += ', vibrant colors';
            }
            if (lowerMessage.includes('detail') || lowerMessage.includes('more')) {
                newPrompt += ', highly detailed';
            }
            if (lowerMessage.includes('simple') || lowerMessage.includes('minimal')) {
                newPrompt += ', simple, minimal';
            }
            if (lowerMessage.includes('add') || lowerMessage.includes('include')) {
                // Extract what to add from the message
                const addMatch = userMessage.match(/(?:add|include)\s+(.+?)(?:\.|$)/i);
                if (addMatch) {
                    newPrompt += `, ${addMatch[1]}`;
                }
            }
            
            return {
                text: aiText,
                refinedPrompt: newPrompt
            };
        }
    } catch (error) {
        console.log('Hugging Face chat API failed, using fallback...');
    }
    
    // Fallback: Simple rule-based response
    let newPrompt = currentPrompt;
    const lowerMessage = userMessage.toLowerCase();
    let responseText = "I'll help you update your artwork. ";
    
    if (lowerMessage.includes('brighter') || lowerMessage.includes('lighter')) {
        newPrompt += ', brighter, more light';
        responseText += "I'll make it brighter with more light.";
    } else if (lowerMessage.includes('darker')) {
        newPrompt += ', darker, more shadows';
        responseText += "I'll add more shadows and make it darker.";
    } else if (lowerMessage.includes('color') || lowerMessage.includes('colour')) {
        newPrompt += ', vibrant colors, rich color palette';
        responseText += "I'll enhance the colors to make them more vibrant.";
    } else if (lowerMessage.includes('detail') || lowerMessage.includes('more detail')) {
        newPrompt += ', highly detailed, intricate details';
        responseText += "I'll add more intricate details.";
    } else if (lowerMessage.includes('simple') || lowerMessage.includes('minimal')) {
        newPrompt += ', simple, minimal, clean';
        responseText += "I'll simplify the design to be more minimal.";
    } else {
        // General refinement - incorporate the user's message
        newPrompt += `, ${userMessage}`;
        responseText += `I'll incorporate your request: "${userMessage}"`;
    }
    
    return {
        text: responseText,
        refinedPrompt: newPrompt
    };
}

// Event listeners for chat
sendChatBtn.addEventListener('click', sendChatMessage);
chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendChatMessage();
    }
});

// Apply changes button
applyChangesBtn.addEventListener('click', async () => {
    if (!refinedPrompt) return;
    
    // Show loading
    const loadingModal = document.getElementById('loadingModal');
    loadingModal.style.display = 'block';
    applyChangesBtn.disabled = true;
    
    try {
        // Enhance prompt with style
        const stylePrompts = {
            'watercolor': 'watercolor painting style, soft brushstrokes, translucent colors',
            'oil pastel': 'oil pastel art style, vibrant colors, textured surface',
            'pencil': 'pencil sketch style, detailed shading, black and white',
            'anime': 'anime style, manga art, vibrant colors, detailed',
            'digital': 'digital art style, high quality, detailed, professional',
            'mesh': 'mesh art style, geometric patterns, 3D wireframe'
        };
        
        const enhancedPrompt = `${refinedPrompt}, ${stylePrompts[window.currentStyle] || stylePrompts['digital']}, high quality, detailed`;
        
        const imageData = await generateImageWithAPI(enhancedPrompt);
        
        if (imageData) {
            // Wait for image to load
            await new Promise((resolve, reject) => {
                generatedImage.onload = () => resolve();
                generatedImage.onerror = () => reject(new Error('Failed to load image'));
                generatedImage.src = imageData;
                
                if (generatedImage.complete && generatedImage.naturalHeight !== 0) {
                    resolve();
                }
            });
            
            // Update stored data
            window.currentImageData = imageData;
            window.currentPrompt = refinedPrompt;
            window.originalPrompt = refinedPrompt;
            
            // Add success message to chat with automatic follow-up
            addChatMessage('ai', '✨ Artwork updated! How do you like the changes?');
            chatHistory.push({ role: 'assistant', content: '✨ Artwork updated! How do you like the changes?' });
            
            // Hide apply button
            applyChangesBtn.style.display = 'none';
            
            // Send a follow-up AI message after a short delay
            setTimeout(() => {
                const followUpMessages = [
                    'Is there anything else you\'d like to adjust?',
                    'Want to make any other changes?',
                    'Feel free to ask for more refinements if needed!',
                    'The artwork looks great! Anything else you want to modify?'
                ];
                const followUp = followUpMessages[Math.floor(Math.random() * followUpMessages.length)];
                
                const thinkingDiv = document.createElement('div');
                thinkingDiv.className = 'chat-message ai thinking';
                thinkingDiv.textContent = 'AI is typing...';
                const chatMessages = document.getElementById('chatMessages');
                chatMessages.appendChild(thinkingDiv);
                chatMessages.scrollTop = chatMessages.scrollHeight;
                
                setTimeout(() => {
                    thinkingDiv.remove();
                    addChatMessage('ai', followUp);
                    chatHistory.push({ role: 'assistant', content: followUp });
                }, 800 + Math.random() * 700);
            }, 2000);
        } else {
            throw new Error('Failed to generate image');
        }
    } catch (error) {
        console.error('Error applying changes:', error);
        addChatMessage('ai', 'Sorry, I encountered an error while updating the artwork. Please try again.');
    } finally {
        loadingModal.style.display = 'none';
        applyChangesBtn.disabled = false;
    }
});

// Check for shared content on page load
window.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const shareData = urlParams.get('share');
    
    if (shareData) {
        try {
            const data = JSON.parse(atob(shareData));
            window.currentImageData = data.image;
            window.currentPrompt = data.prompt;
            window.currentStyle = data.style;
            generatedImage.src = data.image;
            resultSection.style.display = 'block';
            resultSection.scrollIntoView({ behavior: 'smooth' });
            initializeChat();
        } catch (e) {
            console.error('Error loading shared content:', e);
        }
    }
    
    renderGallery();
});
