let selectedTemplate = 'balloons';
let candlesBlown = false;
let isTransitioning = false;

const STORAGE_KEYS = {
    PHOTOS: 'birthday_photos',
    WISHES: 'birthday_wishes',
    MESSAGES: 'birthday_messages',
    CARDS: 'birthday_cards'
};

function saveToStorage(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function loadFromStorage(key) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
}

function showSection(sectionId) {
    if (isTransitioning) return;
    isTransitioning = true;
    
    const currentSection = document.querySelector('.section.active');
    const targetSection = document.getElementById(sectionId);
    
    if (currentSection && currentSection !== targetSection) {
        currentSection.classList.remove('active');
        setTimeout(() => {
            targetSection.classList.add('active');
            isTransitioning = false;
            updateNavActive(sectionId);
            if (sectionId === 'wishes') {
                loadWishes();
            }
        }, 300);
    } else if (!currentSection) {
        targetSection.classList.add('active');
        isTransitioning = false;
        updateNavActive(sectionId);
        if (sectionId === 'wishes') {
            loadWishes();
        }
    } else {
        isTransitioning = false;
    }
}

function updateNavActive(sectionId) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    const activeLink = document.querySelector(`a[href="#${sectionId}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
}

function toggleMenu() {
    document.querySelector('.nav-links').classList.toggle('active');
}

function startCountdown() {
    const birthdayDate = new Date('2026-09-10T00:00:00').getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = birthdayDate - now;
        
        if (distance < 0) {
            document.getElementById('countdown').innerHTML = '<div class="countdown-item"><span>🎉</span><span class="label">生日快乐!</span></div>';
            return;
        }
        
        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);
        
        document.getElementById('days').innerText = String(days).padStart(2, '0');
        document.getElementById('hours').innerText = String(hours).padStart(2, '0');
        document.getElementById('minutes').innerText = String(minutes).padStart(2, '0');
        document.getElementById('seconds').innerText = String(seconds).padStart(2, '0');
    }
    
    updateCountdown();
    setInterval(updateCountdown, 1000);
}



function uploadPhoto() {
    const input = document.getElementById('photoInput');
    const file = input.files[0];
    
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const photoData = {
                id: Date.now().toString(),
                url: e.target.result,
                caption: '新上传的照片',
                createdAt: new Date().toISOString()
            };
            
            const photos = loadFromStorage(STORAGE_KEYS.PHOTOS);
            photos.unshift(photoData);
            saveToStorage(STORAGE_KEYS.PHOTOS, photos);
            
            addPhotoToGrid(photoData);
        };
        reader.readAsDataURL(file);
        input.value = '';
    }
}

function addPhotoToGrid(photo) {
    const photoGrid = document.getElementById('photoGrid');
    const photoItem = document.createElement('div');
    photoItem.className = 'photo-item';
    photoItem.dataset.id = photo.id;
    photoItem.innerHTML = `
        <img src="${photo.url}" alt="${photo.caption}">
        <div class="photo-overlay">${photo.caption}</div>
        <button class="delete-btn" onclick="deletePhoto('${photo.id}')">🗑️</button>
    `;
    photoGrid.insertBefore(photoItem, photoGrid.firstChild);
}

function deletePhoto(photoId) {
    const photos = loadFromStorage(STORAGE_KEYS.PHOTOS);
    const filteredPhotos = photos.filter(p => p.id !== photoId);
    saveToStorage(STORAGE_KEYS.PHOTOS, filteredPhotos);
    
    const photoItem = document.querySelector(`.photo-item[data-id="${photoId}"]`);
    if (photoItem) {
        photoItem.style.transform = 'scale(0)';
        photoItem.style.opacity = '0';
        setTimeout(() => {
            photoItem.remove();
        }, 300);
    }
}

function loadPhotos() {
    const photoGrid = document.getElementById('photoGrid');
    photoGrid.innerHTML = '';
    
    const photos = loadFromStorage(STORAGE_KEYS.PHOTOS);
    photos.forEach(addPhotoToGrid);
}

function addWish(content, author = '匿名', template = null, message = null, sender = null) {
    const wishData = {
        id: Date.now().toString(),
        content: content || message || '',
        author: author || sender || '匿名',
        template: template,
        top: Math.random() * 60 + 10,
        left: Math.random() * 70 + 10,
        color: getRandomColor(),
        createdAt: new Date().toISOString()
    };
    
    const wishes = loadFromStorage(STORAGE_KEYS.WISHES);
    wishes.push(wishData);
    saveToStorage(STORAGE_KEYS.WISHES, wishes);
    
    renderWishCard(wishData);
}

function renderWishCard(wish) {
    const wishWall = document.getElementById('wishWall');
    const wishCard = document.createElement('div');
    wishCard.className = 'wish-card';
    wishCard.dataset.id = wish.id;
    
    wishCard.style.top = `${wish.top}%`;
    wishCard.style.left = `${wish.left}%`;
    wishCard.style.background = wish.color;
    
    let cardContent = `<p>${wish.content}</p><span class="wish-author">${wish.author}</span>`;
    
    if (wish.template) {
        const icons = {
            balloons: '🎈',
            cake: '🎂',
            stars: '⭐',
            flowers: '🌸',
            'line-dog': '🐶',
            'xue-zhi-qian': '🎤',
            'huang-zi-hong-fan': '🌟',
            'tao-zhe': '🎹'
        };
        cardContent = `<div class="wish-icon">${icons[wish.template] || '🎁'}</div>` + cardContent;
    }
    
    wishCard.innerHTML = `
        ${cardContent}
        <div class="wish-actions">
            <button class="edit-btn" onclick="editWish('${wish.id}')">✏️</button>
            <button class="delete-wish-btn" onclick="deleteWish('${wish.id}')">🗑️</button>
        </div>
    `;
    
    wishCard.addEventListener('click', (e) => {
        if (!e.target.closest('.wish-actions')) {
            wishCard.classList.toggle('expanded');
        }
    });
    
    wishWall.appendChild(wishCard);
}

function deleteWish(wishId) {
    const wishes = loadFromStorage(STORAGE_KEYS.WISHES);
    const filteredWishes = wishes.filter(w => w.id !== wishId);
    saveToStorage(STORAGE_KEYS.WISHES, filteredWishes);
    
    const wishCard = document.querySelector(`.wish-card[data-id="${wishId}"]`);
    if (wishCard) {
        wishCard.style.transform = 'scale(0)';
        wishCard.style.opacity = '0';
        setTimeout(() => {
            wishCard.remove();
        }, 300);
    }
}

function editWish(wishId) {
    const wishes = loadFromStorage(STORAGE_KEYS.WISHES);
    const wish = wishes.find(w => w.id === wishId);
    
    if (wish) {
        const newContent = prompt('编辑愿望内容:', wish.content);
        if (newContent !== null) {
            wish.content = newContent.trim();
            saveToStorage(STORAGE_KEYS.WISHES, wishes);
            
            const wishCard = document.querySelector(`.wish-card[data-id="${wishId}"]`);
            if (wishCard) {
                const p = wishCard.querySelector('p');
                if (p) p.innerText = wish.content;
            }
        }
    }
}

function submitWish() {
    const wishInput = document.getElementById('wishInput');
    const wishAuthor = document.getElementById('wishAuthor');
    
    const content = wishInput.value.trim();
    const author = wishAuthor.value.trim() || '匿名';
    
    if (content) {
        addWish(content, author);
        wishInput.value = '';
        wishAuthor.value = '';
    }
}

function initDefaultData() {
    const hasVisited = localStorage.getItem('hasVisited');
    if (!hasVisited) {
        const defaultPhotos = [
            { id: '1', url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20birthday%20party%20celebration%20colorful%20balloons%20cake&image_size=square_hd', caption: '生日派对', createdAt: new Date().toISOString() },
            { id: '2', url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=beautiful%20birthday%20cake%20with%20candles%20and%20flowers&image_size=square_hd', caption: '美味蛋糕', createdAt: new Date().toISOString() },
            { id: '3', url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=friends%20celebrating%20birthday%20together%20laughing&image_size=square_hd', caption: '好友相聚', createdAt: new Date().toISOString() },
            { id: '4', url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=birthday%20gifts%20presents%20colorful%20wrapping&image_size=square_hd', caption: '精美礼物', createdAt: new Date().toISOString() },
            { id: '5', url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=birthday%20balloons%20decoration%20festive%20party&image_size=square_hd', caption: '气球装饰', createdAt: new Date().toISOString() },
            { id: '6', url: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=happy%20family%20celebrating%20birthday%20warm%20atmosphere&image_size=square_hd', caption: '温馨时刻', createdAt: new Date().toISOString() }
        ];
        saveToStorage(STORAGE_KEYS.PHOTOS, defaultPhotos);
        
        const defaultWishes = [
            { id: '1', content: '愿世界和平 ✨', author: '小明', top: 10, left: 15, color: 'rgba(255, 215, 0, 0.9)', createdAt: new Date().toISOString() },
            { id: '2', content: '身体健康，万事如意 🤗', author: '小红', top: 25, left: 60, color: 'rgba(255, 105, 180, 0.9)', createdAt: new Date().toISOString() },
            { id: '3', content: '早日实现梦想 🚀', author: '小华', top: 50, left: 25, color: 'rgba(147, 112, 219, 0.9)', createdAt: new Date().toISOString() },
            { id: '4', content: '每天都开心快乐 😊', author: '小李', top: 65, left: 70, color: 'rgba(0, 206, 209, 0.9)', createdAt: new Date().toISOString() },
            { id: '5', content: '财源滚滚来 💰', author: '小王', top: 40, left: 80, color: 'rgba(255, 165, 0, 0.9)', createdAt: new Date().toISOString() },
            { id: '6', content: '学业进步 🏆', author: '小张', top: 75, left: 35, color: 'rgba(255, 192, 203, 0.9)', createdAt: new Date().toISOString() }
        ];
        saveToStorage(STORAGE_KEYS.WISHES, defaultWishes);
        
        const defaultMessages = [
            { id: '1', author: '爸爸', content: '生日快乐！愿你健康成长，学业进步！', avatar: '👤', createdAt: new Date(Date.now() - 300000).toISOString() },
            { id: '2', author: '妈妈', content: '宝贝，生日快乐！妈妈永远爱你！', avatar: '👩', createdAt: new Date(Date.now() - 600000).toISOString() },
            { id: '3', author: '好朋友小美', content: '生日快乐！周末一起去玩吧！🎮', avatar: '👧', createdAt: new Date(Date.now() - 1200000).toISOString() }
        ];
        saveToStorage(STORAGE_KEYS.MESSAGES, defaultMessages);
        
        localStorage.setItem('hasVisited', 'true');
    }
}

function loadWishes() {
    const wishWall = document.getElementById('wishWall');
    wishWall.innerHTML = '';
    
    const wishes = loadFromStorage(STORAGE_KEYS.WISHES);
    wishes.forEach(renderWishCard);
}

function getRandomColor() {
    const colors = [
        'rgba(255, 215, 0, 0.9)',
        'rgba(255, 105, 180, 0.9)',
        'rgba(147, 112, 219, 0.9)',
        'rgba(0, 206, 209, 0.9)',
        'rgba(255, 165, 0, 0.9)',
        'rgba(255, 192, 203, 0.9)'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

function blowCandles() {
    if (candlesBlown) return;
    
    const flames = document.querySelectorAll('.flame');
    flames.forEach((flame, index) => {
        setTimeout(() => {
            flame.style.opacity = '0';
            createSmoke(index);
        }, index * 100);
    });
    
    setTimeout(() => {
        createFireworks();
        document.getElementById('birthdayMessage').innerText = '🎉 生日快乐！愿你的所有愿望都能实现！🎉';
        document.getElementById('blowBtn').style.display = 'none';
        document.getElementById('relightBtn').style.display = 'block';
        candlesBlown = true;
    }, 600);
}

function createSmoke(candleIndex) {
    const smokeContainer = document.getElementById('smoke');
    const smoke = document.createElement('div');
    smoke.className = 'smoke';
    
    const left = 30 + candleIndex * 25;
    smoke.style.left = `${left}%`;
    smoke.style.top = '50%';
    
    smokeContainer.appendChild(smoke);
    
    setTimeout(() => {
        smoke.remove();
    }, 2000);
}

function createFireworks() {
    const fireworksContainer = document.getElementById('fireworks');
    const colors = ['#FFD700', '#FF69B4', '#00CED1', '#FF1493', '#9370DB'];
    
    for (let i = 0; i < 20; i++) {
        setTimeout(() => {
            const firework = document.createElement('div');
            firework.className = 'firework';
            
            const left = Math.random() * 100;
            const top = Math.random() * 80;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            firework.style.left = `${left}%`;
            firework.style.top = `${top}%`;
            firework.style.background = color;
            
            fireworksContainer.appendChild(firework);
            
            setTimeout(() => {
                firework.remove();
            }, 1000);
        }, i * 100);
    }
}

function relightCandles() {
    const flames = document.querySelectorAll('.flame');
    flames.forEach((flame, index) => {
        setTimeout(() => {
            flame.style.opacity = '1';
        }, index * 100);
    });
    
    document.getElementById('birthdayMessage').innerText = '';
    document.getElementById('blowBtn').style.display = 'block';
    document.getElementById('relightBtn').style.display = 'none';
    candlesBlown = false;
}

function sendMessage() {
    const messageAuthor = document.getElementById('messageAuthor');
    const messageContent = document.getElementById('messageContent');
    
    const author = messageAuthor.value.trim() || '匿名';
    const content = messageContent.value.trim();
    
    if (content) {
        const avatars = ['👤', '👩', '👨', '👧', '👦', '👵', '👴', '🧑'];
        const avatar = avatars[Math.floor(Math.random() * avatars.length)];
        
        const messageData = {
            id: Date.now().toString(),
            author,
            content,
            avatar,
            createdAt: new Date().toISOString()
        };
        
        const messages = loadFromStorage(STORAGE_KEYS.MESSAGES);
        messages.unshift(messageData);
        saveToStorage(STORAGE_KEYS.MESSAGES, messages);
        
        renderMessage(messageData);
        
        messageAuthor.value = '';
        messageContent.value = '';
    }
}

function renderMessage(message) {
    const messageList = document.getElementById('messageList');
    const messageItem = document.createElement('div');
    messageItem.className = 'message-item';
    messageItem.dataset.id = message.id;
    
    const date = new Date(message.createdAt);
    const timeStr = formatTime(date);
    
    messageItem.innerHTML = `
        <div class="avatar">${message.avatar}</div>
        <div class="message-content">
            <div class="message-header">
                <span class="author">${message.author}</span>
                <span class="time">${timeStr}</span>
            </div>
            <p>${message.content}</p>
            <button class="delete-message-btn" onclick="deleteMessage('${message.id}')">🗑️ 删除</button>
        </div>
    `;
    
    messageList.insertBefore(messageItem, messageList.firstChild);
}

function deleteMessage(messageId) {
    const messages = loadFromStorage(STORAGE_KEYS.MESSAGES);
    const filteredMessages = messages.filter(m => m.id !== messageId);
    saveToStorage(STORAGE_KEYS.MESSAGES, filteredMessages);
    
    const messageItem = document.querySelector(`.message-item[data-id="${messageId}"]`);
    if (messageItem) {
        messageItem.style.opacity = '0';
        messageItem.style.transform = 'translateX(-20px)';
        setTimeout(() => {
            messageItem.remove();
        }, 300);
    }
}

function formatTime(date) {
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`;
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`;
    return `${date.getMonth() + 1}月${date.getDate()}日`;
}

function loadMessages() {
    const messageList = document.getElementById('messageList');
    messageList.innerHTML = '';
    
    const messages = loadFromStorage(STORAGE_KEYS.MESSAGES);
    messages.forEach(renderMessage);
}

function selectTemplate(template) {
    selectedTemplate = template;
    
    document.querySelectorAll('.template-item').forEach(item => {
        item.classList.remove('selected');
    });
    document.getElementById(`template-${template}`).classList.add('selected');
    
    updateCardPreview();
}

function updateCardPreview() {
    const preview = document.getElementById('cardPreview');
    const recipient = document.getElementById('cardRecipient').value || '亲爱的寿星';
    const message = document.getElementById('cardMessage').value || '祝你生日快乐！愿你每一天都充满阳光和欢笑，所有的梦想都能实现！';
    const sender = document.getElementById('cardSender').value || '来自：你的朋友';
    
    const today = new Date();
    const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
    
    const backgrounds = {
        balloons: 'linear-gradient(135deg, #FFD700, #FF69B4, #00CED1)',
        cake: 'linear-gradient(135deg, #FF69B4, #FF1493, #FFA500)',
        stars: 'linear-gradient(135deg, #4B0082, #9370DB, #E6E6FA)',
        flowers: 'linear-gradient(135deg, #FFB6C1, #FF69B4, #FF1493)',
        'line-dog': 'linear-gradient(135deg, #FFF8DC, #FFE4B5, #DEB887)',
        'xue-zhi-qian': 'linear-gradient(135deg, #4B0082, #8A2BE2, #9370DB)',
        'huang-zi-hong-fan': 'linear-gradient(135deg, #FF7F50, #FFA500, #FFD700)',
        'tao-zhe': 'linear-gradient(135deg, #00CED1, #20B2AA, #87CEEB)'
    };
    
    preview.style.background = backgrounds[selectedTemplate];
    
    const icons = {
        balloons: '🎈',
        cake: '🎂',
        stars: '⭐',
        flowers: '🌸',
        'line-dog': '🐶',
        'xue-zhi-qian': '🎤',
        'huang-zi-hong-fan': '🌟',
        'tao-zhe': '🎹'
    };
    
    preview.innerHTML = `
        <div class="preview-content">
            <div class="preview-icon">${icons[selectedTemplate]}</div>
            <div class="preview-recipient" id="previewRecipient">${recipient}</div>
            <div class="preview-message" id="previewMessage">${message}</div>
            <div class="preview-sender" id="previewSender">来自：${sender}</div>
            <div class="preview-date" id="previewDate">${dateStr}</div>
        </div>
    `;
}

function generateCard() {
    updateCardPreview();
    
    const recipient = document.getElementById('cardRecipient').value || '亲爱的寿星';
    const message = document.getElementById('cardMessage').value || '祝你生日快乐！愿你每一天都充满阳光和欢笑，所有的梦想都能实现！';
    const sender = document.getElementById('cardSender').value || '来自：你的朋友';
    
    const cardData = {
        id: Date.now().toString(),
        template: selectedTemplate,
        recipient,
        message,
        sender,
        createdAt: new Date().toISOString()
    };
    
    const cards = loadFromStorage(STORAGE_KEYS.CARDS);
    cards.push(cardData);
    saveToStorage(STORAGE_KEYS.CARDS, cards);
    
    addWish(message, sender, selectedTemplate, message, sender);
    
    const preview = document.getElementById('cardPreview');
    preview.style.transform = 'scale(1.05)';
    
    setTimeout(() => {
        preview.style.transform = 'scale(1)';
        alert('贺卡生成成功！已添加到许愿墙，可以去查看！🎁');
    }, 300);
}

function createConfetti() {
    const confettiContainer = document.getElementById('confetti');
    const colors = ['#FFD700', '#FF69B4', '#FF1493', '#00CED1', '#9370DB'];
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.className = 'confetti';
        
        confetti.style.left = `${Math.random() * 100}%`;
        confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.animationDelay = `${Math.random() * 3}s`;
        confetti.style.animationDuration = `${3 + Math.random() * 2}s`;
        
        confettiContainer.appendChild(confetti);
    }
}

document.getElementById('cardRecipient').addEventListener('input', updateCardPreview);
document.getElementById('cardMessage').addEventListener('input', updateCardPreview);
document.getElementById('cardSender').addEventListener('input', updateCardPreview);

document.addEventListener('DOMContentLoaded', () => {
    initDefaultData();
    startCountdown();
    createConfetti();
    updateCardPreview();
    loadPhotos();
    loadMessages();
});