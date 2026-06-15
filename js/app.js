const App = (function() {
    const pages = {
        'typesetting': 'page-typesetting',
        'font-carving': 'page-font-carving',
        'printing': 'page-printing',
        'worklist': 'page-worklist',
        'templates': 'page-templates'
    };

    let currentPage = 'typesetting';

    function init() {
        AppStore.computePages();
        AppStore.analyzeChars();
        AppStore.initTemplates();
        
        TypesettingPage.init();
        FontCarvingPage.init();
        PrintingPage.init();
        WorklistPage.init();
        TemplatesPage.init();
        
        bindNavigation();
        
        showPage('typesetting');
    }

    function bindNavigation() {
        const navItems = document.querySelectorAll('.nav-item');
        
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                const page = item.dataset.page;
                if (page && pages[page]) {
                    showPage(page);
                }
            });
        });
    }

    function showPage(pageName) {
        if (!pages[pageName]) return;
        
        currentPage = pageName;
        
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.page === pageName);
        });
        
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });
        
        const pageEl = document.getElementById(pages[pageName]);
        if (pageEl) {
            pageEl.classList.add('active');
        }
        
        if (pageName === 'font-carving') {
            FontCarvingPage.refresh();
        } else if (pageName === 'printing') {
            PrintingPage.refresh();
        } else if (pageName === 'worklist') {
            WorklistPage.refresh();
        } else if (pageName === 'templates') {
            TemplatesPage.refresh();
        }
    }

    return {
        init,
        showPage
    };
})();

document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
