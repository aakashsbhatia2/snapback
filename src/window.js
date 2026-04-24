import GObject from 'gi://GObject';
import Adw from 'gi://Adw?version=1';
import Gtk from 'gi://Gtk?version=4.0';
import GLib from 'gi://GLib';

const thisFile = GLib.filename_from_uri(import.meta.url)[0];
const uiPath = GLib.build_filenamev([GLib.path_get_dirname(thisFile), 'window.ui']);
const [, template] = GLib.file_get_contents(uiPath);

export const Window = GObject.registerClass({
    GTypeName: 'SnapbackWindow',
    Template: template,
    InternalChildren: ['main_stack', 'folders_group'],
}, class Window extends Adw.ApplicationWindow {
    constructor(params) {
        super(params);
        this.refresh();
    }

    getStatePath() {
        const dataDir = GLib.build_filenamev([GLib.get_user_data_dir(), 'snapback']);
        GLib.mkdir_with_parents(dataDir, 0o755);
        return GLib.build_filenamev([dataDir, 'state.json']);
    }

    getDefaultState() {
        return { folders: [] };
    }

    loadState() {
        const statePath = this.getStatePath();
        if (!GLib.file_test(statePath, GLib.FileTest.EXISTS)) return this.getDefaultState();
        try {
            const [, contents] = GLib.file_get_contents(statePath);
            const parsed = JSON.parse(new TextDecoder().decode(contents));
            return { ...this.getDefaultState(), ...parsed };
        } catch (e) {
            logError(e, 'state.json unreadable — starting fresh');
            return this.getDefaultState();
        }
    }

    refresh() {
        const { folders } = this.loadState();

        if (this._rows) {
            for (const row of this._rows) this._folders_group.remove(row);
        }
        this._rows = [];

        for (const path of folders) {
            const row = new Adw.ActionRow({
                title: GLib.markup_escape_text(path, -1),
            });
            row.add_prefix(new Gtk.Image({ icon_name: 'folder-symbolic' }));

            const removeBtn = new Gtk.Button({
                icon_name: 'user-trash-symbolic',
                valign: Gtk.Align.CENTER,
                tooltip_text: 'Remove folder',
            });
            removeBtn.add_css_class('flat');
            removeBtn.connect('clicked', () => this.removeFolder(path));
            row.add_suffix(removeBtn);

            this._folders_group.add(row);
            this._rows.push(row);
        }

        this._main_stack.set_visible_child_name(folders.length === 0 ? 'empty' : 'list');
    }

    on_select_folders_clicked(_button) {
        const dialog = new Gtk.FileDialog({
            title: 'Select folders to back up',
        });

        dialog.select_multiple_folders(this, null, (source, result) => {
            let folders;
            try {
                folders = source.select_multiple_folders_finish(result);
            } catch (e) {
                if (e.matches(Gtk.DialogError, Gtk.DialogError.DISMISSED)) return;
                logError(e);
                return;
            }

            const n = folders.get_n_items();
            const paths = [];
            for (let i = 0; i < n; i++) {
                paths.push(folders.get_item(i).get_path());
            }
            this.saveFolders(paths);
        });
    }

    saveFolders(newPaths) {
        const state = this.loadState();
        state.folders = Array.from(new Set([...state.folders, ...newPaths]));
        this.writeState(state);
    }

    removeFolder(path) {
        const state = this.loadState();
        state.folders = state.folders.filter(p => p !== path);
        this.writeState(state);
    }

    writeState(state) {
        GLib.file_set_contents(this.getStatePath(), JSON.stringify(state, null, 2));
        this.refresh();
    }
});
