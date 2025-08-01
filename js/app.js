// 待办事项应用主逻辑
class TodoApp {
    constructor() {
        // 页面加载时从LocalStorage读取数据
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderTodos();
        this.updateTodoCount();
    }

    bindEvents() {
        // 表单提交事件 - 添加待办事项
        const todoForm = document.getElementById('todoForm');
        todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // 过滤器按钮事件
        const filterBtns = document.querySelectorAll('.filter-btn');
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // 清除已完成按钮事件
        const clearCompletedBtn = document.getElementById('clearCompleted');
        clearCompletedBtn.addEventListener('click', () => {
            this.clearCompleted();
        });

        // 清除全部按钮事件
        const clearAllBtn = document.getElementById('clearAll');
        clearAllBtn.addEventListener('click', () => {
            this.clearAll();
        });
    }

    // 从LocalStorage加载数据
    loadTodos() {
        try {
            const storedTodos = localStorage.getItem('todos');
            return storedTodos ? JSON.parse(storedTodos) : [];
        } catch (error) {
            console.error('加载待办事项数据失败:', error);
            return [];
        }
    }

    // 保存数据到LocalStorage
    saveTodos() {
        try {
            localStorage.setItem('todos', JSON.stringify(this.todos));
        } catch (error) {
            console.error('保存待办事项数据失败:', error);
        }
    }

    // 添加待办事项功能
    addTodo() {
        const input = document.getElementById('todoInput');
        const text = input.value.trim();
        
        if (text) {
            // 创建新的待办事项对象
            const todo = {
                id: Date.now(),
                text: text,
                completed: false,
                createdAt: new Date().toISOString()
            };
            
            // 添加到数组开头
            this.todos.unshift(todo);
            
            // 同步更新LocalStorage
            this.saveTodos();
            
            // 重新渲染列表
            this.renderTodos();
            
            // 更新计数
            this.updateTodoCount();
            
            // 清空输入框
            input.value = '';
            
            // 让输入框重新获得焦点
            input.focus();
        }
    }

    // 标记完成/取消完成功能
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            
            // 同步更新LocalStorage
            this.saveTodos();
            
            this.renderTodos();
            this.updateTodoCount();
        }
    }

    // 删除待办事项功能
    deleteTodo(id) {
        this.todos = this.todos.filter(t => t.id !== id);
        
        // 同步更新LocalStorage
        this.saveTodos();
        
        this.renderTodos();
        this.updateTodoCount();
    }

    // 设置过滤条件
    setFilter(filter) {
        this.currentFilter = filter;
        
        // 更新按钮状态
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        
        this.renderTodos();
    }

    // 清除已完成功能
    clearCompleted() {
        if (this.todos.some(t => t.completed)) {
            if (confirm('确定要清除所有已完成的待办事项吗？')) {
                this.todos = this.todos.filter(t => !t.completed);
                
                // 同步更新LocalStorage
                this.saveTodos();
                
                this.renderTodos();
                this.updateTodoCount();
            }
        } else {
            alert('没有已完成的待办事项');
        }
    }

    // 清除全部功能
    clearAll() {
        if (this.todos.length > 0) {
            if (confirm('确定要清除所有待办事项吗？此操作不可恢复！')) {
                this.todos = [];
                
                // 同步更新LocalStorage
                this.saveTodos();
                
                this.renderTodos();
                this.updateTodoCount();
            }
        } else {
            alert('没有待办事项');
        }
    }

    // 根据过滤条件获取待办事项
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    renderTodos() {
        const todoList = document.getElementById('todoList');
        const filteredTodos = this.getFilteredTodos();
        
        todoList.innerHTML = '';
        
        if (filteredTodos.length === 0) {
            const emptyMessage = document.createElement('li');
            emptyMessage.className = 'empty-message';
            emptyMessage.textContent = this.getEmptyMessage();
            todoList.appendChild(emptyMessage);
            return;
        }
        
        filteredTodos.forEach(todo => {
            const todoItem = this.createTodoElement(todo);
            todoList.appendChild(todoItem);
        });
    }

    createTodoElement(todo) {
        const li = document.createElement('li');
        // 根据完成状态添加completed类
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <span class="todo-text">${this.escapeHtml(todo.text)}</span>
            <div class="todo-actions">
                <button class="todo-complete-btn" title="${todo.completed ? '取消完成' : '标记完成'}">
                    ${todo.completed ? '✓' : '○'}
                </button>
                <button class="todo-delete-btn" title="删除">×</button>
            </div>
        `;
        
        // 绑定完成按钮事件
        const completeBtn = li.querySelector('.todo-complete-btn');
        completeBtn.addEventListener('click', () => {
            this.toggleTodo(todo.id);
        });
        
        // 绑定删除按钮事件
        const deleteBtn = li.querySelector('.todo-delete-btn');
        deleteBtn.addEventListener('click', () => {
            this.deleteTodo(todo.id);
        });
        
        return li;
    }

    getEmptyMessage() {
        switch (this.currentFilter) {
            case 'active':
                return '没有未完成的待办事项';
            case 'completed':
                return '没有已完成的待办事项';
            default:
                return '没有待办事项，添加一个吧！';
        }
    }

    updateTodoCount() {
        const activeCount = this.todos.filter(t => !t.completed).length;
        const completedCount = this.todos.filter(t => t.completed).length;
        const totalCount = this.todos.length;
        
        let countText = '';
        if (totalCount === 0) {
            countText = '0 项待办';
        } else if (activeCount === 0) {
            countText = '全部完成！';
        } else {
            countText = `${activeCount} 项待办`;
        }
        
        document.getElementById('todoCount').textContent = countText;
        
        // 更新清除按钮的显示状态
        this.updateClearButtons(completedCount, totalCount);
    }

    // 更新清除按钮的显示状态
    updateClearButtons(completedCount, totalCount) {
        const clearCompletedBtn = document.getElementById('clearCompleted');
        const clearAllBtn = document.getElementById('clearAll');
        
        // 清除已完成按钮 - 只有在有已完成项目时显示
        if (clearCompletedBtn) {
            clearCompletedBtn.style.display = completedCount > 0 ? 'inline-block' : 'none';
        }
        
        // 清除全部按钮 - 只有在有项目时显示
        if (clearAllBtn) {
            clearAllBtn.style.display = totalCount > 0 ? 'inline-block' : 'none';
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// 应用启动
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
}); 