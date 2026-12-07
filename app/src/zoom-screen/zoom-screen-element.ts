import { ZOOM_SCREEN_CLASS, ZoomScreen } from './zoom-screen';

export class ZoomScreenElement extends HTMLElement {
    private readonly zoom = new ZoomScreen(this);

    connectedCallback(): void {
        this.classList.add(ZOOM_SCREEN_CLASS, 'text-small');
    }

    open(origin: HTMLElement): void {
        this.zoom.open(origin);
    }

    close(): void {
        this.zoom.close();
    }

    protected readonly onBack = (event: Event) => {
        event.preventDefault();
        this.close();
    };
}
