// Keep game coordinates in CSS pixels. Limit the cost of supersampling on large displays.
export function canvasSize(width, height, pixelRatio = 1) {
 const scale = Math.max(1, Math.min(pixelRatio, 2, Math.sqrt(4_194_304 / (width * height))));
 return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

const activeStates = new Set([
 'playing', 'portal', 'portalDepart', 'portalTransition', 'roomTransition', 'collapse', 'levelupIntro'
]);

export function shouldSimulate(state, roomTransition, cinematic) {
 if (state === 'paused' || state === 'settings') return false;
 // The destination can open a menu before a room's fade-in finishes.
 return activeStates.has(state) || !!roomTransition || !!cinematic;
}

// A state change, resized canvas or new destination always gets an immediate paint.
export function shouldPaint(state, elapsed, changed, active, reducedMotion) {
 if (active || changed) return true;
 if (reducedMotion) return false;
 if (state === 'worldselect') return elapsed >= 100;
 if (state === 'start') return elapsed >= 1000 / 30 - .5;
 return false;
}
