import { PixelType, PIXEL_COLORS, GRID_SIZE } from '../core/grid.js';
export const DEFAULT_RENDERER_CONFIG = {
    pixelSize: 12,
    showGrid: false,
    gridColor: '#333344',
    backgroundColor: '#1a1a2e',
    showMeristems: false,
    meristemColor: '#ffff00',
    highlightOverlap: false,
    overlapColor: '#00ff00',
};
export class Renderer {
    constructor(canvas, config = {}) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.config = { ...DEFAULT_RENDERER_CONFIG, ...config };
        // Set canvas size
        this.resize();
    }
    // Resize canvas based on pixel size
    resize() {
        this.canvas.width = GRID_SIZE * this.config.pixelSize;
        this.canvas.height = GRID_SIZE * this.config.pixelSize;
    }
    // Update configuration
    setConfig(config) {
        this.config = { ...this.config, ...config };
        this.resize();
    }
    // Clear the canvas
    clear() {
        this.ctx.fillStyle = this.config.backgroundColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }
    // Draw grid lines
    drawGridLines() {
        if (!this.config.showGrid)
            return;
        this.ctx.strokeStyle = this.config.gridColor;
        this.ctx.lineWidth = 0.5;
        for (let x = 0; x <= GRID_SIZE; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.config.pixelSize, 0);
            this.ctx.lineTo(x * this.config.pixelSize, this.canvas.height);
            this.ctx.stroke();
        }
        for (let y = 0; y <= GRID_SIZE; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.config.pixelSize);
            this.ctx.lineTo(this.canvas.width, y * this.config.pixelSize);
            this.ctx.stroke();
        }
    }
    // Draw a single pixel
    drawPixel(x, y, color) {
        const px = x * this.config.pixelSize;
        const py = y * this.config.pixelSize;
        this.ctx.fillStyle = color;
        this.ctx.fillRect(px, py, this.config.pixelSize, this.config.pixelSize);
    }
    // Render a grid
    renderGrid(grid) {
        for (let y = 0; y < grid.height; y++) {
            for (let x = 0; x < grid.width; x++) {
                const pixel = grid.getPixel(x, y);
                if (pixel !== PixelType.Empty) {
                    this.drawPixel(x, y, PIXEL_COLORS[pixel]);
                }
            }
        }
    }
    // Render meristems as direction indicators
    renderMeristems(meristems) {
        if (!this.config.showMeristems)
            return;
        const ps = this.config.pixelSize;
        for (const m of meristems) {
            if (!m.active)
                continue;
            const cx = (m.x + 0.5) * ps;
            const cy = (m.y + 0.5) * ps;
            // Draw meristem as a small circle with direction arrow
            this.ctx.fillStyle = this.config.meristemColor;
            this.ctx.beginPath();
            this.ctx.arc(cx, cy, ps / 4, 0, Math.PI * 2);
            this.ctx.fill();
            // Draw direction arrow
            this.ctx.strokeStyle = this.config.meristemColor;
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.moveTo(cx, cy);
            this.ctx.lineTo(cx + m.dx * ps * 0.8, cy + m.dy * ps * 0.8);
            this.ctx.stroke();
        }
    }
    // Render with overlap highlighting (plant vs target)
    renderWithOverlap(plant, target) {
        const plantPixels = plant.getNonEmptyPixels();
        const targetPixels = target.getNonEmptyPixels();
        for (let y = 0; y < GRID_SIZE; y++) {
            for (let x = 0; x < GRID_SIZE; x++) {
                const key = `${x},${y}`;
                const inPlant = plantPixels.has(key);
                const inTarget = targetPixels.has(key);
                let color;
                if (inPlant && inTarget) {
                    // Overlap - good
                    color = this.config.highlightOverlap ? this.config.overlapColor : PIXEL_COLORS[plant.getPixel(x, y)];
                }
                else if (inPlant) {
                    // Plant only - might be okay or bad depending on target
                    color = PIXEL_COLORS[plant.getPixel(x, y)];
                }
                else if (inTarget) {
                    // Target only - shows what's missing (render dimmed)
                    color = '#444466';
                }
                else {
                    continue; // Empty in both
                }
                this.drawPixel(x, y, color);
            }
        }
    }
    // Full render of a plant
    render(grid, meristems, target) {
        this.clear();
        if (target && this.config.highlightOverlap) {
            this.renderWithOverlap(grid, target);
        }
        else {
            // Render target first (dimmed) if provided
            if (target) {
                this.ctx.globalAlpha = 0.3;
                this.renderGrid(target);
                this.ctx.globalAlpha = 1.0;
            }
            this.renderGrid(grid);
        }
        if (meristems) {
            this.renderMeristems(meristems);
        }
        this.drawGridLines();
    }
    // Create a data URL of the current canvas
    toDataURL() {
        return this.canvas.toDataURL('image/png');
    }
    // Get pixel size
    getPixelSize() {
        return this.config.pixelSize;
    }
    // Get canvas element
    getCanvas() {
        return this.canvas;
    }
}
// Create a standalone renderer for offscreen rendering
export function createOffscreenRenderer(config = {}) {
    const canvas = document.createElement('canvas');
    return new Renderer(canvas, config);
}
// Render a grid to a new canvas and return data URL
export function renderToDataURL(grid, config = {}) {
    const renderer = createOffscreenRenderer(config);
    renderer.render(grid);
    return renderer.toDataURL();
}
//# sourceMappingURL=renderer.js.map