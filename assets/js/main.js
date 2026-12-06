const supportedLanguages = ['en', 'pt', 'es'];
const currentLanguage = document.documentElement.lang.split('-')[0] || 'en';

if (window.enableLanguageRedirect) {
    const preferredLanguage = navigator.language.toLowerCase().split('-')[0];
    const language = supportedLanguages.includes(preferredLanguage) ? preferredLanguage : 'en';
    window.location.replace(`./${language}/index.html`);
}

const translations = {
    pt: {
        'nav.primary': 'Navegação principal',
        'nav.ai': 'Implementação de IA',
        'nav.integration': 'Integração e Automação',
        'nav.work': 'Casos',
        'nav.partners': 'Para Consultorias',
        'nav.contact': 'Fale sobre seu projeto',
        'nav.language': 'Idioma',
        'nav.open': 'Abrir menu',
        'nav.close': 'Fechar menu',
        'nav.menu': 'Menu do site',
        'footer.services': 'Serviços',
        'footer.company': 'Empresa',
        'footer.delivery': 'Como trabalhamos',
        'footer.about': 'Sobre',
        'footer.privacy': 'Política de Privacidade',
        'footer.registered': 'Registrada em Wyoming, EUA'
    },
    es: {
        'nav.primary': 'Navegación principal',
        'nav.ai': 'Implementación de IA',
        'nav.integration': 'Integración y Automatización',
        'nav.work': 'Casos',
        'nav.partners': 'Para Consultoras',
        'nav.contact': 'Hablemos de tu proyecto',
        'nav.language': 'Idioma',
        'nav.open': 'Abrir menú',
        'nav.close': 'Cerrar menú',
        'nav.menu': 'Menú del sitio',
        'footer.services': 'Servicios',
        'footer.company': 'Empresa',
        'footer.delivery': 'Cómo trabajamos',
        'footer.about': 'Quiénes somos',
        'footer.privacy': 'Política de Privacidad',
        'footer.registered': 'Registrada en Wyoming, EE. UU.'
    }
};

function pageName(path) {
    return (path.split('/').at(-1) || 'index').replace(/\.html$/, '');
}

function translateComponent(component) {
    const copy = translations[currentLanguage] || {};
    component.querySelectorAll('[data-i18n]').forEach(element => {
        const value = copy[element.dataset.i18n];
        if (value) element.textContent = value;
    });
    component.querySelectorAll('[data-i18n-label]').forEach(element => {
        const value = copy[element.dataset.i18nLabel];
        if (value) element.setAttribute('aria-label', value);
    });
}

function setupNavigation(component) {
    const page = pageName(window.location.pathname);
    const integrationPages = ['odoo', 'healthcare-integration'];
    component.querySelectorAll('nav a[href$=".html"]').forEach(link => {
        const destination = pageName(link.getAttribute('href'));
        if (destination === page) link.setAttribute('aria-current', 'page');
        if (destination === page || (destination === 'integrations' && integrationPages.includes(page))) {
            link.classList.add('active');
        }
    });
    component.querySelectorAll('[data-language]').forEach(link => {
        const language = link.dataset.language;
        const targetPage = page === 'index' ? '' : page + '.html';
        link.href = `/${language}/${targetPage}${location.search}${location.hash}`;
        if (language === currentLanguage) link.setAttribute('aria-current', 'true');
    });

    const dialog = component.querySelector('#mobile-menu');
    const button = component.querySelector('[aria-controls="mobile-menu"]');
    button.addEventListener('click', () => {
        dialog.showModal();
        button.setAttribute('aria-expanded', 'true');
    });
    dialog.addEventListener('close', () => button.setAttribute('aria-expanded', 'false'));
    dialog.addEventListener('click', event => {
        if (event.target === dialog && event.clientX < dialog.getBoundingClientRect().left) dialog.close();
    });
    const desktop = window.matchMedia('(min-width: 1100px)');
    desktop.addEventListener('change', event => {
        if (event.matches && dialog.open) dialog.close();
    });
}

async function loadComponent(id, path) {
    const component = document.getElementById(id);
    if (!component) return;
    try {
        const root = window.resRoot || '';
        const response = await fetch(root + path);
        if (!response.ok) throw new Error(path + ': ' + response.status);
        component.innerHTML = await response.text();
        component.querySelectorAll('[data-relative-src]').forEach(image => {
            image.src = root + image.getAttribute('src');
        });
        translateComponent(component);
        if (id === 'header-placeholder') setupNavigation(component);
    } catch (error) {
        console.error('Unable to load shared page content', error);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (window.enableLanguageRedirect) return;
    loadComponent('header-placeholder', 'components/header.html');
    loadComponent('footer-placeholder', 'components/footer.html');
});
