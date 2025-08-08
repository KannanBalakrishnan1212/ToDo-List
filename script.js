 // Basic Todo app with persistence and filtering
    const storageKey = 'todo-list-v1'
    let todos = JSON.parse(localStorage.getItem(storageKey) || '[]')
    let filter = 'all'

    const listEl = document.getElementById('list')
    const inputEl = document.getElementById('todo-input')
    const addBtn = document.getElementById('add-btn')
    const emptyEl = document.getElementById('empty')
    const filterBtns = document.querySelectorAll('.filter-btn[data-filter]')
    const clearCompletedBtn = document.getElementById('clear-completed')

    function save(){ localStorage.setItem(storageKey, JSON.stringify(todos)) }

    function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7) }

    function render(){
      // filter todos
      const shown = todos.filter(t => filter === 'all' ? true : (filter === 'active' ? !t.done : t.done))
      listEl.innerHTML = ''
      if(shown.length === 0){ emptyEl.hidden = false; return }
      emptyEl.hidden = true

      shown.forEach(todo => {
        const row = document.createElement('div')
        row.className = 'todo' + (todo.done ? ' done' : '')
        row.dataset.id = todo.id

        const cb = document.createElement('input')
        cb.type = 'checkbox'
        cb.checked = todo.done
        cb.addEventListener('change', () => toggleDone(todo.id))

        const title = document.createElement('div')
        title.className = 'title'
        title.tabIndex = 0
        title.textContent = todo.text
        title.addEventListener('dblclick', () => startEdit(todo.id))

        const actions = document.createElement('div')
        actions.className = 'actions'

        const editBtn = document.createElement('button')
        editBtn.className = 'action-btn edit'
        editBtn.title = 'Edit'
        editBtn.innerText = '✎'
        editBtn.addEventListener('click', () => startEdit(todo.id))

        const delBtn = document.createElement('button')
        delBtn.className = 'action-btn del'
        delBtn.title = 'Delete'
        delBtn.innerText = '🗑'
        delBtn.addEventListener('click', () => removeTodo(todo.id))

        actions.appendChild(editBtn)
        actions.appendChild(delBtn)

        row.appendChild(cb)
        row.appendChild(title)
        row.appendChild(actions)
        listEl.appendChild(row)
      })
    }

    function addTodo(text){
      const trimmed = text.trim()
      if(!trimmed) return
      todos.unshift({id: uid(), text: trimmed, done: false})
      save(); render(); inputEl.value = ''
    }

    function toggleDone(id){
      const t = todos.find(x=>x.id===id); if(!t) return
      t.done = !t.done; save(); render()
    }

    function removeTodo(id){
      todos = todos.filter(t=>t.id!==id); save(); render()
    }

    function startEdit(id){
      const row = document.querySelector(`.todo[data-id="${id}"]`)
      if(!row) return
      const title = row.querySelector('.title')
      const original = title.textContent

      // replace with input
      const input = document.createElement('input')
      input.type = 'text'
      input.value = original
      input.className = 'input'

      row.replaceChild(input, title)
      input.focus(); input.select()

      function finish(saveEdit){
        if(saveEdit){
          const val = input.value.trim()
          if(val){
            const t = todos.find(x=>x.id===id); if(t) t.text = val
          }
        }
        save(); render();
      }

      input.addEventListener('keydown', (e)=>{
        if(e.key === 'Enter'){ finish(true) }
        if(e.key === 'Escape'){ finish(false) }
      })

      // blur saves
      input.addEventListener('blur', ()=> finish(true))
    }

    function removeCompleted(){
      todos = todos.filter(t => !t.done); save(); render()
    }

    // wire UI
    addBtn.addEventListener('click', ()=> addTodo(inputEl.value))
    inputEl.addEventListener('keydown', (e)=>{ if(e.key === 'Enter') addTodo(inputEl.value) })

    filterBtns.forEach(btn=>{
      btn.addEventListener('click', ()=>{
        filterBtns.forEach(b=>b.classList.remove('active'))
        btn.classList.add('active')
        filter = btn.dataset.filter
        render()
      })
    })

    clearCompletedBtn.addEventListener('click', removeCompleted)

    // initial render
    render()

    // accessibility: keyboard shortcuts
    window.addEventListener('keydown', (e)=>{
      if(e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return
      // n to focus add input
      if(e.key.toLowerCase() === 'n') { e.preventDefault(); inputEl.focus() }
      // / to focus search-ish
      if(e.key === '/') { e.preventDefault(); inputEl.focus() }
    })