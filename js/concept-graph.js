/**
 * NeuroRead Interactive Concept Knowledge Graph
 * Visualizes relational concepts and structural hierarchy using canvas-based force layout.
 */

export class ConceptGraph {
  constructor(canvasElement, options = {}) {
    this.canvas = canvasElement;
    this.ctx = canvasElement.getContext('2d');
    this.nodes = [];
    this.links = [];
    this.draggedNode = null;
    this.hoveredNode = null;
    this.onNodeClick = options.onNodeClick || (() => {});
    this.animId = null;

    this.initEvents();
    this.resize();
  }

  resize() {
    if (!this.canvas) return;
    const rect = this.canvas.getBoundingClientRect();
    this.width = rect.width || 400;
    this.height = rect.height || 300;
    this.canvas.width = this.width * window.devicePixelRatio;
    this.canvas.height = this.height * window.devicePixelRatio;
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
  }

  setData(terms, chunks) {
    this.resize();
    if (!terms || terms.length === 0) {
      this.nodes = [];
      this.links = [];
      this.render();
      return;
    }

    const centerX = this.width / 2;
    const centerY = this.height / 2;
    const radius = Math.min(centerX, centerY) * 0.65;

    // Build nodes
    this.nodes = terms.map((t, i) => {
      const angle = (i / terms.length) * 2 * Math.PI;
      return {
        id: t.term,
        label: t.term,
        definition: t.definition,
        x: centerX + radius * Math.cos(angle) + (Math.random() - 0.5) * 20,
        y: centerY + radius * Math.sin(angle) + (Math.random() - 0.5) * 20,
        vx: 0,
        vy: 0,
        radius: 28,
        color: '#C05621'
      };
    });

    // Central Topic Node
    const centerNode = {
      id: 'Core Concept',
      label: 'Main Theme',
      definition: 'Primary subject matter of the active document',
      x: centerX,
      y: centerY,
      vx: 0,
      vy: 0,
      radius: 34,
      color: '#2563EB'
    };
    this.nodes.push(centerNode);

    // Build links from outer nodes to center node
    this.links = this.nodes
      .filter(n => n.id !== 'Core Concept')
      .map(n => ({ source: centerNode, target: n }));

    this.startSimulation();
  }

  startSimulation() {
    if (this.animId) cancelAnimationFrame(this.animId);

    let iterations = 0;
    const tick = () => {
      this.updatePhysics();
      this.render();
      iterations++;
      if (iterations < 120 || this.draggedNode) {
        this.animId = requestAnimationFrame(tick);
      }
    };
    this.animId = requestAnimationFrame(tick);
  }

  updatePhysics() {
    const k = 0.05; // spring constant
    const repulse = 800; // repulsion constant

    // Repulsion between all nodes
    for (let i = 0; i < this.nodes.length; i++) {
      for (let j = i + 1; j < this.nodes.length; j++) {
        const n1 = this.nodes[i];
        const n2 = this.nodes[j];
        const dx = n2.x - n1.x;
        const dy = n2.y - n1.y;
        const dist = Math.sqrt(dx * dx + dy * dy) || 1;
        if (dist < 180) {
          const force = repulse / (dist * dist);
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;
          if (n1 !== this.draggedNode) { n1.x -= fx; n1.y -= fy; }
          if (n2 !== this.draggedNode) { n2.x += fx; n2.y += fy; }
        }
      }
    }

    // Links attraction
    this.links.forEach(link => {
      const dx = link.target.x - link.source.x;
      const dy = link.target.y - link.source.y;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const targetDist = 95;
      const force = (dist - targetDist) * k;
      const fx = (dx / dist) * force;
      const fy = (dy / dist) * force;

      if (link.source !== this.draggedNode) { link.source.x += fx * 0.5; link.source.y += fy * 0.5; }
      if (link.target !== this.draggedNode) { link.target.x -= fx * 0.5; link.target.y -= fy * 0.5; }
    });

    // Boundary constraints
    this.nodes.forEach(n => {
      if (n === this.draggedNode) return;
      n.x = Math.max(n.radius + 10, Math.min(this.width - n.radius - 10, n.x));
      n.y = Math.max(n.radius + 10, Math.min(this.height - n.radius - 10, n.y));
    });
  }

  render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    if (this.nodes.length === 0) {
      ctx.fillStyle = '#8F8375';
      ctx.font = '14px Lexend, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Select or load a passage to generate concept graph', this.width / 2, this.height / 2);
      return;
    }

    // Draw links
    ctx.strokeStyle = '#D6C6A7';
    ctx.lineWidth = 1.5;
    this.links.forEach(link => {
      ctx.beginPath();
      ctx.moveTo(link.source.x, link.source.y);
      ctx.lineTo(link.target.x, link.target.y);
      ctx.stroke();
    });

    // Draw nodes
    this.nodes.forEach(node => {
      const isHovered = (this.hoveredNode === node);
      ctx.save();
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius + (isHovered ? 4 : 0), 0, Math.PI * 2);
      ctx.fillStyle = node.color;
      ctx.shadowColor = 'rgba(0,0,0,0.2)';
      ctx.shadowBlur = isHovered ? 12 : 5;
      ctx.fill();

      // Border ring
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.restore();

      // Text label
      ctx.fillStyle = '#FFFFFF';
      ctx.font = 'bold 11px Lexend, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      const words = node.label.split(' ');
      if (words.length > 1) {
        ctx.fillText(words[0], node.x, node.y - 6);
        ctx.fillText(words.slice(1).join(' '), node.x, node.y + 7);
      } else {
        ctx.fillText(node.label, node.x, node.y);
      }
    });

    // Hover tooltip
    if (this.hoveredNode && this.hoveredNode.definition) {
      ctx.save();
      ctx.font = '12px Lexend, sans-serif';
      const text = this.hoveredNode.definition;
      const padding = 8;
      const metrics = ctx.measureText(text);
      const boxW = Math.min(260, metrics.width + padding * 2);
      const boxH = 46;
      const boxX = Math.max(10, Math.min(this.width - boxW - 10, this.hoveredNode.x - boxW / 2));
      const boxY = Math.max(10, this.hoveredNode.y - this.hoveredNode.radius - boxH - 8);

      ctx.fillStyle = 'rgba(26, 22, 18, 0.9)';
      ctx.beginPath();
      ctx.roundRect(boxX, boxY, boxW, boxH, 6);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(this.hoveredNode.label, boxX + padding, boxY + 6);
      ctx.fillStyle = '#D6C6A7';
      ctx.font = '10px Lexend, sans-serif';
      ctx.fillText(text.slice(0, 42) + '...', boxX + padding, boxY + 24);
      ctx.restore();
    }
  }

  initEvents() {
    const getPos = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    };

    const findNode = (pos) => {
      return this.nodes.find(n => {
        const dx = n.x - pos.x;
        const dy = n.y - pos.y;
        return Math.sqrt(dx * dx + dy * dy) <= n.radius + 5;
      });
    };

    this.canvas.addEventListener('mousedown', (e) => {
      const pos = getPos(e);
      const node = findNode(pos);
      if (node) {
        this.draggedNode = node;
        this.startSimulation();
      }
    });

    window.addEventListener('mousemove', (e) => {
      const pos = getPos(e);
      if (this.draggedNode) {
        this.draggedNode.x = pos.x;
        this.draggedNode.y = pos.y;
      } else {
        const node = findNode(pos);
        if (node !== this.hoveredNode) {
          this.hoveredNode = node;
          this.render();
        }
      }
    });

    window.addEventListener('mouseup', () => {
      if (this.draggedNode) {
        this.draggedNode = null;
      }
    });

    this.canvas.addEventListener('click', (e) => {
      const pos = getPos(e);
      const node = findNode(pos);
      if (node) {
        this.onNodeClick(node);
      }
    });
  }
}
