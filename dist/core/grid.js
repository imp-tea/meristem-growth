// Pixel types for the grid
export var PixelType;
(function (PixelType) {
    PixelType[PixelType["Empty"] = 0] = "Empty";
    PixelType[PixelType["Stem"] = 1] = "Stem";
    PixelType[PixelType["Branch"] = 2] = "Branch";
    PixelType[PixelType["Leaf"] = 3] = "Leaf";
    PixelType[PixelType["Flower"] = 4] = "Flower";
})(PixelType || (PixelType = {}));
// Colors for rendering each pixel type
export const PIXEL_COLORS = {
    [PixelType.Empty]: '#1a1a2e',
    [PixelType.Stem]: '#2d5a27',
    [PixelType.Branch]: '#4a7c43',
    [PixelType.Leaf]: '#7cb342',
    [PixelType.Flower]: '#e91e63',
};
export const GRID_SIZE = 32;
export class Grid {
    constructor(width = GRID_SIZE, height = GRID_SIZE) {
        this.width = width;
        this.height = height;
        this.pixels = this.createEmptyGrid();
    }
    createEmptyGrid() {
        const grid = [];
        for (let y = 0; y < this.height; y++) {
            grid[y] = [];
            for (let x = 0; x < this.width; x++) {
                grid[y][x] = PixelType.Empty;
            }
        }
        return grid;
    }
    clear() {
        this.pixels = this.createEmptyGrid();
    }
    getPixel(x, y) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return PixelType.Empty;
        }
        return this.pixels[y][x];
    }
    setPixel(x, y, type) {
        if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
            return false;
        }
        this.pixels[y][x] = type;
        return true;
    }
    isInBounds(x, y) {
        return x >= 0 && x < this.width && y >= 0 && y < this.height;
    }
    isEmpty(x, y) {
        return this.getPixel(x, y) === PixelType.Empty;
    }
    // Get all non-empty pixels as a set of coordinates
    getNonEmptyPixels() {
        const pixels = new Set();
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.pixels[y][x] !== PixelType.Empty) {
                    pixels.add(`${x},${y}`);
                }
            }
        }
        return pixels;
    }
    // Count non-empty pixels
    getPixelCount() {
        let count = 0;
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.pixels[y][x] !== PixelType.Empty) {
                    count++;
                }
            }
        }
        return count;
    }
    // Get bounding box of non-empty pixels
    getBoundingBox() {
        let minX = this.width;
        let maxX = -1;
        let minY = this.height;
        let maxY = -1;
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                if (this.pixels[y][x] !== PixelType.Empty) {
                    minX = Math.min(minX, x);
                    maxX = Math.max(maxX, x);
                    minY = Math.min(minY, y);
                    maxY = Math.max(maxY, y);
                }
            }
        }
        if (maxX === -1) {
            return { minX: 0, maxX: 0, minY: 0, maxY: 0, width: 0, height: 0 };
        }
        return {
            minX,
            maxX,
            minY,
            maxY,
            width: maxX - minX + 1,
            height: maxY - minY + 1,
        };
    }
    // Check if all non-empty pixels are connected (flood fill from any pixel)
    isFullyConnected() {
        const nonEmpty = this.getNonEmptyPixels();
        if (nonEmpty.size === 0)
            return true;
        const visited = new Set();
        const start = nonEmpty.values().next().value;
        if (!start)
            return true;
        const [startX, startY] = start.split(',').map(Number);
        const queue = [[startX, startY]];
        while (queue.length > 0) {
            const [x, y] = queue.shift();
            const key = `${x},${y}`;
            if (visited.has(key))
                continue;
            if (!nonEmpty.has(key))
                continue;
            visited.add(key);
            // Check 4-connected neighbors
            const neighbors = [
                [x - 1, y],
                [x + 1, y],
                [x, y - 1],
                [x, y + 1],
            ];
            for (const [nx, ny] of neighbors) {
                const nkey = `${nx},${ny}`;
                if (!visited.has(nkey) && nonEmpty.has(nkey)) {
                    queue.push([nx, ny]);
                }
            }
        }
        return visited.size === nonEmpty.size;
    }
    // Clone the grid
    clone() {
        const newGrid = new Grid(this.width, this.height);
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                newGrid.setPixel(x, y, this.pixels[y][x]);
            }
        }
        return newGrid;
    }
    // Convert to binary array (for target comparison)
    toBinaryArray() {
        const binary = [];
        for (let y = 0; y < this.height; y++) {
            binary[y] = [];
            for (let x = 0; x < this.width; x++) {
                binary[y][x] = this.pixels[y][x] !== PixelType.Empty;
            }
        }
        return binary;
    }
    // Load from binary array
    fromBinaryArray(binary, defaultType = PixelType.Stem) {
        this.clear();
        for (let y = 0; y < Math.min(binary.length, this.height); y++) {
            for (let x = 0; x < Math.min(binary[y]?.length || 0, this.width); x++) {
                if (binary[y][x]) {
                    this.setPixel(x, y, defaultType);
                }
            }
        }
    }
    // Render to console (for debugging)
    toConsoleString() {
        const chars = {
            [PixelType.Empty]: '.',
            [PixelType.Stem]: '|',
            [PixelType.Branch]: '/',
            [PixelType.Leaf]: '*',
            [PixelType.Flower]: '@',
        };
        let result = '';
        for (let y = 0; y < this.height; y++) {
            for (let x = 0; x < this.width; x++) {
                result += chars[this.pixels[y][x]];
            }
            result += '\n';
        }
        return result;
    }
}
//# sourceMappingURL=grid.js.map