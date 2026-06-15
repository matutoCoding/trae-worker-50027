const AppStore = (function() {
    const STORAGE_KEY = 'guji-carving-system-state';
    
    const defaultState = {
        manuscript: {
            text: `学而时习之，不亦说乎？有朋自远方来，不亦乐乎？人不知而不愠，不亦君子乎？
君子务本，本立而道生。孝弟也者，其为仁之本与？
巧言令色，鲜矣仁！
吾日三省吾身：为人谋而不忠乎？与朋友交而不信乎？传不习乎？
道千乘之国，敬事而信，节用而爱人，使民以时。
弟子入则孝，出则悌，谨而信，泛爱众，而亲仁。
君子食无求饱，居无求安，敏于事而慎于言。
不患人之不己知，患不知人也。
温故而知新，可以为师矣。
学而不思则罔，思而不学则殆。
知之为知之，不知为不知，是知也。
人而无信，不知其可也。
见义不为，无勇也。
里仁为美。择不处仁，焉得知？
仁者安仁，知者利仁。
朝闻道，夕死可矣。
士志于道，而耻恶衣恶食者，未足与议也。
君子怀德，小人怀土；君子怀刑，小人怀惠。
不患无位，患所以立。
君子喻于义，小人喻于利。
见贤思齐焉，见不贤而内自省也。`,
            fileName: ''
        },
        layout: {
            lines: 10,
            cols: 20,
            fontSize: 24,
            fontFamily: '楷体',
            borderStyle: 'double',
            gridLines: 'both',
            pageWidth: 150,
            pageHeight: 200,
            marginRatio: 2
        },
        carving: {
            woodType: '梨木',
            carvingDepth: 2,
            strokeWeight: 100,
            displayMode: 'normal',
            showBladePath: true,
            showRiskAreas: true,
            showCarveRange: true,
            selectedChar: null
        },
        printing: {
            inkDensity: 70,
            inkAmount: 1.5,
            paperType: '宣纸',
            inkAbsorption: 50,
            printPressure: 5,
            printCount: 500,
            colorCount: 1,
            alignmentPrecision: 0.2,
            offsetX: 0,
            offsetY: 0,
            rotation: 0,
            wearSimulation: 0,
            printMode: 'clear'
        },
        worklist: {
            currentStep: 3,
            plates: [],
            selectedPlateId: null
        },
        templates: [],
        selectedTemplateId: null,
        currentPage: 0,
        totalPages: 0,
        charAnalysis: []
    };

    let state = loadState();

    function loadState() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                const parsed = JSON.parse(saved);
                return { ...defaultState, ...parsed };
            }
        } catch (e) {
            console.error('Failed to load state:', e);
        }
        return JSON.parse(JSON.stringify(defaultState));
    }

    function saveState() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            console.error('Failed to save state:', e);
        }
    }

    function getState() {
        return state;
    }

    function setState(partial) {
        state = { ...state, ...partial };
        saveState();
        notifyListeners();
    }

    const listeners = [];

    function subscribe(listener) {
        listeners.push(listener);
        return () => {
            const index = listeners.indexOf(listener);
            if (index > -1) listeners.splice(index, 1);
        };
    }

    function notifyListeners() {
        listeners.forEach(listener => {
            try {
                listener(state);
            } catch (e) {
                console.error('Listener error:', e);
            }
        });
    }

    function computePages() {
        const { text } = state.manuscript;
        const { lines, cols } = state.layout;
        const charsPerPage = lines * cols;
        
        const cleanText = text.replace(/\s+/g, '');
        const totalChars = cleanText.length;
        const totalPages = Math.ceil(totalChars / charsPerPage);
        
        state.totalPages = totalPages;
        if (state.currentPage >= totalPages) {
            state.currentPage = Math.max(0, totalPages - 1);
        }
        
        const pages = [];
        for (let i = 0; i < totalPages; i++) {
            const start = i * charsPerPage;
            const end = Math.min(start + charsPerPage, totalChars);
            const pageText = cleanText.slice(start, end);
            const pageChars = [];
            for (let j = 0; j < charsPerPage; j++) {
                pageChars.push(j < pageText.length ? pageText[j] : '');
            }
            pages.push({
                pageIndex: i,
                chars: pageChars,
                charCount: pageText.length
            });
        }
        
        state.pages = pages;
        return pages;
    }

    function analyzeChars() {
        const { pages } = state;
        if (!pages || pages.length === 0) return [];

        const analysis = [];
        const allChars = new Set();

        pages.forEach((page, pageIdx) => {
            page.chars.forEach((char, charIdx) => {
                if (!char || allChars.has(char)) return;
                allChars.add(char);
                
                const strokeCount = estimateStrokeCount(char);
                const riskLevel = calculateRisk(char, strokeCount, state.carving.strokeWeight);
                const bladePaths = generateBladePaths(char, strokeCount);
                
                analysis.push({
                    char,
                    strokeCount,
                    riskLevel,
                    riskType: riskLevel === 'high' ? '细笔易崩' : (riskLevel === 'medium' ? '密字糊版' : '正常'),
                    bladeCount: bladePaths.length,
                    bladePaths,
                    carveRange: { x: 10, y: 10, width: 28, height: 28 },
                    estTime: Math.round(strokeCount * 1.5)
                });
            });
        });

        state.charAnalysis = analysis;
        return analysis;
    }

    function estimateStrokeCount(char) {
        const simpleChars = '一人二十丁七八九十力卜又乃了儿八刀';
        const mediumChars = '中木水日月光天风云山石林田';
        const complexChars = '爱视觉觉爱辞旧医会';

        if (simpleChars.includes(char)) return Math.floor(Math.random() * 3) + 2;
        if (mediumChars.includes(char)) return Math.floor(Math.random() * 4) + 4;
        if (complexChars.includes(char)) return Math.floor(Math.random() * 6) + 12;
        
        const code = char.charCodeAt(0);
        if (code < 0x4e00 || code > 0x9fa5) return 3;
        
        const baseStrokes = (code % 15) + 4;
        return Math.min(25, Math.max(3, baseStrokes));
    }

    function calculateRisk(char, strokes, weight) {
        const code = char.charCodeAt(0);
        const complexity = (code % 20) + strokes;
        
        if (complexity > 18 || strokes > 15) return 'high';
        if (complexity > 12 || strokes > 10) return 'medium';
        return 'low';
    }

    function generateBladePaths(char, strokeCount) {
        const paths = [];
        for (let i = 0; i < strokeCount; i++) {
            paths.push({
                id: i,
                type: i % 3 === 0 ? 'horizontal' : (i % 3 === 1 ? 'vertical' : 'diagonal'),
                startX: 20 + Math.sin(i * 1.5) * 30,
                startY: 20 + Math.cos(i * 1.2) * 30,
                endX: 80 + Math.cos(i * 1.3) * 20,
                endY: 80 + Math.sin(i * 1.4) * 20,
                depth: 1.5 + Math.random() * 1
            });
        }
        return paths;
    }

    function generatePlates() {
        const { pages } = state;
        if (!pages || pages.length === 0) return [];

        const plates = pages.map((page, idx) => {
            const riskCount = page.chars.filter(c => {
                const analysis = state.charAnalysis.find(a => a.char === c);
                return analysis && analysis.riskLevel !== 'low';
            }).length;

            return {
                id: `BAN-${String(idx + 1).padStart(3, '0')}`,
                pageIndex: idx,
                charCount: page.charCount,
                contentRange: `第${idx * state.layout.lines * state.layout.cols + 1}-${Math.min((idx + 1) * state.layout.lines * state.layout.cols, state.manuscript.text.replace(/\s+/g, '').length)}字`,
                status: idx === 0 ? 'carving' : (idx < 2 ? 'done' : 'pending'),
                craftsman: '李工匠',
                estTime: page.charCount * 2,
                actualTime: '',
                startDate: idx < 2 ? '2024-01-0' + (idx + 1) : '',
                endDate: idx < 1 ? '2024-01-03' : '',
                quality: idx < 1 ? 'good' : 'none',
                riskCount,
                risks: [],
                notes: ''
            };
        });

        state.worklist.plates = plates;
        return plates;
    }

    function initTemplates() {
        if (state.templates.length > 0) return;

        state.templates = [
            {
                id: 'tpl-001',
                name: '宋版四书版式',
                category: 'classic',
                description: '宋代刻本标准版式，半叶十行，行二十字',
                layout: {
                    lines: 10,
                    cols: 20,
                    fontSize: 24,
                    fontFamily: '宋体',
                    borderStyle: 'double',
                    gridLines: 'both',
                    pageWidth: 150,
                    pageHeight: 200,
                    marginRatio: 2
                },
                carving: {
                    woodType: '梨木',
                    carvingDepth: 2,
                    strokeWeight: 100
                },
                createdAt: '2024-01-15'
            },
            {
                id: 'tpl-002',
                name: '佛经卷子版式',
                category: 'sutra',
                description: '敦煌遗书风格，小字密行，适合佛经',
                layout: {
                    lines: 15,
                    cols: 25,
                    fontSize: 18,
                    fontFamily: '楷体',
                    borderStyle: 'single',
                    gridLines: 'row',
                    pageWidth: 180,
                    pageHeight: 250,
                    marginRatio: 1.5
                },
                carving: {
                    woodType: '枣木',
                    carvingDepth: 1.5,
                    strokeWeight: 90
                },
                createdAt: '2024-02-10'
            },
            {
                id: 'tpl-003',
                name: '明清小说版式',
                category: 'novel',
                description: '明代建阳刻本风格，上图下文',
                layout: {
                    lines: 12,
                    cols: 18,
                    fontSize: 22,
                    fontFamily: '宋体',
                    borderStyle: 'double',
                    gridLines: 'both',
                    pageWidth: 140,
                    pageHeight: 210,
                    marginRatio: 2.5
                },
                carving: {
                    woodType: '梨木',
                    carvingDepth: 2.5,
                    strokeWeight: 110
                },
                createdAt: '2024-03-05'
            },
            {
                id: 'tpl-004',
                name: '官刻本版式',
                category: 'official',
                description: '内府刻本标准，字大如钱，刻工精细',
                layout: {
                    lines: 8,
                    cols: 15,
                    fontSize: 28,
                    fontFamily: '楷体',
                    borderStyle: 'double',
                    gridLines: 'none',
                    pageWidth: 160,
                    pageHeight: 240,
                    marginRatio: 3
                },
                carving: {
                    woodType: '黄杨木',
                    carvingDepth: 3,
                    strokeWeight: 120
                },
                createdAt: '2024-03-20'
            }
        ];
        saveState();
    }

    return {
        getState,
        setState,
        subscribe,
        computePages,
        analyzeChars,
        generatePlates,
        initTemplates,
        saveState
    };
})();
