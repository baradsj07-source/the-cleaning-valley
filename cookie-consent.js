
/* THE CLEANING VALLEY - COOKIE CONSENT SYSTEM */

(function () {
  "use strict";

  const GA_ID = "G-HZB6Z4SP9E";
  const CLARITY_ID = "zkncy5d11i";
  const STORAGE_KEY = "tcv_cookie_consent_v1";

  let consent = null;
  let analyticsLoaded = false;
  let customising = false;

  function readConsent() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : null;
    } catch (error) {
      return null;
    }
  }

  function saveConsent(analytics) {
    consent = {
      necessary: true,
      analytics: analytics,
      updatedAt: new Date().toISOString()
    };

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(consent));
    } catch (error) {
      console.warn("Cookie preference could not be saved.");
    }

    if (analytics) {
      loadAnalytics();
    } else {
      revokeAnalytics();
    }

    closeBanner();
  }

  
function loadAnalytics() {
  if (analyticsLoaded) return;

  analyticsLoaded = true;

  /* Google Analytics 4 */
  window.dataLayer = window.dataLayer || [];

  window.gtag = function () {
    window.dataLayer.push(arguments);
  };

  window.gtag("consent", "default", {
    analytics_storage: "denied",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  window.gtag("consent", "update", {
    analytics_storage: "granted",
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied"
  });

  window.gtag("js", new Date());

  window.gtag("config", GA_ID, {
    anonymize_ip: true
  });

  const gaScript = document.createElement("script");
  gaScript.async = true;
  gaScript.src =
    "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;

  document.head.appendChild(gaScript);

  /* Microsoft Clarity */
  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () {
      (c[a].q = c[a].q || []).push(arguments);
    };

    t = l.createElement(r);
    t.async = true;
    t.src = "https://www.clarity.ms/tag/" + i;

    y = l.getElementsByTagName(r)[0];
    y.parentNode.insertBefore(t, y);

  })(window, document, "clarity", "script", CLARITY_ID);

  /* Clarity Consent API V2 */
  window.clarity("consentv2", {
    ad_Storage: "denied",
    analytics_Storage: "granted"
  });
}


 
function revokeAnalytics() {

  if (typeof window.gtag === "function") {
    window.gtag("consent", "update", {
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied"
    });
  }

  if (typeof window.clarity === "function") {
    window.clarity("consentv2", {
      ad_Storage: "denied",
      analytics_Storage: "denied"
    });
  }

  clearAnalyticsCookies();
}


  function clearAnalyticsCookies() {
    const names = document.cookie
      .split(";")
      .map(function (cookie) {
        return cookie.split("=")[0].trim();
      })
      .filter(function (name) {
        return /^(_ga|_gid|_gat|_clck|_clsk|_gcl_)/.test(name);
      });

    const domains = [
      "",
      "; domain=" + location.hostname,
      "; domain=.thecleaningvalley.co.uk"
    ];

    names.forEach(function (name) {
      domains.forEach(function (domain) {
        document.cookie =
          name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + domain;
      });
    });
  }

  function closeBanner() {
    const banner = document.getElementById("tcv-cookie-banner");
    if (banner) banner.classList.remove("tcv-visible");

    const settings = document.getElementById("tcv-cookie-settings");
    if (settings) settings.classList.add("tcv-visible");
  }

  function openBanner(showPreferences) {
    const banner = document.getElementById("tcv-cookie-banner");
    const content = document.getElementById("tcv-cookie-content");

    if (!banner || !content) return;

    customising = Boolean(showPreferences);

    if (customising) {
      content.innerHTML = `
        <h2 class="tcv-cookie-heading">Cookie preferences</h2>

        <p class="tcv-cookie-description">
          Choose whether to allow optional analytics cookies.
          You can change your choice at any time.
        </p>

        <div class="tcv-cookie-preferences">
          <label>
            <span>Essential storage</span>
            <span class="tcv-cookie-essential">Always active</span>
          </label>
          <p>
            Required to remember your cookie preferences and support
            essential website functions.
          </p>
        </div>

        <div class="tcv-cookie-preferences">
          <label for="tcv-analytics-toggle">
            <span>Analytics cookies</span>
            <input
              type="checkbox"
              id="tcv-analytics-toggle"
              ${consent && consent.analytics ? "checked" : ""}
            >
          </label>
          <p>
            Helps us understand website visits and improve our services
            using Google Analytics and Microsoft Clarity.
          </p>
        </div>

        <div class="tcv-cookie-actions">
          <button type="button" class="tcv-cookie-btn tcv-cookie-accept"
            id="tcv-save-preferences">
            Save my preferences
          </button>
          <button type="button" class="tcv-cookie-btn tcv-cookie-customise"
            id="tcv-back-to-cookie">
            Back
          </button>
        </div>
      `;

      document.getElementById("tcv-save-preferences")
        .addEventListener("click", function () {
          const toggle = document.getElementById("tcv-analytics-toggle");
          saveConsent(Boolean(toggle && toggle.checked));
        });

      document.getElementById("tcv-back-to-cookie")
        .addEventListener("click", function () {
          openBanner(false);
        });

    } else {
      content.innerHTML = `
        <h2 class="tcv-cookie-heading">Your privacy matters</h2>

        <p class="tcv-cookie-description">
          We use essential storage to make our website work.
          With your permission, we also use analytics tools to understand
          website usage and improve your experience.
          You can accept, reject or customise optional analytics.
        </p>

        <div class="tcv-cookie-actions">
          <button type="button" class="tcv-cookie-btn tcv-cookie-accept"
            id="tcv-accept-all">
            Accept All
          </button>

          <button type="button" class="tcv-cookie-btn tcv-cookie-reject"
            id="tcv-reject-all">
            Reject All
          </button>

          <button type="button" class="tcv-cookie-btn tcv-cookie-customise"
            id="tcv-customise">
            Customise
          </button>
        </div>
      `;

      document.getElementById("tcv-accept-all")
        .addEventListener("click", function () {
          saveConsent(true);
        });

      document.getElementById("tcv-reject-all")
        .addEventListener("click", function () {
          saveConsent(false);
        });

      document.getElementById("tcv-customise")
        .addEventListener("click", function () {
          openBanner(true);
        });
    }

    banner.classList.add("tcv-visible");
  }

  function createCookieInterface() {
    if (document.getElementById("tcv-cookie-banner")) return;

    const banner = document.createElement("div");
    banner.id = "tcv-cookie-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-modal", "false");
    banner.setAttribute("aria-label", "Cookie preferences");

    banner.innerHTML = '<div id="tcv-cookie-content"></div>';

    document.body.appendChild(banner);

    const settings = document.createElement("button");
    settings.type = "button";
    settings.id = "tcv-cookie-settings";
    settings.textContent = "🍪";
settings.setAttribute("aria-label", "Cookie Settings");
settings.setAttribute("title", "Cookie Settings");

    settings.addEventListener("click", function () {
      openBanner(true);
    });

    document.body.appendChild(settings);
  }

  function init() {
    createCookieInterface();

    consent = readConsent();

    if (consent && consent.analytics === true) {
      loadAnalytics();
      closeBanner();
    } else if (consent && consent.analytics === false) {
      revokeAnalytics();
      closeBanner();
    } else {
      openBanner(false);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

})();
