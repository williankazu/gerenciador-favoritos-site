
        // Carrega URLs do localStorage ao iniciar
        let urls = JSON.parse(localStorage.getItem('urls')) || [];
        let selectedUrls = new Set();

        // Renderiza a lista de URLs
        function renderUrls() {
            const urlList = document.getElementById('urlList');
            const urlCount = document.getElementById('urlCount');
            const selectAllBtn = document.getElementById('selectAllBtn');
            
            urlCount.textContent = urls.length;
            
            if (urls.length === 0) {
                urlList.innerHTML = `
                    <div class="empty-state">
                        <i class="fas fa-inbox"></i>
                        <p class="is-size-5">Nenhuma URL adicionada ainda</p>
                        <p class="is-size-6 has-text-grey">Adicione sua primeira URL acima!</p>
                    </div>
                `;
                selectAllBtn.style.display = 'none';
                return;
            }
            
            selectAllBtn.style.display = 'block';
            
            urlList.innerHTML = urls.map((url, index) => `
                <div class="url-item">
                    <div class="columns is-mobile is-vcentered">
                        <div class="column is-narrow">
                            <label class="checkbox">
                                <input type="checkbox" onchange="toggleSelection(${index})" ${selectedUrls.has(index) ? 'checked' : ''}>
                            </label>
                        </div>
                        <div class="column">
                            <div class="url-title">${url.title}</div>
                            <a href="${url.url}" target="_blank" class="url-link">
                                <i class="fas fa-external-link-alt"></i> ${url.url}
                            </a>
                            ${url.description ? `<p class="is-size-7 has-text-grey mt-2">${url.description}</p>` : ''}
                        </div>
                        <div class="column is-narrow">
                            <div class="buttons">
                                <button class="button is-small is-info is-light" onclick="editUrl(${index})" title="Editar">
                                    <span class="icon">
                                        <i class="fas fa-edit"></i>
                                    </span>
                                </button>
                                <button class="button is-small is-danger is-light" onclick="deleteUrl(${index})" title="Excluir">
                                    <span class="icon">
                                        <i class="fas fa-trash-alt"></i>
                                    </span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
            
            updateSelectionUI();
        }

        // Adiciona ou atualiza URL
        function addUrl() {
            const title = document.getElementById('urlTitle').value.trim();
            const url = document.getElementById('urlInput').value.trim();
            const description = document.getElementById('urlDescription').value.trim();
            const editIndex = parseInt(document.getElementById('editIndex').value);
            
            if (!title) {
                alert('Por favor, insira um título para o site!');
                return;
            }
            
            if (!url) {
                alert('Por favor, insira uma URL!');
                return;
            }
            
            // Adiciona https:// se não tiver protocolo
            let finalUrl = url;
            if (!url.startsWith('http://') && !url.startsWith('https://')) {
                finalUrl = 'https://' + url;
            }
            
            const urlData = {
                title: title,
                url: finalUrl,
                description: description,
                createdAt: editIndex >= 0 ? urls[editIndex].createdAt : new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            if (editIndex >= 0) {
                // Atualizar URL existente
                urls[editIndex] = urlData;
                showNotification('URL atualizada com sucesso!', 'is-info');
            } else {
                // Adicionar nova URL
                urls.push(urlData);
                showNotification('URL adicionada com sucesso!', 'is-success');
            }
            
            localStorage.setItem('urls', JSON.stringify(urls));
            renderUrls();
            clearForm();
        }

        // Edita URL
        function editUrl(index) {
            const url = urls[index];
            document.getElementById('urlTitle').value = url.title;
            document.getElementById('urlInput').value = url.url;
            document.getElementById('urlDescription').value = url.description || '';
            document.getElementById('editIndex').value = index;
            
            // Atualiza botão para modo edição
            document.getElementById('submitBtnText').textContent = 'Atualizar URL';
            document.getElementById('submitBtn').classList.remove('is-primary');
            document.getElementById('submitBtn').classList.add('is-warning');
            
            // Rola para o topo
            window.scrollTo({ top: 0, behavior: 'smooth' });
            
            showNotification('Modo de edição ativado', 'is-info');
        }

        // Deleta URL
        function deleteUrl(index) {
            if (confirm('Deseja realmente excluir esta URL?')) {
                urls.splice(index, 1);
                selectedUrls.delete(index);
                // Reajusta os índices selecionados
                const newSelected = new Set();
                selectedUrls.forEach(i => {
                    if (i > index) newSelected.add(i - 1);
                    else if (i < index) newSelected.add(i);
                });
                selectedUrls = newSelected;
                
                localStorage.setItem('urls', JSON.stringify(urls));
                renderUrls();
                showNotification('URL excluída!', 'is-warning');
            }
        }

        // Limpa todos as URLs
        function clearAllUrls() {
            if (confirm('Deseja realmente excluir todas as URLs? Esta ação não pode ser desfeita!')) {
                urls = [];
                selectedUrls.clear();
                localStorage.setItem('urls', JSON.stringify(urls));
                renderUrls();
                showNotification('Todas as URLs foram excluídas!', 'is-danger');
            }
        }

        // Limpa o formulário
        function clearForm() {
            document.getElementById('urlTitle').value = '';
            document.getElementById('urlInput').value = '';
            document.getElementById('urlDescription').value = '';
            document.getElementById('editIndex').value = '-1';
            
            // Restaura botão para modo adição
            document.getElementById('submitBtnText').textContent = 'Adicionar URL';
            document.getElementById('submitBtn').classList.remove('is-warning');
            document.getElementById('submitBtn').classList.add('is-primary');
        }

        // Toggle seleção de URL
        function toggleSelection(index) {
            if (selectedUrls.has(index)) {
                selectedUrls.delete(index);
            } else {
                selectedUrls.add(index);
            }
            updateSelectionUI();
        }

        // Seleciona/desseleciona todas
        function toggleSelectAll() {
            if (selectedUrls.size === urls.length) {
                selectedUrls.clear();
            } else {
                selectedUrls = new Set(urls.map((_, i) => i));
            }
            renderUrls();
        }

        // Atualiza interface de seleção
        function updateSelectionUI() {
            const bulkActions = document.getElementById('bulkActions');
            const selectedCount = document.getElementById('selectedCount');
            const selectAllBtn = document.getElementById('selectAllBtn');
            
            selectedCount.textContent = selectedUrls.size;
            
            if (selectedUrls.size > 0) {
                bulkActions.style.display = 'block';
            } else {
                bulkActions.style.display = 'none';
            }
            
            if (selectedUrls.size === urls.length && urls.length > 0) {
                selectAllBtn.innerHTML = `
                    <span class="icon is-small">
                        <i class="fas fa-square"></i>
                    </span>
                    <span>Desselecionar Todas</span>
                `;
            } else {
                selectAllBtn.innerHTML = `
                    <span class="icon is-small">
                        <i class="fas fa-check-square"></i>
                    </span>
                    <span>Selecionar Todas</span>
                `;
            }
        }

        // Deleta URLs selecionadas
        function deleteSelected() {
            if (selectedUrls.size === 0) {
                alert('Nenhuma URL selecionada!');
                return;
            }
            
            if (confirm(`Deseja realmente excluir ${selectedUrls.size} URL(s)?`)) {
                const sortedIndices = Array.from(selectedUrls).sort((a, b) => b - a);
                sortedIndices.forEach(index => {
                    urls.splice(index, 1);
                });
                
                selectedUrls.clear();
                localStorage.setItem('urls', JSON.stringify(urls));
                renderUrls();
                showNotification(`${sortedIndices.length} URL(s) excluída(s)!`, 'is-warning');
            }
        }

        // Exporta URLs selecionadas para CSV
        function exportSelectedToCSV() {
            if (selectedUrls.size === 0) {
                alert('Nenhuma URL selecionada!');
                return;
            }
            
            const selectedData = Array.from(selectedUrls).map(i => urls[i]);
            let csv = 'Título,URL,Descrição,Data de Criação\n';
            selectedData.forEach(url => {
                csv += `"${url.title}","${url.url}","${url.description || ''}","${url.createdAt}"\n`;
            });
            
            downloadFile(csv, 'urls-selecionadas.csv', 'text/csv');
            showNotification(`${selectedUrls.size} URL(s) exportada(s) para CSV!`, 'is-success');
        }

        // Exporta URLs selecionadas para Excel
        function exportSelectedToExcel() {
            if (selectedUrls.size === 0) {
                alert('Nenhuma URL selecionada!');
                return;
            }
            
            const selectedData = Array.from(selectedUrls).map(i => urls[i]);
            const ws_data = [
                ['Título', 'URL', 'Descrição', 'Data de Criação'],
                ...selectedData.map(url => [url.title, url.url, url.description || '', url.createdAt])
            ];
            
            const ws = XLSX.utils.aoa_to_sheet(ws_data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'URLs');
            
            XLSX.writeFile(wb, 'urls-selecionadas.xlsx');
            showNotification(`${selectedUrls.size} URL(s) exportada(s) para Excel!`, 'is-success');
        }

        // Exporta para CSV
        function exportToCSV() {
            if (urls.length === 0) {
                alert('Não há URLs para exportar!');
                return;
            }
            
            let csv = 'Título,URL,Descrição,Data de Criação\n';
            urls.forEach(url => {
                csv += `"${url.title}","${url.url}","${url.description || ''}","${url.createdAt}"\n`;
            });
            
            downloadFile(csv, 'urls.csv', 'text/csv');
            showNotification('CSV exportado com sucesso!', 'is-success');
        }

        // Exporta para Excel
        function exportToExcel() {
            if (urls.length === 0) {
                alert('Não há URLs para exportar!');
                return;
            }
            
            const ws_data = [
                ['Título', 'URL', 'Descrição', 'Data de Criação'],
                ...urls.map(url => [url.title, url.url, url.description || '', url.createdAt])
            ];
            
            const ws = XLSX.utils.aoa_to_sheet(ws_data);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'URLs');
            
            XLSX.writeFile(wb, 'urls.xlsx');
            showNotification('Excel exportado com sucesso!', 'is-success');
        }

        // Importa arquivo CSV ou Excel
        function importFile(event) {
            const file = event.target.files[0];
            if (!file) return;
            
            const reader = new FileReader();
            
            reader.onload = function(e) {
                try {
                    let importedUrls = [];
                    
                    if (file.name.endsWith('.csv')) {
                        // Processa CSV
                        const text = e.target.result;
                        const lines = text.split('\n');
                        
                        for (let i = 1; i < lines.length; i++) {
                            const line = lines[i].trim();
                            if (!line) continue;
                            
                            const matches = line.match(/(".*?"|[^,]+)(?=\s*,|\s*$)/g);
                            if (matches && matches.length >= 2) {
                                const title = matches[0].replace(/^"|"$/g, '').trim();
                                const url = matches[1].replace(/^"|"$/g, '').trim();
                                const description = matches[2] ? matches[2].replace(/^"|"$/g, '').trim() : '';
                                
                                if (title && url) {
                                    importedUrls.push({
                                        title,
                                        url,
                                        description,
                                        createdAt: new Date().toISOString()
                                    });
                                }
                            }
                        }
                    } else {
                        // Processa Excel
                        const data = new Uint8Array(e.target.result);
                        const workbook = XLSX.read(data, { type: 'array' });
                        const sheetName = workbook.SheetNames[0];
                        const worksheet = workbook.Sheets[sheetName];
                        const jsonData = XLSX.utils.sheet_to_json(worksheet);
                        
                        importedUrls = jsonData.map(row => ({
                            title: row['Título'] || row['Titulo'] || row['Title'] || '',
                            url: row['URL'] || row['url'] || '',
                            description: row['Descrição'] || row['Descricao'] || row['Description'] || '',
                            createdAt: new Date().toISOString()
                        })).filter(url => url.title && url.url);
                    }
                    
                    if (importedUrls.length > 0) {
                        if (confirm(`Deseja adicionar ${importedUrls.length} URL(s) importada(s)?`)) {
                            urls = [...urls, ...importedUrls];
                            localStorage.setItem('urls', JSON.stringify(urls));
                            renderUrls();
                            showNotification(`${importedUrls.length} URL(s) importada(s) com sucesso!`, 'is-success');
                        }
                    } else {
                        alert('Nenhuma URL válida foi encontrada no arquivo!');
                    }
                } catch (error) {
                    alert('Erro ao importar arquivo: ' + error.message);
                }
                
                // Limpa o input
                event.target.value = '';
            };
            
            if (file.name.endsWith('.csv')) {
                reader.readAsText(file);
            } else {
                reader.readAsArrayBuffer(file);
            }
        }

        // Download de arquivo
        function downloadFile(content, filename, mimeType) {
            const blob = new Blob([content], { type: mimeType });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
        }

        // Mostra notificação
        function showNotification(message, type) {
            const notification = document.createElement('div');
            notification.className = `notification ${type}`;
            notification.style.position = 'fixed';
            notification.style.top = '20px';
            notification.style.right = '20px';
            notification.style.zIndex = '9999';
            notification.style.minWidth = '300px';
            notification.innerHTML = `
                <button class="delete" onclick="this.parentElement.remove()"></button>
                ${message}
            `;
            
            document.body.appendChild(notification);
            
            setTimeout(() => {
                notification.remove();
            }, 3000);
        }

        // Inicializa a aplicação
        renderUrls();
    