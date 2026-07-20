import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register once, module-side, so any component can `import { gsap, ScrollTrigger }`
// from here without worrying about double-registration.
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
