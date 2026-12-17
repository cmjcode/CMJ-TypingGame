mod commands;
mod state;

use commands::{load_progress, reset_progress, save_lesson_result, update_settings, ProgressStore};
use tauri::Manager;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_updater::Builder::new().build())
        .plugin(tauri_plugin_process::init())
        .setup(|app| {
            let store = ProgressStore::init(app.handle());
            app.manage(store);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            load_progress,
            save_lesson_result,
            update_settings,
            reset_progress
        ])
        .run(tauri::generate_context!())
        .expect("error while running CMJ-TypingGame");
}
