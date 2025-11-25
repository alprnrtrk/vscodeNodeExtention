(function () {
  const canvas = document.getElementById('canvas');
  const connectionLayer = document.getElementById('connection-layer');
  const addButton = document.getElementById('add-function');
  const duplicateButton = document.getElementById('duplicate-selection');
  const clearButton = document.getElementById('clear-canvas');
  const inspector = document.getElementById('inspector-content');

  /** @type {Record<string, {id: string, title: string, x: number, y: number, inputs: string[], outputs: string[]}>} */
  let nodes = {};
  /** @type {Array<{from: string, to: string}>} */
  let connections = [];
  /** @type {string | null} */
  let selectedNodeId = null;
  /** @type {string | null} */
  let pendingConnectionFrom = null;

  function createBubbleData(title, x = 100, y = 100) {
    const id = crypto.randomUUID();
    nodes[id] = {
      id,
      title,
      x,
      y,
      inputs: ['Exec', 'Value'],
      outputs: ['Exec']
    };
    render();
    selectNode(id);
  }

  function selectNode(id) {
    selectedNodeId = id;
    const node = nodes[id];
    if (!node) {
      inspector.textContent = 'Select a bubble to edit its title and ports.';
      return;
    }

    inspector.innerHTML = '';
    const titleInput = document.createElement('input');
    titleInput.value = node.title;
    titleInput.addEventListener('input', () => {
      node.title = titleInput.value || 'Untitled Bubble';
      render();
    });

    inspector.appendChild(labelWrap('Title', titleInput));

    const inputs = document.createElement('textarea');
    inputs.value = node.inputs.join('\n');
    inputs.addEventListener('input', () => {
      node.inputs = sanitizeList(inputs.value);
      render();
    });
    inspector.appendChild(labelWrap('Inputs (one per line)', inputs));

    const outputs = document.createElement('textarea');
    outputs.value = node.outputs.join('\n');
    outputs.addEventListener('input', () => {
      node.outputs = sanitizeList(outputs.value);
      render();
    });
    inspector.appendChild(labelWrap('Outputs (one per line)', outputs));
  }

  function sanitizeList(text) {
    return text
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function labelWrap(labelText, element) {
    const wrapper = document.createElement('label');
    wrapper.className = 'field';
    const label = document.createElement('div');
    label.textContent = labelText;
    wrapper.appendChild(label);
    wrapper.appendChild(element);
    return wrapper;
  }

  function render() {
    canvas.innerHTML = '';
    connectionLayer.innerHTML = '';

    Object.values(nodes).forEach((node) => {
      const el = document.createElement('div');
      el.className = 'bubble';
      el.style.left = `${node.x}px`;
      el.style.top = `${node.y}px`;
      el.dataset.nodeId = node.id;

      const header = document.createElement('div');
      header.className = 'bubble-header';
      header.textContent = node.title;
      el.appendChild(header);

      const ports = document.createElement('div');
      ports.className = 'ports';

      const inputs = document.createElement('div');
      inputs.className = 'port-column';
      node.inputs.forEach((input) => {
        const port = document.createElement('button');
        port.className = 'port input';
        port.textContent = input;
        port.addEventListener('click', (event) => {
          event.stopPropagation();
          if (pendingConnectionFrom) {
            addConnection(pendingConnectionFrom, `${node.id}:${input}`);
            pendingConnectionFrom = null;
            render();
          }
        });
        inputs.appendChild(port);
      });

      const outputs = document.createElement('div');
      outputs.className = 'port-column';
      node.outputs.forEach((output) => {
        const port = document.createElement('button');
        port.className = 'port output';
        port.textContent = output;
        port.addEventListener('click', (event) => {
          event.stopPropagation();
          pendingConnectionFrom = `${node.id}:${output}`;
        });
        outputs.appendChild(port);
      });

      ports.appendChild(inputs);
      ports.appendChild(outputs);
      el.appendChild(ports);

      el.addEventListener('click', () => selectNode(node.id));
      makeDraggable(el, node);
      canvas.appendChild(el);
    });

    connections.forEach(({ from, to }) => {
      const [fromId] = from.split(':');
      const [toId] = to.split(':');
      const fromEl = canvas.querySelector(`[data-node-id="${fromId}"]`);
      const toEl = canvas.querySelector(`[data-node-id="${toId}"]`);
      if (!fromEl || !toEl) {
        return;
      }
      const fromRect = fromEl.getBoundingClientRect();
      const toRect = toEl.getBoundingClientRect();
      const canvasRect = canvas.getBoundingClientRect();

      const startX = fromRect.right - canvasRect.left;
      const startY = fromRect.top + fromRect.height / 2 - canvasRect.top;
      const endX = toRect.left - canvasRect.left;
      const endY = toRect.top + toRect.height / 2 - canvasRect.top;

      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      const dx = (endX - startX) * 0.5;
      path.setAttribute(
        'd',
        `M ${startX} ${startY} C ${startX + dx} ${startY} ${endX - dx} ${endY} ${endX} ${endY}`
      );
      path.classList.add('connection');
      connectionLayer.appendChild(path);
    });
  }

  function addConnection(from, to) {
    if (connections.some((c) => c.from === from && c.to === to)) {
      return;
    }
    connections.push({ from, to });
  }

  function makeDraggable(element, node) {
    let dragging = false;
    let offsetX = 0;
    let offsetY = 0;

    element.addEventListener('mousedown', (event) => {
      dragging = true;
      offsetX = event.clientX - node.x;
      offsetY = event.clientY - node.y;
      element.classList.add('dragging');
    });

    window.addEventListener('mousemove', (event) => {
      if (!dragging) return;
      node.x = event.clientX - offsetX;
      node.y = event.clientY - offsetY;
      render();
    });

    window.addEventListener('mouseup', () => {
      dragging = false;
      element.classList.remove('dragging');
    });
  }

  addButton?.addEventListener('click', () => {
    createBubbleData(`Function ${Object.keys(nodes).length + 1}`, 160 + Math.random() * 120, 120 + Math.random() * 120);
  });

  duplicateButton?.addEventListener('click', () => {
    if (!selectedNodeId) return;
    const base = nodes[selectedNodeId];
    createBubbleData(`${base.title} Copy`, base.x + 40, base.y + 40);
  });

  clearButton?.addEventListener('click', () => {
    nodes = {};
    connections = [];
    pendingConnectionFrom = null;
    selectedNodeId = null;
    render();
    selectNode(null);
  });

  createBubbleData('Start', 80, 120);
  createBubbleData('Spawn Actor', 320, 140);
  addConnection(`${Object.keys(nodes)[0]}:Exec`, `${Object.keys(nodes)[1]}:Exec`);
})();
