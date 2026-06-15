const TemplatesPage = (function() {
    let elements = {};

    function init() {
        cacheElements();
        bindEvents();
        AppStore.initTemplates();
        renderTemplateList();
    }

    function cacheElements() {
        elements = {
            templateList: document.getElementById('template-list'),
            templateCount: document.getElementById('template-count'),
            templateCategory: document.getElementById('template-category'),
            templateSearch: document.getElementById('template-search'),
            btnSaveTemplate: document.getElementById('btn-save-template'),
            btnLoadTemplate: document.getElementById('btn-load-template'),
            btnDeleteTemplate: document.getElementById('btn-delete-template'),
            btnApplyTemplate: document.getElementById('btn-apply-template'),
            btnEditTemplate: document.getElementById('btn-edit-template'),
            templateDetailTitle: document.getElementById('template-detail-title'),
            templatePreviewBox: document.getElementById('template-preview-box'),
            tplName: document.getElementById('tpl-name'),
            tplCategory: document.getElementById('tpl-category'),
            tplFont: document.getElementById('tpl-font'),
            tplLayout: document.getElementById('tpl-layout'),
            tplBorder: document.getElementById('tpl-border'),
            tplGrid: document.getElementById('tpl-grid'),
            tplMaterial: document.getElementById('tpl-material'),
            tplDepth: document.getElementById('tpl-depth'),
            modalSave: document.getElementById('modal-save'),
            tplSaveName: document.getElementById('tpl-save-name'),
            tplSaveCategory: document.getElementById('tpl-save-category'),
            tplSaveDesc: document.getElementById('tpl-save-desc'),
            btnConfirmSave: document.getElementById('btn-confirm-save'),
            fileInputLoad: null
        };
    }

    function bindEvents() {
        elements.btnSaveTemplate.addEventListener('click', () => {
            elements.modalSave.classList.add('active');
            elements.tplSaveName.value = '';
            elements.tplSaveDesc.value = '';
        });

        elements.btnConfirmSave.addEventListener('click', () => {
            saveTemplate();
        });

        document.querySelectorAll('[data-modal]').forEach(el => {
            el.addEventListener('click', () => {
                const modalId = el.dataset.modal;
                document.getElementById(modalId).classList.remove('active');
            });
        });

        elements.btnLoadTemplate.addEventListener('click', () => {
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = '.json';
            input.addEventListener('change', async (e) => {
                const file = e.target.files[0];
                if (file) {
                    try {
                        const content = await Utils.readFile(file);
                        const template = JSON.parse(content);
                        importTemplate(template, file.name);
                    } catch (err) {
                        alert('模板文件加载失败：' + err.message);
                    }
                }
            });
            input.click();
        });

        elements.btnDeleteTemplate.addEventListener('click', () => {
            const state = AppStore.getState();
            const selectedId = state.selectedTemplateId;
            
            if (!selectedId) {
                alert('请先选择要删除的模板');
                return;
            }
            
            if (confirm('确定要删除此模板吗？')) {
                const templates = state.templates.filter(t => t.id !== selectedId);
                AppStore.setState({
                    templates,
                    selectedTemplateId: null
                });
                renderTemplateList();
                clearTemplateDetail();
            }
        });

        elements.btnApplyTemplate.addEventListener('click', () => {
            const state = AppStore.getState();
            const selectedId = state.selectedTemplateId;
            
            if (!selectedId) {
                alert('请先选择模板');
                return;
            }
            
            const template = state.templates.find(t => t.id === selectedId);
            if (!template) return;
            
            AppStore.setState({
                layout: { ...template.layout },
                carving: {
                    ...state.carving,
                    woodType: template.carving.woodType,
                    carvingDepth: template.carving.carvingDepth,
                    strokeWeight: template.carving.strokeWeight
                }
            });
            
            AppStore.computePages();
            AppStore.analyzeChars();
            AppStore.generatePlates();
            
            if (window.TypesettingPage) TypesettingPage.refresh();
            if (window.FontCarvingPage) FontCarvingPage.refresh();
            if (window.WorklistPage) WorklistPage.refresh();
            
            alert('模板已应用');
        });

        elements.templateCategory.addEventListener('change', renderTemplateList);
        elements.templateSearch.addEventListener('input', Utils.debounce(renderTemplateList, 300));
    }

    function renderTemplateList() {
        const state = AppStore.getState();
        const category = elements.templateCategory.value;
        const search = elements.templateSearch.value.toLowerCase();
        
        let templates = state.templates;
        
        if (category !== 'all') {
            templates = templates.filter(t => t.category === category);
        }
        
        if (search) {
            templates = templates.filter(t => 
                t.name.toLowerCase().includes(search) ||
                (t.description && t.description.toLowerCase().includes(search))
            );
        }
        
        const list = elements.templateList;
        list.innerHTML = '';

        if (templates.length === 0) {
            list.innerHTML = '<div style="grid-column:1/-1;color:#999;font-size:13px;text-align:center;padding:30px;">暂无模板</div>';
            elements.templateCount.textContent = '0';
            return;
        }

        templates.forEach(template => {
            const card = document.createElement('div');
            card.className = 'template-card';
            if (template.id === state.selectedTemplateId) {
                card.classList.add('selected');
            }
            
            const categoryText = Utils.getCategoryText(template.category);
            
            card.innerHTML = `
                <div class="template-thumb" style="font-family: ${template.layout.fontFamily}, serif;">
                    字
                </div>
                <div class="template-card-title">${template.name}</div>
                <div class="template-card-category">${categoryText}</div>
            `;
            
            card.addEventListener('click', () => {
                selectTemplate(template.id);
            });
            
            list.appendChild(card);
        });

        elements.templateCount.textContent = templates.length;
    }

    function selectTemplate(templateId) {
        const state = AppStore.getState();
        const template = state.templates.find(t => t.id === templateId);
        
        if (!template) return;

        AppStore.setState({ selectedTemplateId: templateId });

        document.querySelectorAll('.template-card').forEach(card => {
            card.classList.remove('selected');
        });
        event.currentTarget.classList.add('selected');

        showTemplateDetail(template);
    }

    function showTemplateDetail(template) {
        elements.templateDetailTitle.textContent = template.name;
        elements.templatePreviewBox.innerHTML = '';
        elements.templatePreviewBox.style.fontFamily = template.layout.fontFamily + ', serif';
        
        const preview = document.createElement('div');
        preview.style.cssText = `
            display: grid;
            grid-template-columns: repeat(${Math.min(template.layout.cols, 8)}, 1fr);
            grid-template-rows: repeat(${Math.min(template.layout.lines, 5)}, 1fr);
            gap: 0;
            font-size: ${Math.min(template.layout.fontSize, 20)}px;
        `;
        
        const sampleText = '学而时习之不亦说乎有朋自远方来不亦乐乎人不知而不愠不亦君子乎';
        const chars = template.layout.lines * template.layout.cols;
        for (let i = 0; i < Math.min(chars, 40); i++) {
            const char = document.createElement('div');
            char.style.cssText = `
                text-align: center;
                line-height: 1.4;
                color: #2c1810;
            `;
            char.textContent = sampleText[i % sampleText.length] || '字';
            preview.appendChild(char);
        }
        
        elements.templatePreviewBox.appendChild(preview);

        elements.tplName.textContent = template.name;
        elements.tplCategory.textContent = Utils.getCategoryText(template.category);
        elements.tplFont.textContent = template.layout.fontFamily;
        elements.tplLayout.textContent = `${template.layout.lines}行 × ${template.layout.cols}字`;
        
        const borderMap = {
            double: '双鱼尾',
            single: '单栏',
            none: '无'
        };
        elements.tplBorder.textContent = borderMap[template.layout.borderStyle] || template.layout.borderStyle;
        
        const gridMap = {
            both: '行栏俱备',
            row: '仅行线',
            col: '仅栏线',
            none: '无'
        };
        elements.tplGrid.textContent = gridMap[template.layout.gridLines] || template.layout.gridLines;
        
        elements.tplMaterial.textContent = template.carving.woodType;
        elements.tplDepth.textContent = template.carving.carvingDepth + ' mm';
    }

    function clearTemplateDetail() {
        elements.templateDetailTitle.textContent = '选择模板查看详情';
        elements.templatePreviewBox.innerHTML = '';
        elements.tplName.textContent = '-';
        elements.tplCategory.textContent = '-';
        elements.tplFont.textContent = '-';
        elements.tplLayout.textContent = '-';
        elements.tplBorder.textContent = '-';
        elements.tplGrid.textContent = '-';
        elements.tplMaterial.textContent = '-';
        elements.tplDepth.textContent = '-';
    }

    function saveTemplate() {
        const state = AppStore.getState();
        const name = elements.tplSaveName.value.trim();
        
        if (!name) {
            alert('请输入模板名称');
            return;
        }
        
        const template = {
            id: Utils.generateId('tpl'),
            name: name,
            category: elements.tplSaveCategory.value,
            description: elements.tplSaveDesc.value,
            layout: { ...state.layout },
            carving: {
                woodType: state.carving.woodType,
                carvingDepth: state.carving.carvingDepth,
                strokeWeight: state.carving.strokeWeight
            },
            createdAt: new Date().toISOString().split('T')[0]
        };
        
        const templates = [...state.templates, template];
        AppStore.setState({ templates });
        
        elements.modalSave.classList.remove('active');
        renderTemplateList();
        
        alert('模板保存成功');
    }

    function importTemplate(template, fileName) {
        if (!template.name || !template.layout) {
            alert('模板文件格式不正确');
            return;
        }
        
        const state = AppStore.getState();
        const newTemplate = {
            ...template,
            id: Utils.generateId('tpl'),
            createdAt: new Date().toISOString().split('T')[0]
        };
        
        const templates = [...state.templates, newTemplate];
        AppStore.setState({ templates });
        renderTemplateList();
        
        alert('模板导入成功');
    }

    function refresh() {
        renderTemplateList();
    }

    return {
        init,
        refresh,
        renderTemplateList
    };
})();
