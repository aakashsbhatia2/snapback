import { Application } from './application.js';

export function main(argv) {
    const app = new Application();
    return app.runAsync(argv);
}
