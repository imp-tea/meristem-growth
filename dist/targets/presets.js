import { Grid, PixelType, GRID_SIZE } from '../core/grid.js';
// Draw a filled circle
function fillCircle(grid, cx, cy, radius, type) {
    for (let y = cy - radius; y <= cy + radius; y++) {
        for (let x = cx - radius; x <= cx + radius; x++) {
            const dx = x - cx;
            const dy = y - cy;
            if (dx * dx + dy * dy <= radius * radius) {
                grid.setPixel(Math.round(x), Math.round(y), type);
            }
        }
    }
}
// Draw a line
function drawLine(grid, x0, y0, x1, y1, type) {
    const dx = Math.abs(x1 - x0);
    const dy = Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1;
    const sy = y0 < y1 ? 1 : -1;
    let err = dx - dy;
    let x = x0;
    let y = y0;
    while (true) {
        grid.setPixel(x, y, type);
        if (x === x1 && y === y1)
            break;
        const e2 = 2 * err;
        if (e2 > -dy) {
            err -= dy;
            x += sx;
        }
        if (e2 < dx) {
            err += dx;
            y += sy;
        }
    }
}
// Create a tall tree target
function createTallTree() {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const centerX = Math.floor(GRID_SIZE / 2);
    // Draw trunk (tall and thin)
    for (let y = GRID_SIZE - 1; y >= 8; y--) {
        grid.setPixel(centerX, y, PixelType.Stem);
    }
    // Draw canopy (round top)
    fillCircle(grid, centerX, 10, 6, PixelType.Leaf);
    return grid;
}
// Create a bushy shrub target
function createBushyShrub() {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const centerX = Math.floor(GRID_SIZE / 2);
    // Short trunk
    for (let y = GRID_SIZE - 1; y >= GRID_SIZE - 6; y--) {
        grid.setPixel(centerX, y, PixelType.Stem);
    }
    // Multiple overlapping leaf circles (bushy)
    fillCircle(grid, centerX - 4, GRID_SIZE - 10, 5, PixelType.Leaf);
    fillCircle(grid, centerX + 4, GRID_SIZE - 10, 5, PixelType.Leaf);
    fillCircle(grid, centerX, GRID_SIZE - 8, 6, PixelType.Leaf);
    fillCircle(grid, centerX - 2, GRID_SIZE - 14, 4, PixelType.Leaf);
    fillCircle(grid, centerX + 2, GRID_SIZE - 14, 4, PixelType.Leaf);
    return grid;
}
// Create a vine target (climbing pattern)
function createVine() {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const centerX = Math.floor(GRID_SIZE / 2);
    // Sinusoidal climbing vine
    let x = centerX;
    for (let y = GRID_SIZE - 1; y >= 2; y--) {
        // Sine wave offset
        const offset = Math.sin((GRID_SIZE - 1 - y) * 0.3) * 3;
        x = Math.round(centerX + offset);
        grid.setPixel(x, y, PixelType.Stem);
        // Add leaves periodically
        if (y % 4 === 0) {
            const leafOffset = offset > 0 ? -1 : 1;
            grid.setPixel(x + leafOffset, y, PixelType.Leaf);
            if (grid.isInBounds(x + leafOffset * 2, y - 1)) {
                grid.setPixel(x + leafOffset * 2, y - 1, PixelType.Leaf);
            }
        }
    }
    return grid;
}
// Create a flower target
function createFlower() {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const centerX = Math.floor(GRID_SIZE / 2);
    // Stem
    for (let y = GRID_SIZE - 1; y >= 12; y--) {
        grid.setPixel(centerX, y, PixelType.Stem);
    }
    // Add a couple leaves on stem
    grid.setPixel(centerX - 1, GRID_SIZE - 8, PixelType.Leaf);
    grid.setPixel(centerX - 2, GRID_SIZE - 9, PixelType.Leaf);
    grid.setPixel(centerX + 1, GRID_SIZE - 12, PixelType.Leaf);
    grid.setPixel(centerX + 2, GRID_SIZE - 13, PixelType.Leaf);
    // Flower petals (5 petals around center)
    const flowerY = 10;
    const petalRadius = 3;
    const petalDistance = 4;
    // Center
    fillCircle(grid, centerX, flowerY, 2, PixelType.Flower);
    // Petals
    const angles = [0, (2 * Math.PI) / 5, (4 * Math.PI) / 5, (6 * Math.PI) / 5, (8 * Math.PI) / 5];
    for (const angle of angles) {
        const px = centerX + Math.round(Math.cos(angle) * petalDistance);
        const py = flowerY + Math.round(Math.sin(angle) * petalDistance);
        fillCircle(grid, px, py, petalRadius, PixelType.Flower);
    }
    return grid;
}
// Create a pine tree target
function createPineTree() {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const centerX = Math.floor(GRID_SIZE / 2);
    // Trunk
    for (let y = GRID_SIZE - 1; y >= GRID_SIZE - 8; y--) {
        grid.setPixel(centerX, y, PixelType.Stem);
    }
    // Triangle canopy (layered)
    const layers = [
        { y: GRID_SIZE - 8, halfWidth: 8 },
        { y: GRID_SIZE - 12, halfWidth: 6 },
        { y: GRID_SIZE - 16, halfWidth: 4 },
        { y: GRID_SIZE - 19, halfWidth: 2 },
    ];
    for (const layer of layers) {
        for (let dy = 0; dy < 5; dy++) {
            const rowY = layer.y - dy;
            if (rowY < 0)
                continue;
            const width = Math.max(1, layer.halfWidth - dy);
            for (let dx = -width; dx <= width; dx++) {
                const px = centerX + dx;
                if (grid.isInBounds(px, rowY)) {
                    grid.setPixel(px, rowY, PixelType.Leaf);
                }
            }
        }
    }
    return grid;
}
// Create a bonsai tree target
function createBonsai() {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const centerX = Math.floor(GRID_SIZE / 2);
    // Curved trunk
    let x = centerX;
    for (let y = GRID_SIZE - 1; y >= GRID_SIZE - 12; y--) {
        grid.setPixel(x, y, PixelType.Stem);
        if (y === GRID_SIZE - 4 || y === GRID_SIZE - 8) {
            x += 1;
            grid.setPixel(x, y, PixelType.Stem);
        }
    }
    // Main branch going left
    const branchStartY = GRID_SIZE - 10;
    for (let i = 0; i < 6; i++) {
        grid.setPixel(x - i, branchStartY - Math.floor(i / 2), PixelType.Branch);
    }
    // Leaf clusters
    fillCircle(grid, x - 5, branchStartY - 3, 3, PixelType.Leaf);
    fillCircle(grid, x + 2, GRID_SIZE - 14, 4, PixelType.Leaf);
    fillCircle(grid, x - 1, GRID_SIZE - 16, 3, PixelType.Leaf);
    return grid;
}
// Get a preset target by name
export function getPreset(name) {
    switch (name) {
        case 'tall_tree':
            return createTallTree();
        case 'bushy_shrub':
            return createBushyShrub();
        case 'vine':
            return createVine();
        case 'flower':
            return createFlower();
        case 'pine_tree':
            return createPineTree();
        case 'bonsai':
            return createBonsai();
        default:
            throw new Error(`Unknown preset: ${name}`);
    }
}
// Get all preset names
export function getAllPresetNames() {
    return ['tall_tree', 'bushy_shrub', 'vine', 'flower', 'pine_tree', 'bonsai'];
}
// Get preset descriptions
export function getPresetDescription(name) {
    const descriptions = {
        tall_tree: 'A tall tree with a thin trunk and round canopy',
        bushy_shrub: 'A short, wide shrub with dense foliage',
        vine: 'A climbing vine with periodic leaves',
        flower: 'A flowering plant with petals',
        pine_tree: 'A conifer with triangular layered canopy',
        bonsai: 'A miniature tree with artistic branch structure',
    };
    return descriptions[name];
}
//# sourceMappingURL=presets.js.map