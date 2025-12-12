import { Grid, PixelType, GRID_SIZE } from '../core/grid.js';
// Load a target from a binary 2D array
export function loadFromBinaryArray(data) {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    for (let y = 0; y < Math.min(data.length, GRID_SIZE); y++) {
        for (let x = 0; x < Math.min(data[y]?.length || 0, GRID_SIZE); x++) {
            if (data[y][x] === 1) {
                grid.setPixel(x, y, PixelType.Stem);
            }
        }
    }
    return grid;
}
// Load a target from a string representation
// '.' = empty, '#' = filled
export function loadFromString(str) {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const lines = str.trim().split('\n');
    for (let y = 0; y < Math.min(lines.length, GRID_SIZE); y++) {
        const line = lines[y];
        for (let x = 0; x < Math.min(line.length, GRID_SIZE); x++) {
            if (line[x] === '#' || line[x] === '*' || line[x] === '|' || line[x] === '@') {
                const type = line[x] === '*'
                    ? PixelType.Leaf
                    : line[x] === '@'
                        ? PixelType.Flower
                        : line[x] === '/'
                            ? PixelType.Branch
                            : PixelType.Stem;
                grid.setPixel(x, y, type);
            }
        }
    }
    return grid;
}
// Load a target from image data (assumes grayscale or will convert)
// Pixels with value > threshold are considered filled
export function loadFromImageData(imageData, threshold = 128) {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    // Calculate scaling factors
    const scaleX = imageData.width / GRID_SIZE;
    const scaleY = imageData.height / GRID_SIZE;
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            // Sample from center of each cell
            const srcX = Math.floor((x + 0.5) * scaleX);
            const srcY = Math.floor((y + 0.5) * scaleY);
            const idx = (srcY * imageData.width + srcX) * 4;
            // Convert to grayscale if needed (simple average)
            const gray = (imageData.data[idx] + imageData.data[idx + 1] + imageData.data[idx + 2]) / 3;
            // Invert: dark pixels become filled (assuming plant is dark on light background)
            if (gray < threshold) {
                grid.setPixel(x, y, PixelType.Stem);
            }
        }
    }
    return grid;
}
// Create a custom target using a drawing function
export function createCustomTarget(drawFn) {
    const grid = new Grid(GRID_SIZE, GRID_SIZE);
    const setPixel = (x, y, type = PixelType.Stem) => {
        grid.setPixel(Math.round(x), Math.round(y), type);
    };
    drawFn(grid, setPixel);
    return grid;
}
// Export target to JSON
export function targetToJSON(grid) {
    const pixels = [];
    for (let y = 0; y < grid.height; y++) {
        pixels[y] = [];
        for (let x = 0; x < grid.width; x++) {
            pixels[y][x] = grid.getPixel(x, y);
        }
    }
    return {
        width: grid.width,
        height: grid.height,
        pixels,
    };
}
// Load target from JSON
export function targetFromJSON(json) {
    const grid = new Grid(json.width, json.height);
    for (let y = 0; y < Math.min(json.pixels.length, grid.height); y++) {
        for (let x = 0; x < Math.min(json.pixels[y]?.length || 0, grid.width); x++) {
            const pixelType = json.pixels[y][x];
            if (pixelType !== PixelType.Empty) {
                grid.setPixel(x, y, pixelType);
            }
        }
    }
    return grid;
}
//# sourceMappingURL=loader.js.map