const PrintingPage = (function() {
    let elements = {};

    function init() {
        cacheElements();
        bindEvents();
        updateFromState();
        renderPrintPreview();
        updateQuality();
        updateAlignmentStatus();
    }

    function cacheElements() {
        elements = {
            inkDensity: document.getElementById('ink-density'),
            inkDensityValue: document.getElementById('ink-density-value'),
            inkAmount: document.getElementById('ink-amount'),
            paperType: document.getElementById('paper-type'),
            inkAbsorption: document.getElementById('ink-absorption'),
            inkAbsorptionValue: document.getElementById('ink-absorption-value'),
            printPressure: document.getElementById('print-pressure'),
            printPressureValue: document.getElementById('print-pressure-value'),
            printCount: document.getElementById('print-count'),
            colorCount: document.getElementById('color-count'),
            alignmentPrecision: document.getElementById('alignment-precision'),
            offsetX: document.getElementById('offset-x'),
            offsetXValue: document.getElementById('offset-x-value'),
            offsetY: document.getElementById('offset-y'),
            offsetYValue: document.getElementById('offset-y-value'),
            rotation: document.getElementById('rotation'),
            rotationValue: document.getElementById('rotation-value'),
            wearSimulation: document.getElementById('wear-simulation'),
            wearSimulationValue: document.getElementById('wear-simulation-value'),
            alignmentStatus: document.getElementById('alignment-status'),
            printPreview: document.getElementById('print-preview'),
            qualityClarity: document.getElementById('quality-clarity'),
            qualityClarityValue: document.getElementById('quality-clarity-value'),
            qualityEvenness: document.getElementById('quality-evenness'),
            qualityEvennessValue: document.getElementById('quality-evenness-value'),
            qualityAlignment: document.getElementById('quality-alignment'),
            qualityAlignmentValue: document.getElementById('quality-alignment-value'),
            qualityDurability: document.getElementById('quality-durability'),
            qualityDurabilityValue: document.getElementById('quality-durability-value')
        };
    }

    function bindEvents() {
        elements.inkDensity.addEventListener('input', () => {
            elements.inkDensityValue.textContent = elements.inkDensity.value + '%';
            updatePrintingState();
            renderPrintPreview();
            updateQuality();
        });

        elements.inkAmount.addEventListener('input', () => {
            updatePrintingState();
            renderPrintPreview();
            updateQuality();
        });

        elements.paperType.addEventListener('change', () => {
            updatePrintingState();
            updatePaperAbsorption();
            renderPrintPreview();
            updateQuality();
        });

        elements.inkAbsorption.addEventListener('input', () => {
            elements.inkAbsorptionValue.textContent = elements.inkAbsorption.value + '%';
            updatePrintingState();
            renderPrintPreview();
            updateQuality();
        });

        elements.printPressure.addEventListener('input', () => {
            elements.printPressureValue.textContent = elements.printPressure.value;
            updatePrintingState();
            renderPrintPreview();
            updateQuality();
        });

        elements.printCount.addEventListener('input', () => {
            updatePrintingState();
            updateQuality();
        });

        elements.colorCount.addEventListener('change', () => {
            updatePrintingState();
            updateQuality();
        });

        elements.alignmentPrecision.addEventListener('change', () => {
            updatePrintingState();
            updateAlignmentStatus();
            updateQuality();
        });

        elements.offsetX.addEventListener('input', () => {
            elements.offsetXValue.textContent = parseFloat(elements.offsetX.value).toFixed(1);
            updatePrintingState();
            updateAlignmentStatus();
            updateQuality();
        });

        elements.offsetY.addEventListener('input', () => {
            elements.offsetYValue.textContent = parseFloat(elements.offsetY.value).toFixed(1);
            updatePrintingState();
            updateAlignmentStatus();
            updateQuality();
        });

        elements.rotation.addEventListener('input', () => {
            elements.rotationValue.textContent = parseFloat(elements.rotation.value).toFixed(1);
            updatePrintingState();
            updateAlignmentStatus();
            updateQuality();
        });

        elements.wearSimulation.addEventListener('input', () => {
            elements.wearSimulationValue.textContent = elements.wearSimulation.value + '%';
            updatePrintingState();
            renderPrintPreview();
            updateQuality();
        });

        document.querySelectorAll('input[name="print-mode"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                const state = AppStore.getState();
                AppStore.setState({
                    printing: {
                        ...state.printing,
                        printMode: e.target.value
                    }
                });
                renderPrintPreview();
            });
        });
    }

    function updatePrintingState() {
        const state = AppStore.getState();
        AppStore.setState({
            printing: {
                ...state.printing,
                inkDensity: parseInt(elements.inkDensity.value),
                inkAmount: parseFloat(elements.inkAmount.value),
                paperType: elements.paperType.value,
                inkAbsorption: parseInt(elements.inkAbsorption.value),
                printPressure: parseInt(elements.printPressure.value),
                printCount: parseInt(elements.printCount.value),
                colorCount: parseInt(elements.colorCount.value),
                alignmentPrecision: parseFloat(elements.alignmentPrecision.value),
                offsetX: parseFloat(elements.offsetX.value),
                offsetY: parseFloat(elements.offsetY.value),
                rotation: parseFloat(elements.rotation.value),
                wearSimulation: parseInt(elements.wearSimulation.value)
            }
        });
    }

    function updatePaperAbsorption() {
        const paperType = elements.paperType.value;
        const absorptionMap = {
            '宣纸': 65,
            '毛边纸': 50,
            '连史纸': 40,
            '皮纸': 55,
            '竹纸': 45
        };
        if (absorptionMap[paperType] !== undefined) {
            elements.inkAbsorption.value = absorptionMap[paperType];
            elements.inkAbsorptionValue.textContent = absorptionMap[paperType] + '%';
        }
    }

    function updateFromState() {
        const state = AppStore.getState();
        const p = state.printing;
        
        elements.inkDensity.value = p.inkDensity;
        elements.inkDensityValue.textContent = p.inkDensity + '%';
        elements.inkAmount.value = p.inkAmount;
        elements.paperType.value = p.paperType;
        elements.inkAbsorption.value = p.inkAbsorption;
        elements.inkAbsorptionValue.textContent = p.inkAbsorption + '%';
        elements.printPressure.value = p.printPressure;
        elements.printPressureValue.textContent = p.printPressure;
        elements.printCount.value = p.printCount;
        elements.colorCount.value = p.colorCount;
        elements.alignmentPrecision.value = p.alignmentPrecision;
        elements.offsetX.value = p.offsetX;
        elements.offsetXValue.textContent = p.offsetX.toFixed(1);
        elements.offsetY.value = p.offsetY;
        elements.offsetYValue.textContent = p.offsetY.toFixed(1);
        elements.rotation.value = p.rotation;
        elements.rotationValue.textContent = p.rotation.toFixed(1);
        elements.wearSimulation.value = p.wearSimulation;
        elements.wearSimulationValue.textContent = p.wearSimulation + '%';
        
        const modeRadio = document.querySelector(`input[name="print-mode"][value="${p.printMode}"]`);
        if (modeRadio) modeRadio.checked = true;
    }

    function renderPrintPreview() {
        const state = AppStore.getState();
        const { pages, layout, printing } = state;
        const currentPage = state.currentPage || 0;
        
        if (!pages || pages.length === 0) return;
        
        const page = pages[currentPage];
        if (!page) return;

        const preview = elements.printPreview;
        preview.innerHTML = '';
        preview.style.fontFamily = layout.fontFamily + ', serif';
        preview.style.fontSize = layout.fontSize + 'px';
        
        preview.style.gridTemplateColumns = `repeat(${layout.cols}, 1fr)`;
        preview.style.gridTemplateRows = `repeat(${layout.lines}, 1fr)`;

        const wear = printing.wearSimulation / 100;
        const absorption = printing.inkAbsorption / 100;
        const density = printing.inkDensity / 100;

        preview.classList.remove('blur-effect', 'worn-effect');
        
        if (printing.printMode === 'blur') {
            preview.classList.add('blur-effect');
            preview.style.filter = `blur(${absorption * 1.5}px) contrast(${1 - absorption * 0.3})`;
        } else if (printing.printMode === 'worn') {
            preview.classList.add('worn-effect');
        }

        for (let i = 0; i < page.chars.length; i++) {
            const charEl = document.createElement('div');
            charEl.className = 'print-char';
            charEl.textContent = page.chars[i] || '';
            
            let opacity = density;
            if (printing.printMode === 'worn') {
                opacity *= (1 - wear * 0.5);
            }
            
            charEl.style.opacity = opacity;
            charEl.style.color = `rgba(44, 24, 16, ${opacity})`;
            charEl.style.lineHeight = (layout.fontSize * 1.4) + 'px';
            charEl.style.height = (layout.fontSize * 1.4) + 'px';
            
            preview.appendChild(charEl);
        }

        if (printing.colorCount > 1) {
            const colorLayers = document.createElement('div');
            colorLayers.style.cssText = `
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                pointer-events: none;
                opacity: 0.3;
                transform: translate(${printing.offsetX * 2}px, ${printing.offsetY * 2}px) rotate(${printing.rotation}deg);
            `;
            preview.style.position = 'relative';
        }
    }

    function updateAlignmentStatus() {
        const state = AppStore.getState();
        const { offsetX, offsetY, rotation, alignmentPrecision, colorCount } = state.printing;
        
        const offsetMagnitude = Math.sqrt(offsetX * offsetX + offsetY * offsetY);
        const rotationMagnitude = Math.abs(rotation);
        
        let status = '良好';
        let statusClass = '';
        
        if (colorCount === 1) {
            status = '单色无对位需求';
            statusClass = '';
        } else if (offsetMagnitude <= alignmentPrecision && rotationMagnitude <= 0.1) {
            status = '对位精准';
            statusClass = '';
        } else if (offsetMagnitude <= alignmentPrecision * 2 && rotationMagnitude <= 0.3) {
            status = '轻微偏差';
            statusClass = 'warning';
        } else {
            status = '对位偏差过大';
            statusClass = 'error';
        }
        
        elements.alignmentStatus.textContent = status;
        elements.alignmentStatus.className = 'status-value ' + statusClass;
    }

    function updateQuality() {
        const state = AppStore.getState();
        const p = state.printing;
        
        const clarity = calculateClarity(p);
        const evenness = calculateEvenness(p);
        const alignment = calculateAlignment(p);
        const durability = calculateDurability(p);

        elements.qualityClarity.style.width = clarity + '%';
        elements.qualityClarityValue.textContent = Math.round(clarity) + '%';
        
        elements.qualityEvenness.style.width = evenness + '%';
        elements.qualityEvennessValue.textContent = Math.round(evenness) + '%';
        
        elements.qualityAlignment.style.width = alignment + '%';
        elements.qualityAlignmentValue.textContent = Math.round(alignment) + '%';
        
        elements.qualityDurability.style.width = durability + '%';
        elements.qualityDurabilityValue.textContent = Math.round(durability) + '%';
    }

    function calculateClarity(p) {
        let score = 100;
        
        score -= Math.abs(p.inkAbsorption - 40) * 0.5;
        
        if (p.inkDensity < 30) score -= (30 - p.inkDensity) * 2;
        if (p.inkDensity > 85) score -= (p.inkDensity - 85) * 1.5;
        
        score -= p.wearSimulation * 0.6;
        
        return Utils.clamp(score, 0, 100);
    }

    function calculateEvenness(p) {
        let score = 100;
        
        score -= Math.abs(p.printPressure - 5) * 5;
        
        if (p.inkAmount < 1) score -= (1 - p.inkAmount) * 20;
        if (p.inkAmount > 3) score -= (p.inkAmount - 3) * 15;
        
        return Utils.clamp(score, 0, 100);
    }

    function calculateAlignment(p) {
        if (p.colorCount === 1) return 100;
        
        const offsetMagnitude = Math.sqrt(p.offsetX * p.offsetX + p.offsetY * p.offsetY);
        const ratio = offsetMagnitude / p.alignmentPrecision;
        
        let score = 100 - ratio * 30;
        score -= Math.abs(p.rotation) * 10;
        
        return Utils.clamp(score, 0, 100);
    }

    function calculateDurability(p) {
        const state = AppStore.getState();
        const woodType = state.carving.woodType;
        
        const woodDurability = {
            '梨木': 80,
            '枣木': 75,
            '黄杨木': 90,
            '梓木': 85
        };
        
        let score = woodDurability[woodType] || 70;
        
        if (p.inkAmount > 2) score -= (p.inkAmount - 2) * 5;
        if (p.printPressure > 7) score -= (p.printPressure - 7) * 4;
        
        const wearFactor = p.printCount / 1000;
        score -= wearFactor * 10;
        
        return Utils.clamp(score, 0, 100);
    }

    function refresh() {
        renderPrintPreview();
        updateQuality();
    }

    return {
        init,
        refresh
    };
})();
