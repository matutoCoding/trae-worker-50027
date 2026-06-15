const TypesettingPage = (function() {
    let elements = {};

    function init() {
        cacheElements();
        bindEvents();
        updateFromState();
        renderPreview();
    }

    function cacheElements() {
        elements = {
            manuscriptText: document.getElementById('manuscript-text'),
            btnImport: document.getElementById('btn-import'),
            fileInput: document.getElementById('file-input'),
            fileName: document.getElementById('file-name'),
            lines: document.getElementById('lines'),
            cols: document.getElementById('cols'),
            fontSize: document.getElementById('font-size'),
            fontFamily: document.getElementById('font-family'),
            borderStyle: document.getElementById('border-style'),
            gridLines: document.getElementById('grid-lines'),
            pageWidth: document.getElementById('page-width'),
            pageHeight: document.getElementById('page-height'),
            marginRatio: document.getElementById('margin-ratio'),
            marginRatioValue: document.getElementById('margin-ratio-value'),
            btnApply: document.getElementById('btn-apply-layout'),
            btnPrevPage: document.getElementById('btn-prev-page'),
            btnNextPage: document.getElementById('btn-next-page'),
            currentPage: document.getElementById('current-page'),
            totalPageIndicator: document.getElementById('total-page-indicator'),
            totalPages: document.getElementById('total-pages'),
            totalChars: document.getElementById('total-chars'),
            showGridOverlay: document.getElementById('show-grid-overlay'),
            showBorder: document.getElementById('show-border'),
            pagePreview: document.getElementById('page-preview'),
            previewContainer: document.getElementById('preview-container')
        };
    }

    function bindEvents() {
        if (elements.btnImport && elements.fileInput) {
            elements.btnImport.addEventListener('click', () => {
                elements.fileInput.click();
            });
        }

        if (elements.fileInput) {
            elements.fileInput.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (file) {
                    try {
                        const content = await Utils.readFile(file);
                        if (elements.manuscriptText) elements.manuscriptText.value = content;
                        if (elements.fileName) elements.fileName.textContent = file.name;
                        
                        const state = AppStore.getState();
                        AppStore.setState({
                            manuscript: {
                                text: content,
                                fileName: file.name
                            }
                        });
                        
                        AppStore.computePages();
                        AppStore.analyzeChars();
                        AppStore.generatePlates();
                        renderPreview();
                    } catch (err) {
                        console.error('Failed to read file:', err);
                    }
                }
            });
        }

        if (elements.manuscriptText) {
            elements.manuscriptText.addEventListener('input', Utils.debounce(() => {
                const state = AppStore.getState();
                AppStore.setState({
                    manuscript: {
                        ...state.manuscript,
                        text: elements.manuscriptText.value
                    }
                });
                AppStore.computePages();
                AppStore.analyzeChars();
                AppStore.generatePlates();
                renderPreview();
            }, 300));
        }

        if (elements.marginRatio && elements.marginRatioValue) {
            elements.marginRatio.addEventListener('input', () => {
                elements.marginRatioValue.textContent = elements.marginRatio.value + ':1';
            });
        }

        if (elements.btnApply) {
            elements.btnApply.addEventListener('click', () => {
                applyLayout();
            });
        }

        if (elements.btnPrevPage) {
            elements.btnPrevPage.addEventListener('click', () => {
                const state = AppStore.getState();
                if (state.currentPage > 0) {
                    AppStore.setState({ currentPage: state.currentPage - 1 });
                    renderPreview();
                }
            });
        }

        if (elements.btnNextPage) {
            elements.btnNextPage.addEventListener('click', () => {
                const state = AppStore.getState();
                if (state.currentPage < state.totalPages - 1) {
                    AppStore.setState({ currentPage: state.currentPage + 1 });
                    renderPreview();
                }
            });
        }

        if (elements.showGridOverlay) {
            elements.showGridOverlay.addEventListener('change', renderPreview);
        }
        if (elements.showBorder) {
            elements.showBorder.addEventListener('change', renderPreview);
        }
    }

    function applyLayout() {
        AppStore.setState({
            layout: {
                lines: parseInt(elements.lines.value),
                cols: parseInt(elements.cols.value),
                fontSize: parseInt(elements.fontSize.value),
                fontFamily: elements.fontFamily.value,
                borderStyle: elements.borderStyle.value,
                gridLines: elements.gridLines.value,
                pageWidth: parseInt(elements.pageWidth.value),
                pageHeight: parseInt(elements.pageHeight.value),
                marginRatio: parseInt(elements.marginRatio.value)
            }
        });
        
        AppStore.computePages();
        AppStore.analyzeChars();
        AppStore.generatePlates();
        renderPreview();
        
        if (window.FontCarvingPage && typeof FontCarvingPage.refresh === 'function') {
            FontCarvingPage.refresh();
        }
        if (window.WorklistPage && typeof WorklistPage.refresh === 'function') {
            WorklistPage.refresh();
        }
    }

    function updateFromState() {
        const state = AppStore.getState();
        elements.manuscriptText.value = state.manuscript.text;
        elements.fileName.textContent = state.manuscript.fileName || '未选择文件';
        elements.lines.value = state.layout.lines;
        elements.cols.value = state.layout.cols;
        elements.fontSize.value = state.layout.fontSize;
        elements.fontFamily.value = state.layout.fontFamily;
        elements.borderStyle.value = state.layout.borderStyle;
        elements.gridLines.value = state.layout.gridLines;
        elements.pageWidth.value = state.layout.pageWidth;
        elements.pageHeight.value = state.layout.pageHeight;
        elements.marginRatio.value = state.layout.marginRatio;
        elements.marginRatioValue.textContent = state.layout.marginRatio + ':1';
    }

    function renderPreview() {
        const state = AppStore.getState();
        const { pages, currentPage, layout, manuscript } = state;
        
        if (!pages || pages.length === 0) {
            AppStore.computePages();
            AppStore.analyzeChars();
            return renderPreview();
        }

        const page = pages[currentPage];
        if (!page) return;

        const totalCharCount = manuscript.text.replace(/\s+/g, '').length;
        elements.totalPages.textContent = pages.length;
        elements.totalChars.textContent = totalCharCount;
        elements.currentPage.textContent = currentPage + 1;
        elements.totalPageIndicator.textContent = pages.length;

        const preview = elements.pagePreview;
        preview.innerHTML = '';
        preview.style.fontSize = layout.fontSize + 'px';
        preview.style.fontFamily = layout.fontFamily + ', serif';

        if (elements.showBorder.checked) {
            preview.classList.remove('no-border');
            if (layout.borderStyle === 'double') {
                preview.classList.add('double-border');
                preview.classList.remove('single-border');
            } else if (layout.borderStyle === 'single') {
                preview.classList.add('single-border');
                preview.classList.remove('double-border');
            } else {
                preview.classList.remove('double-border', 'single-border');
            }
        } else {
            preview.classList.remove('double-border', 'single-border');
        }

        const grid = document.createElement('div');
        grid.className = 'page-content-grid';
        grid.style.gridTemplateColumns = `repeat(${layout.cols}, 1fr)`;
        grid.style.gridTemplateRows = `repeat(${layout.lines}, 1fr)`;

        const cellSize = Math.max(20, layout.fontSize * 1.4);
        grid.style.width = (layout.cols * cellSize) + 'px';
        grid.style.height = (layout.lines * cellSize) + 'px';

        const showGrid = elements.showGridOverlay.checked;
        const gridType = layout.gridLines;

        for (let i = 0; i < page.chars.length; i++) {
            const cell = document.createElement('div');
            cell.className = 'char-cell';
            
            if (showGrid) {
                const row = Math.floor(i / layout.cols);
                const col = i % layout.cols;
                
                if (gridType === 'both' || gridType === 'row') {
                    if (row < layout.lines - 1) cell.classList.add('has-grid-row');
                }
                if (gridType === 'both' || gridType === 'col') {
                    if (col < layout.cols - 1) cell.classList.add('has-grid-col');
                }
            }

            cell.textContent = page.chars[i] || '';
            cell.style.fontSize = layout.fontSize + 'px';
            cell.style.height = cellSize + 'px';
            
            grid.appendChild(cell);
        }

        preview.appendChild(grid);
    }

    function refresh() {
        renderPreview();
    }

    return {
        init,
        refresh,
        renderPreview
    };
})();
