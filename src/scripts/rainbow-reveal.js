// The canvas the user draws the rainbow on
const canvas = document.querySelector(".rainbow-reveal");
// The canvas's 2D drawing tools
const context = canvas.getContext("2d");

// Match the canvas's drawing size to its size on screen, so the brush isn't stretched or blurry
const canvasSize = canvas.getBoundingClientRect();
canvas.width = canvasSize.width;
canvas.height = canvasSize.height;

// Brush settings
context.lineWidth = 10;
context.lineCap = "round";
context.lineJoin = "round";

/* One rainbow gradient spans the whole canvas, left to right. The brush strokes use it as their color,
so each stroke reveals the part of the rainbow that lies underneath it instead of carrying its own colors. */
const gradient = context.createLinearGradient(0, 0, canvas.width, 0);
gradient.addColorStop(0, "#FF0000");
gradient.addColorStop(0.2, "#FF8800");
gradient.addColorStop(0.4, "#FFFF00");
gradient.addColorStop(0.6, "#00CC44");
gradient.addColorStop(0.8, "#0088FF");
gradient.addColorStop(1, "#8800FF");
context.strokeStyle = gradient;

// Remember previous mouse coordinates
let lastX = null;
let lastY = null;

// Listen for mouse movement
canvas.addEventListener("pointermove", (event) => {
	// The canvas's position and size on screen
	const rect = canvas.getBoundingClientRect();
	// The x position of the pointer on the canvas, in the canvas's drawing pixels
	const currentX = (event.clientX - rect.left) * (canvas.width / rect.width);
	// The y position of the pointer on the canvas, in the canvas's drawing pixels
	const currentY = (event.clientY - rect.top) * (canvas.height / rect.height);

	// Only draw if we have a previous mouse position
	if (lastX !== null && lastY !== null) {
			// Draw the line; it takes its color from the canvas-wide gradient above
		context.beginPath();
		context.moveTo(lastX, lastY);
		context.lineTo(currentX, currentY);
		context.stroke();
	}
	// Update previous mouse position
	lastX = currentX;
	lastY = currentY;
});

// Reset coordinates when mouse leaves canvas
canvas.addEventListener("pointerleave", () => {
    lastX = null;
    lastY = null;
});