(() => {
  const storageKey = "zerberuz-language";
  const supported = ["es", "en"];
  const scriptUrl = document.currentScript?.src;
  const translationsUrl = scriptUrl
    ? new URL("translations/", scriptUrl)
    : new URL("translations/", window.location.href);

  function getSavedLanguage() {
    const saved = localStorage.getItem(storageKey);
    if (supported.includes(saved)) return saved;
    return navigator.language?.toLowerCase().startsWith("es") ? "es" : "en";
  }

  async function loadTranslations(language) {
    try {
      const response = await fetch(new URL(`${language}.json`, translationsUrl));
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
    } catch (error) {
      console.warn("Could not load translations:", error);
      return null;
    }
  }

  function applyTranslations(translations) {
    document.documentElement.lang = document.body.dataset.language;
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const key = element.dataset.i18n;
      if (translations[key] !== undefined) element.textContent = translations[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      const key = element.dataset.i18nPlaceholder;
      if (translations[key] !== undefined) element.placeholder = translations[key];
    });
  }

  async function setLanguage(language) {
    if (!supported.includes(language)) language = "es";
    const translations = await loadTranslations(language);
    if (!translations) return;
    localStorage.setItem(storageKey, language);
    document.body.dataset.language = language;
    applyTranslations(translations);
    document.querySelectorAll("[data-language]").forEach((button) => {
      button.classList.toggle("active", button.dataset.language === language);
      button.setAttribute("aria-pressed", String(button.dataset.language === language));
    });
  }

  window.addEventListener("DOMContentLoaded", () => {
    const initialLanguage = getSavedLanguage();
    setLanguage(initialLanguage);

    document.querySelectorAll("[data-language]").forEach((button) => {
      button.addEventListener("click", () => setLanguage(button.dataset.language));
    });
  });
})();
