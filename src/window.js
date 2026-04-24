import GObject from 'gi://GObject';
import Adw from 'gi://Adw?version=1';
import GLib from 'gi://GLib';

const thisFile = GLib.filename_from_uri(import.meta.url)[0];
const uiPath = GLib.build_filenamev([GLib.path_get_dirname(thisFile), 'window.ui']);
const [, template] = GLib.file_get_contents(uiPath);

export const Window = GObject.registerClass({
    GTypeName: 'SnapbackWindow',
    Template: template,
    InternalChildren: ['greeting'],
}, class Window extends Adw.ApplicationWindow {
    constructor(params) {
        super(params);
    }
});
