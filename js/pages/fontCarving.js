const FontCarvingPage = (function() {
    let elements = {};

    function init() {
        cacheElements();
        bindEvents();
        updateFromState();
        renderCarvingPreview();
    }

    function cacheElements() {
        elements = {
            woodType: document.getElementById('wood-type'),
            carvingDepth: document.getElementById('carving-depth'),
            strokeWeight: document.getElementById('stroke-weight'),
            strokeWeightValue: document.getElementById('stroke-weight-value'),
            showBladePath: document.getElementById('show-blade-path'),
            showRiskAreas: document.getElementById('show-risk-areas'),
            showCarveRange: document.getElementById('show-carve-range'),
            btnAnalyze: document.getElementById('btn-analyze'),
            statTotalChars: document.getElementById('stat-total-chars'),
            statRiskChars: document.getElementById('stat-risk-chars'),
            statTotalStrokes: document.getElementById('stat-total-strokes'),
            statAvgStrokes: document.getElementById('stat-avg-strokes'),
            riskCharList: document.getElementById('risk-char-list'),
            carvingPreview: document.getElementById('carving-preview'),
            charLarge: document.getElementById('char-large'),
            infoChar: document.getElementById('info-char'),
            infoStrokes: document.getElementById('info-strokes'),
            infoRange: document.getElementById('info-range'),
            infoBlades: document.getElementById('info-blades'),
            infoRisk: document.getElementById('info-risk'),
            infoTime: document.getElementById('info-time'),
            selectedCharInfo: document.getElementById('selected-char-info'),
            bladeCanvas: document.getElementById('blade-canvas')
        };
    }

    function bindEvents() {
        elements.strokeWeight.addEventListener('input', () => {
            elements.strokeWeightValue.textContent = elements.strokeWeight.value + '%';
        });

        elements.btnAnalyze.addEventListener('click', () => {
            const state = AppStore.getState();
            AppStore.setState({
                carving: {
                    ...state.carving,
                    woodType: elements.woodType.value,
                    carvingDepth: parseFloat(elements.carvingDepth.value),
                    strokeWeight: parseInt(elements.strokeWeight.value)
                }
            });
            AppStore.analyzeChars();
            renderCarvingPreview();
            updateStats();
        });

        document.querySelectorAll('input[name="display-mode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const state = AppStore.getState();
                AppStore.setState({
                    carving: {
                        ...state.carving,
                        displayMode: e.target.value
                    }
                });
                renderCarvingPreview();
            });
        });

        elements.showBladePath.addEventListener('change', () => {
            const state = AppStore.getState();
            AppStore.setState({
                carving: {
                    ...state.carving,
                    showBladePath: elements.showBladePath.checked
                }
            });
            renderCarvingPreview();
        });

        elements.showRiskAreas.addEventListener('change', () => {
            const state = AppStore.getState();
            AppStore.setState({
                carving: {
                    ...state.carving,
                    showRiskAreas: elements.showRiskAreas.checked
                }
            });
            renderCarvingPreview();
            renderRiskList();
        });

        elements.showCarveRange.addEventListener('change', () => {
            const state = AppStore.getState();
            AppStore.setState({
                carving: {
                    ...state.carving,
                    showCarveRange: elements.showCarveRange.checked
                }
            });
            renderCarvingPreview();
        });
    }

    function updateFromState() {
        const state = AppStore.getState();
        elements.woodType.value = state.carving.woodType;
        elements.carvingDepth.value = state.carving.carvingDepth;
        elements.strokeWeight.value = state.carving.strokeWeight;
        elements.strokeWeightValue.textContent = state.carving.strokeWeight + '%';
        elements.showBladePath.checked = state.carving.showBladePath;
        elements.showRiskAreas.checked = state.carving.showRiskAreas;
        elements.showCarveRange.checked = state.carving.showCarveRange;
        
        const modeRadio = document.querySelector(`input[name="display-mode"][value="${state.carving.displayMode}"]`);
        if (modeRadio) modeRadio.checked = true;
    }

    function renderCarvingPreview() {
        const state = AppStore.getState();
        const { pages, layout, carving, charAnalysis } = state;
        const currentPage = state.currentPage || 0;
        
        if (!pages || pages.length === 0) return;
        
        const page = pages[currentPage];
        if (!page) return;

        const preview = elements.carvingPreview;
        preview.innerHTML = '';
        
        preview.style.gridTemplateColumns = `repeat(${layout.cols}, 48px)`;
        preview.style.gridTemplateRows = `repeat(${layout.lines}, 48px)`;

        const displayMode = carving.displayMode;

        for (let i = 0; i < page.chars.length; i++) {
            const char = page.chars[i];
            if (!char) {
                const cell = document.createElement('div');
                cell.className = 'carving-cell empty';
                preview.appendChild(cell);
                continue;
            }

            const analysis = charAnalysis.find(a => a.char === char);
            const cell = document.createElement('div');
            cell.className = 'carving-cell';
            
            if (displayMode === 'reverse') {
                cell.classList.add('reverse');
            } else if (displayMode === 'carved') {
                cell.classList.add('carved');
            }

            if (analysis && carving.showRiskAreas) {
                cell.classList.add('risk-' + analysis.riskLevel);
            }

            cell.textContent = char;
            cell.title = analysis 
                ? `${char} - ${analysis.strokeCount}画 - ${Utils.getRiskText(analysis.riskLevel)}` 
                : char;
            
            cell.addEventListener('click', () => {
                document.querySelectorAll('.carving-cell.selected').forEach(el => {
                    el.classList.remove('selected');
                });
                cell.classList.add('selected');
                showCharDetail(char, analysis);
            });

            preview.appendChild(cell);
        }

        updateStats();
        renderRiskList();
    }

    function showCharDetail(char, analysis) {
        elements.charLarge.textContent = char;
        elements.selectedCharInfo.textContent = `已选择：${char}`;
        
        if (analysis) {
            elements.infoChar.textContent = char;
            elements.infoStrokes.textContent = analysis.strokeCount + ' 画';
            elements.infoRange.textContent = `${analysis.carveRange.width}×${analysis.carveRange.height} px`;
            elements.infoBlades.textContent = analysis.bladeCount + ' 刀';
            elements.infoRisk.textContent = Utils.getRiskText(analysis.riskLevel);
            elements.infoRisk.style.color = Utils.getRiskColor(analysis.riskLevel);
            elements.infoTime.textContent = analysis.estTime + ' 分钟';
            
            drawBladePaths(analysis);
        } else {
            elements.infoChar.textContent = char;
            elements.infoStrokes.textContent = '-';
            elements.infoRange.textContent = '-';
            elements.infoBlades.textContent = '-';
            elements.infoRisk.textContent = '-';
            elements.infoTime.textContent = '-';
        }
    }

    function drawBladePaths(analysis) {
        const canvas = elements.bladeCanvas;
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);

        ctx.fillStyle = '#f5e6d3';
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = '#2c1810';
        ctx.font = '80px serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(analysis.char, width / 2, height / 2);

        const state = AppStore.getState();
        if (state.carving.showBladePath && analysis.bladePaths) {
            ctx.strokeStyle = '#c41e3a';
            ctx.lineWidth = 1.5;
            
            analysis.bladePaths.forEach((path, index) => {
                const sx = path.startX * 2;
                const sy = path.startY * 2;
                const ex = path.endX * 2;
                const ey = path.endY * 2;

                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.stroke();

                ctx.fillStyle = '#c41e3a';
                ctx.beginPath();
                ctx.arc(sx, sy, 3, 0, Math.PI * 2);
                ctx.fill();
            });

            if (state.carving.showCarveRange) {
                ctx.strokeStyle = '#b8860b';
                ctx.lineWidth = 2;
                ctx.setLineDash([5, 3]);
                ctx.strokeRect(15, 15, width - 30, height - 30);
                ctx.setLineDash([]);
            }
        }
    }

    function updateStats() {
        const state = AppStore.getState();
        const { charAnalysis, pages } = state;

        if (!pages || pages.length === 0) {
            elements.statTotalChars.textContent = '0';
            elements.statRiskChars.textContent = '0';
            elements.statTotalStrokes.textContent = '0';
            elements.statAvgStrokes.textContent = '0';
            return;
        }

        const totalChars = pages.reduce((sum, p) => sum + p.charCount, 0);
        const riskChars = charAnalysis.filter(a => a.riskLevel !== 'low').length;
        const totalStrokes = charAnalysis.reduce((sum, a) => sum + a.strokeCount, 0);
        const avgStrokes = charAnalysis.length > 0 
            ? (totalStrokes / charAnalysis.length).toFixed(1) 
            : 0;

        elements.statTotalChars.textContent = totalChars;
        elements.statRiskChars.textContent = riskChars;
        elements.statTotalStrokes.textContent = totalStrokes * 2;
        elements.statAvgStrokes.textContent = avgStrokes;
    }

    function renderRiskList() {
        const state = AppStore.getState();
        const { charAnalysis, carving } = state;

        const list = elements.riskCharList;
        list.innerHTML = '';

        if (!carving.showRiskAreas) {
            list.innerHTML = '<span style="color:#999;font-size:12px;">未开启风险显示</span>';
            return;
        }

        const riskChars = charAnalysis.filter(a => a.riskLevel !== 'low').slice(0, 30);
        
        if (riskChars.length === 0) {
            list.innerHTML = '<span style="color:#999;font-size:12px;">暂无风险字</span>';
            return;
        }

        riskChars.forEach(item => {
            const el = document.createElement('div');
            el.className = 'risk-char-item ' + item.riskLevel;
            el.textContent = item.char;
            el.title = `${item.char} - ${item.strokeCount}画 - ${item.riskType}`;
            el.addEventListener('click', () => {
                showCharDetail(item.char, item);
            });
            list.appendChild(el);
        });
    }

    function refresh() {
        AppStore.analyzeChars();
        renderCarvingPreview();
    }

    return {
        init,
        refresh,
        renderCarvingPreview
    };
})();
