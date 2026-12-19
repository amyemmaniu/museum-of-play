/* A reading progress bar across the top of the page. It grows from the left edge as the user scrolls down: empty at the
top of the page, full at the bottom. The bar is styled by .scroll-progress in blog-post.scss. */
/* A color of the rainbow and where it starts along the bar */
interface GradientStop {
	stop: number;
	color: string;
}

// The rainbow's colors and where each one starts along the bar, in percent
const gradient: GradientStop[] = [
	{ stop: 0, color: "#FF0000" },
	{ stop: 20, color: "#FF8800" },
	{ stop: 40, color: "#FFFF00" },
	{ stop: 60, color: "#00CC44" },
	{ stop: 80, color: "#0088FF" },
	{ stop: 100, color: "#8800FF" },
];

// The progress bar element
const bar: HTMLDivElement = document.createElement("div");
bar.className = "scroll-progress";
bar.setAttribute("aria-hidden", "true");
bar.style.background = `linear-gradient(to right, ${gradient.map(({ stop, color }) => `${color} ${stop}%`).join(", ")})`;
document.body.appendChild(bar);

// How far down the page the user is: 0 at the top, 1 when the bottom of the page is in view
function getScrollFraction(): number {
	// How far the page can scroll in total, in pixels
	const scrollableHeight = document.documentElement.scrollHeight - window.innerHeight;
	if (scrollableHeight <= 0) {
		return 0;
	}
	return Math.min(1, Math.max(0, window.scrollY / scrollableHeight));
}

// Whether a bar update is already waiting for the next frame
let updateScheduled = false;
function updateBar(): void {
	updateScheduled = false;
	// Hides the right-hand part of the bar that the user hasn't scrolled through yet
	bar.style.clipPath = `inset(0 ${(1 - getScrollFraction()) * 100}% 0 0)`;
}

// Scroll events fire faster than the screen refreshes, so the bar is updated at most once per frame
function requestUpdate(): void {
	if (!updateScheduled) {
		updateScheduled = true;
		window.requestAnimationFrame(updateBar);
	}
}

window.addEventListener("scroll", requestUpdate, { passive: true });
window.addEventListener("resize", requestUpdate);
updateBar();
