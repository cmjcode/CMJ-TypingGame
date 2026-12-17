use crate::state::{load_progress_from_path, save_progress_atomic, PlayerProgress, SaveOutcome};
use std::path::PathBuf;
use std::sync::Mutex;
use tauri::{AppHandle, Manager, State};

pub struct ProgressStore {
    pub path: PathBuf,
    pub state: Mutex<PlayerProgress>,
}

impl ProgressStore {
    pub fn init(app: &AppHandle) -> Self {
        let dir = app
            .path()
            .app_data_dir()
            .unwrap_or_else(|_| std::env::temp_dir().join("CMJ-TypingGame"));
        let path = dir.join("progress.json");
        let progress = load_progress_from_path(&path);
        Self {
            path,
            state: Mutex::new(progress),
        }
    }
}

#[tauri::command]
pub fn load_progress(store: State<'_, ProgressStore>) -> Result<PlayerProgress, String> {
    let guard = store
        .state
        .lock()
        .map_err(|_| "progress mutex poisoned".to_string())?;
    Ok(guard.clone())
}

#[tauri::command]
pub fn save_lesson_result(
    store: State<'_, ProgressStore>,
    lesson_id: String,
    stars: u8,
    accuracy: f32,
    wpm: f32,
) -> Result<SaveOutcome, String> {
    let mut guard = store
        .state
        .lock()
        .map_err(|_| "progress mutex poisoned".to_string())?;
    let newly_unlocked_hats = guard.record_lesson_result(lesson_id, stars, accuracy, wpm);
    save_progress_atomic(&store.path, &guard)?;
    let total_stars = guard.total_stars();
    Ok(SaveOutcome {
        progress: guard.clone(),
        newly_unlocked_hats,
        total_stars,
    })
}

#[tauri::command]
pub fn update_settings(
    store: State<'_, ProgressStore>,
    selected_mascot: String,
    equipped_hat: Option<String>,
    language: String,
    sound_enabled: bool,
    voice_enabled: bool,
) -> Result<PlayerProgress, String> {
    let mut guard = store
        .state
        .lock()
        .map_err(|_| "progress mutex poisoned".to_string())?;
    guard.update_settings(
        selected_mascot,
        equipped_hat,
        language,
        sound_enabled,
        voice_enabled,
    );
    save_progress_atomic(&store.path, &guard)?;
    Ok(guard.clone())
}

#[tauri::command]
pub fn reset_progress(store: State<'_, ProgressStore>) -> Result<PlayerProgress, String> {
    let mut guard = store
        .state
        .lock()
        .map_err(|_| "progress mutex poisoned".to_string())?;
    *guard = PlayerProgress::default();
    save_progress_atomic(&store.path, &guard)?;
    Ok(guard.clone())
}
