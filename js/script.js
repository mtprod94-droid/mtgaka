document.addEventListener("DOMContentLoaded", () => {
    /* =====================================================
       1. MOBILE MENU
       ===================================================== */
    const menuButton = document.querySelector(".menu-open");
    const navigation = document.querySelector(".main-navigation");
    if (menuButton && navigation) {
        const closeMenu = () => {
            document.body.classList.remove("menu-is-open");
            menuButton.setAttribute("aria-expanded", "false");
        };
        const toggleMenu = () => {
            const isOpen =
                document.body.classList.toggle("menu-is-open");
            menuButton.setAttribute(
                "aria-expanded",
                isOpen ? "true" : "false"
            );
        };
        menuButton.addEventListener("click", toggleMenu);
        navigation.querySelectorAll("a").forEach(link => {
            link.addEventListener("click", closeMenu);
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape") {
                closeMenu();
            }
        });
        // Menü beim Wechsel zur Desktop-Ansicht schließen
        const desktopQuery = window.matchMedia("(min-width: 901px)");
        desktopQuery.addEventListener("change", event => {
            if (event.matches) {
                closeMenu();
            }
        });
    }
    /* =====================================================
       2. HEADER SCROLL
       ===================================================== */
    const header = document.querySelector(".site-header");
    if (header) {
        const updateHeader = () => {
            header.classList.toggle(
                "header-scrolled",
                window.scrollY > 30
            );
        };
        updateHeader();
        window.addEventListener(
            "scroll",
            updateHeader,
            { passive: true }
        );
    }
    /* =====================================================
       3. FOOTER YEAR
       ===================================================== */
    const yearElement = document.getElementById("current-year");
    if (yearElement) {
        yearElement.textContent = new Date().getFullYear();
    }
    /* =====================================================
       4. MT.GAKA CHALLENGE DAY COUNTDOWN
       ===================================================== */
    const countdown = document.getElementById("gaka-countdown");
    if (countdown) {
        const daysElement = document.getElementById("countdown-days");
        const hoursElement = document.getElementById("countdown-hours");
        const minutesElement = document.getElementById("countdown-minutes");
        const secondsElement = document.getElementById("countdown-seconds");
        const elementsAvailable =
            daysElement &&
            hoursElement &&
            minutesElement &&
            secondsElement;
        if (elementsAvailable) {
            // 24 décembre 2026 à 18h00 au Togo (UTC+0)
            const eventDate = Date.UTC(2026, 11, 24, 18, 0, 0);
            let countdownInterval = null;
            const updateCountdown = () => {
                const difference = eventDate - Date.now();
                if (difference <= 0) {
                    countdown.innerHTML =
                        '<p class="countdown-heading">LE GRAND JOUR EST ARRIVÉ !</p>' +
                        '<p class="countdown-footer">MT.GAKA CHALLENGE DAY · 24.12.2026</p>';
                    if (countdownInterval !== null) {
                        clearInterval(countdownInterval);
                        countdownInterval = null;
                    }
                    return;
                }
                const days = Math.floor(
                    difference / (1000 * 60 * 60 * 24)
                );
                const hours = Math.floor(
                    (difference % (1000 * 60 * 60 * 24)) /
                    (1000 * 60 * 60)
                );
                const minutes = Math.floor(
                    (difference % (1000 * 60 * 60)) /
                    (1000 * 60)
                );
                const seconds = Math.floor(
                    (difference % (1000 * 60)) / 1000
                );
                daysElement.textContent =
                    String(days).padStart(3, "0");
                hoursElement.textContent =
                    String(hours).padStart(2, "0");
                minutesElement.textContent =
                    String(minutes).padStart(2, "0");
                secondsElement.textContent =
                    String(seconds).padStart(2, "0");
            };
            updateCountdown();
            if (Date.now() < eventDate) {
                countdownInterval = setInterval(
                    updateCountdown,
                    1000
                );
            }
        }
    }
    /* =====================================================
       5. MT.GAKA PWA INSTALLATION
       ===================================================== */
    const installButton =
        document.getElementById("installAppButton");
    const installHelp =
        document.getElementById("installAppHelp");
    if (installButton && installHelp) {
        let deferredInstallPrompt = null;
        const isIOS =
            /iphone|ipad|ipod/i.test(navigator.userAgent);
        const isStandalone =
            window.matchMedia("(display-mode: standalone)").matches ||
            navigator.standalone === true;
        const hideInstallButton = () => {
            installButton.hidden = true;
            installHelp.hidden = true;
        };
        const showHelp = message => {
            installHelp.innerHTML = message;
            installHelp.hidden = false;
        };
        // Bereits installiert
        if (isStandalone) {
            hideInstallButton();
        } else {
            // Android / Chrome Installationsereignis
            window.addEventListener(
                "beforeinstallprompt",
                event => {
                    event.preventDefault();
                    deferredInstallPrompt = event;
                    installButton.hidden = false;
                    installButton.innerHTML =
                        '<span class="install-icon">↓</span>' +
                        '<span>INSTALL MT.GAKA APP</span>';
                }
            );
            // Installationsbutton
            installButton.addEventListener(
                "click",
                async () => {
                    // iPhone / iPad
                    if (isIOS) {
                        showHelp(
                            "<strong>INSTALLER MT.GAKA SUR TON IPHONE</strong><br><br>" +
                            "1. Ouvre MT.GAKA dans Safari.<br>" +
                            "2. Appuie sur le bouton Partager.<br>" +
                            "3. Choisis « Sur l’écran d’accueil ».<br>" +
                            "4. Appuie sur Ajouter.<br><br>" +
                            "MT.GAKA apparaîtra sur ton écran d’accueil."
                        );
                        return;
                    }
                    // Android mit nativem Installationsdialog
                    if (deferredInstallPrompt) {
                        deferredInstallPrompt.prompt();
                        const result =
                            await deferredInstallPrompt.userChoice;
                        if (result.outcome === "accepted") {
                            hideInstallButton();
                        }
                        deferredInstallPrompt = null;
                        return;
                    }
                    // Manueller Fallback
                    showHelp(
                        "<strong>INSTALLER MT.GAKA</strong><br><br>" +
                        "Ouvre le menu de ton navigateur et recherche " +
                        "« Installer l'application » ou " +
                        "« Ajouter à l'écran d'accueil »."
                    );
                }
            );
            // Installation abgeschlossen
            window.addEventListener("appinstalled", () => {
                hideInstallButton();
                deferredInstallPrompt = null;
            });
        }
    }
});