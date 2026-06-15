const WorklistPage = (function() {
    let elements = {};

    function init() {
        cacheElements();
        bindEvents();
        AppStore.generatePlates();
        renderPlateList();
        updateWorkflow();
    }

    function cacheElements() {
        elements = {
            plateList: document.getElementById('plate-list'),
            plateTotal: document.getElementById('plate-total'),
            plateDone: document.getElementById('plate-done'),
            plateDoing: document.getElementById('plate-doing'),
            overallProgress: document.getElementById('overall-progress'),
            progressPercent: document.getElementById('progress-percent'),
            selectedPlateInfo: document.getElementById('selected-plate-info'),
            workPlateId: document.getElementById('work-plate-id'),
            workContentRange: document.getElementById('work-content-range'),
            workCharCount: document.getElementById('work-char-count'),
            workCraftsman: document.getElementById('work-craftsman'),
            workEstTime: document.getElementById('work-est-time'),
            workActualTime: document.getElementById('work-actual-time'),
            workStartDate: document.getElementById('work-start-date'),
            workEndDate: document.getElementById('work-end-date'),
            workStatus: document.getElementById('work-status'),
            workQuality: document.getElementById('work-quality'),
            workRiskList: document.getElementById('work-risk-list'),
            workNotes: document.getElementById('work-notes'),
            workflowSteps: document.querySelectorAll('.workflow-step')
        };
    }

    function bindEvents() {
        elements.workStatus.addEventListener('change', () => {
            const state = AppStore.getState();
            const selectedId = state.worklist.selectedPlateId;
            if (!selectedId) return;
            
            const plates = state.worklist.plates.map(p => {
                if (p.id === selectedId) {
                    return { ...p, status: elements.workStatus.value };
                }
                return p;
            });
            
            AppStore.setState({
                worklist: {
                    ...state.worklist,
                    plates
                }
            });
            
            renderPlateList();
            updateProgress();
        });

        elements.workQuality.addEventListener('change', () => {
            const state = AppStore.getState();
            const selectedId = state.worklist.selectedPlateId;
            if (!selectedId) return;
            
            const plates = state.worklist.plates.map(p => {
                if (p.id === selectedId) {
                    return { ...p, quality: elements.workQuality.value };
                }
                return p;
            });
            
            AppStore.setState({
                worklist: {
                    ...state.worklist,
                    plates
                }
            });
        });

        elements.workCraftsman.addEventListener('change', () => {
            const state = AppStore.getState();
            const selectedId = state.worklist.selectedPlateId;
            if (!selectedId) return;
            
            const plates = state.worklist.plates.map(p => {
                if (p.id === selectedId) {
                    return { ...p, craftsman: elements.workCraftsman.value };
                }
                return p;
            });
            
            AppStore.setState({
                worklist: {
                    ...state.worklist,
                    plates
                }
            });
        });

        elements.workActualTime.addEventListener('change', () => {
            const state = AppStore.getState();
            const selectedId = state.worklist.selectedPlateId;
            if (!selectedId) return;
            
            const plates = state.worklist.plates.map(p => {
                if (p.id === selectedId) {
                    return { ...p, actualTime: elements.workActualTime.value };
                }
                return p;
            });
            
            AppStore.setState({
                worklist: {
                    ...state.worklist,
                    plates
                }
            });
        });

        elements.workStartDate.addEventListener('change', () => {
            const state = AppStore.getState();
            const selectedId = state.worklist.selectedPlateId;
            if (!selectedId) return;
            
            const plates = state.worklist.plates.map(p => {
                if (p.id === selectedId) {
                    return { ...p, startDate: elements.workStartDate.value };
                }
                return p;
            });
            
            AppStore.setState({
                worklist: {
                    ...state.worklist,
                    plates
                }
            });
        });

        elements.workEndDate.addEventListener('change', () => {
            const state = AppStore.getState();
            const selectedId = state.worklist.selectedPlateId;
            if (!selectedId) return;
            
            const plates = state.worklist.plates.map(p => {
                if (p.id === selectedId) {
                    return { ...p, endDate: elements.workEndDate.value };
                }
                return p;
            });
            
            AppStore.setState({
                worklist: {
                    ...state.worklist,
                    plates
                }
            });
        });

        elements.workNotes.addEventListener('input', () => {
            const state = AppStore.getState();
            const selectedId = state.worklist.selectedPlateId;
            if (!selectedId) return;
            
            const plates = state.worklist.plates.map(p => {
                if (p.id === selectedId) {
                    return { ...p, notes: elements.workNotes.value };
                }
                return p;
            });
            
            AppStore.setState({
                worklist: {
                    ...state.worklist,
                    plates
                }
            });
        });
    }

    function renderPlateList() {
        const state = AppStore.getState();
        const { plates } = state.worklist;
        
        const list = elements.plateList;
        list.innerHTML = '';

        if (plates.length === 0) {
            list.innerHTML = '<div style="color:#999;font-size:13px;text-align:center;padding:20px;">请先导入书稿并排版</div>';
            return;
        }

        plates.forEach(plate => {
            const item = document.createElement('div');
            item.className = 'plate-item';
            if (plate.id === state.worklist.selectedPlateId) {
                item.classList.add('selected');
            }
            
            item.innerHTML = `
                <div class="plate-item-header">
                    <span class="plate-id">${plate.id}</span>
                    <span class="plate-status ${plate.status === 'done' ? 'done' : (plate.status === 'carving' ? 'doing' : 'pending')}">${getStatusLabel(plate.status)}</span>
                </div>
                <div class="plate-item-info">
                    ${plate.charCount} 字 · ${plate.riskCount} 风险字
                </div>
            `;
            
            item.addEventListener('click', () => {
                selectPlate(plate.id);
            });
            
            list.appendChild(item);
        });

        const doneCount = plates.filter(p => p.status === 'done').length;
        const doingCount = plates.filter(p => p.status === 'carving' || p.status === 'writing' || p.status === 'mounting' || p.status === 'proofing').length;
        
        elements.plateTotal.textContent = plates.length;
        elements.plateDone.textContent = doneCount;
        elements.plateDoing.textContent = doingCount;

        updateProgress();
    }

    function selectPlate(plateId) {
        const state = AppStore.getState();
        const plate = state.worklist.plates.find(p => p.id === plateId);
        
        if (!plate) return;

        AppStore.setState({
            worklist: {
                ...state.worklist,
                selectedPlateId: plateId
            }
        });

        document.querySelectorAll('.plate-item').forEach(item => {
            item.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');

        elements.selectedPlateInfo.textContent = `版片 ${plate.id}`;
        elements.workPlateId.textContent = plate.id;
        elements.workContentRange.textContent = plate.contentRange;
        elements.workCharCount.textContent = plate.charCount + ' 字';
        elements.workCraftsman.value = plate.craftsman || '';
        elements.workEstTime.textContent = plate.estTime + ' 分钟';
        elements.workActualTime.value = plate.actualTime || '';
        elements.workStartDate.value = plate.startDate || '';
        elements.workEndDate.value = plate.endDate || '';
        elements.workStatus.value = plate.status;
        elements.workQuality.value = plate.quality || 'none';
        elements.workNotes.value = plate.notes || '';

        renderRisks(plate);
    }

    function renderRisks(plate) {
        const state = AppStore.getState();
        const { charAnalysis, pages } = state;
        const page = pages[plate.pageIndex];
        
        const riskList = elements.workRiskList;
        riskList.innerHTML = '';

        if (!page || page.charCount === 0) return;

        const highRiskChars = [];
        const mediumRiskChars = [];

        page.chars.forEach(char => {
            if (!char) return;
            const analysis = charAnalysis.find(a => a.char === char);
            if (analysis) {
                if (analysis.riskLevel === 'high') {
                    highRiskChars.push(analysis);
                } else if (analysis.riskLevel === 'medium') {
                    mediumRiskChars.push(analysis);
                }
            }
        });

        if (highRiskChars.length > 0) {
            const item = document.createElement('div');
            item.className = 'risk-warning-item high';
            item.innerHTML = `
                <span>⚠️</span>
                <span>${highRiskChars.length} 个高风险字，需注意细笔崩裂</span>
            `;
            riskList.appendChild(item);
        }

        if (mediumRiskChars.length > 0) {
            const item = document.createElement('div');
            item.className = 'risk-warning-item medium';
            item.innerHTML = `
                <span>⚡</span>
                <span>${mediumRiskChars.length} 个中风险字，注意密字糊版</span>
            `;
            riskList.appendChild(item);
        }

        if (highRiskChars.length === 0 && mediumRiskChars.length === 0) {
            const item = document.createElement('div');
            item.className = 'risk-warning-item low';
            item.innerHTML = `
                <span>✓</span>
                <span>本版无明显风险字</span>
            `;
            riskList.appendChild(item);
        }

        if (highRiskChars.length > 3) {
            const scrapItem = document.createElement('div');
            scrapItem.className = 'risk-warning-item high';
            scrapItem.innerHTML = `
                <span>🚨</span>
                <span>报废风险较高，建议选用更坚硬的木材</span>
            `;
            riskList.appendChild(scrapItem);
        }
    }

    function getStatusLabel(status) {
        const map = {
            pending: '待开始',
            writing: '写样中',
            mounting: '上版中',
            carving: '刻字中',
            proofing: '校样中',
            done: '已完成'
        };
        return map[status] || status;
    }

    function updateWorkflow() {
        const state = AppStore.getState();
        const currentStep = state.worklist.currentStep;

        document.querySelectorAll('.workflow-step').forEach(step => {
            const stepNum = parseInt(step.dataset.step);
            step.classList.remove('done', 'active');
            
            const statusEl = step.querySelector('.step-status');
            statusEl.classList.remove('done', 'active');
            
            if (stepNum < currentStep) {
                step.classList.add('done');
                statusEl.classList.add('done');
            } else if (stepNum === currentStep) {
                step.classList.add('active');
                statusEl.classList.add('active');
            }
        });
    }

    function updateProgress() {
        const state = AppStore.getState();
        const { plates } = state.worklist;
        
        if (plates.length === 0) {
            elements.overallProgress.style.width = '0%';
            elements.progressPercent.textContent = '0%';
            return;
        }

        const doneCount = plates.filter(p => p.status === 'done').length;
        const progress = Math.round((doneCount / plates.length) * 100);
        
        elements.overallProgress.style.width = progress + '%';
        elements.progressPercent.textContent = progress + '%';
    }

    function refresh() {
        AppStore.generatePlates();
        renderPlateList();
    }

    return {
        init,
        refresh,
        renderPlateList
    };
})();
