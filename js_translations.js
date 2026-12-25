/*
載入外部 JSON 翻譯檔
根據使用者選擇切換語言
將對應語言的文字套用到有 data-i18n 屬性的元素上
*/
// 載入外部 JSON 翻譯檔，根據使用者選擇切換語言並套用到 data-i18n 屬性元素
const JSON_URL = 'https://raw.githubusercontent.com/mygodcatisfat/mygodcatisfat.github.io/refs/heads/main/translations.json';
const browserLang = navigator.language || navigator.userLanguage;
const defaultLang = ['zh-Hant', 'en'].includes(browserLang) ? browserLang : 'zh-Hant';
let translations = {};
let currentLanguage = 'zh-Hant';

async function loadTranslations(retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(JSON_URL);
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            translations = await response.json();
            console.log('Translations loaded:', translations);
            return;
        } catch (error) {
            if (i === retries - 1) console.error('載入翻譯檔失敗:', error);
        }
    }
}

// 直接更新原元素的文字，不替換節點，元素上綁定的事件監聽才會保留
function applyTranslations(lang) {
    const langData = translations[lang];
    if (!langData) return;

    document.querySelectorAll('[data-i18n]').forEach(element => {
        const text = langData[element.getAttribute('data-i18n')];
        if (!text) return;
        // 輸入框沒有文字內容，翻譯的是提示文字
        if (element.matches('input, textarea')) {
            element.placeholder = text;
        } else {
            element.textContent = text;
        }
    });

    // 語言切換按鈕單獨處理（因為它可能沒有 data-i18n）
    const btn = document.getElementById('languageButtonText');
    if (btn) btn.innerText = lang === 'zh-Hant' ? '語言設定' : 'LANGUAGE';
}

function selectLanguage(lang) {
    if (!translations[lang]) return;
    currentLanguage = lang;
    localStorage.setItem('selectedLanguage', lang);
    applyTranslations(lang);
    window.dispatchEvent(new Event('languageChanged')); // 新增這行
}

document.addEventListener('DOMContentLoaded', async () => {
    await loadTranslations();
    const storedLang = localStorage.getItem('selectedLanguage') || 'zh-Hant';
    selectLanguage(storedLang);
});
