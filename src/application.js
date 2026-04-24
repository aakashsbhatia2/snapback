import GObject from 'gi://GObject';
import Adw from 'gi://Adw?version=1';
import { Window } from './window.js';

export const Application = GObject.registerClass(
class Application extends Adw.Application {
    constructor() {
        super({ application_id: 'com.example.Snapback' });
    }

    vfunc_activate() {
        let win = this.active_window;
        if (!win) win = new Window({ application: this });
        win.present();
    }
});
