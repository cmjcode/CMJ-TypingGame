use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::Path;

pub const HAT_MILESTONES: &[(&str, u32)] = &[
    ("crown", 3),
    ("explorer", 6),
    ("party", 12),
    ("bowtie", 18),
    ("glasses", 27),
    ("cape", 36),
];

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct LessonRecord {
    pub stars: u8,
    pub best_accuracy: f32,
    pub best_wpm: f32,
    pub completed_count: u32,
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
#[serde(default)]
pub struct PlayerProgress {
    pub selected_mascot: String,
    pub equipped_hat: Option<String>,
    pub unlocked_hats: Vec<String>,
    pub language: String,
    pub sound_enabled: bool,
    pub voice_enabled: bool,
    pub lessons: HashMap<String, LessonRecord>,
}

impl Default for PlayerProgress {
    fn default() -> Self {
        Self {
            selected_mascot: "keycap".to_string(),
            equipped_hat: None,
            unlocked_hats: Vec::new(),
            language: "en".to_string(),
            sound_enabled: true,
            voice_enabled: true,
            lessons: HashMap::new(),
        }
    }
}

#[derive(Debug, Clone, Serialize, Deserialize, PartialEq)]
pub struct SaveOutcome {
    pub progress: PlayerProgress,
    pub newly_unlocked_hats: Vec<String>,
    pub total_stars: u32,
}

impl PlayerProgress {
    pub fn total_stars(&self) -> u32 {
        self.lessons.values().map(|r| r.stars as u32).sum()
    }

    pub fn record_lesson_result(
        &mut self,
        lesson_id: String,
        stars: u8,
        accuracy: f32,
        wpm: f32,
    ) -> Vec<String> {
        let clamped_stars = stars.min(3);
        let clamped_acc = accuracy.clamp(0.0, 100.0);
        let clamped_wpm = wpm.max(0.0);

        let entry = self.lessons.entry(lesson_id).or_insert(LessonRecord {
            stars: 0,
            best_accuracy: 0.0,
            best_wpm: 0.0,
            completed_count: 0,
        });

        entry.stars = entry.stars.max(clamped_stars);
        entry.best_accuracy = entry.best_accuracy.max(clamped_acc);
        entry.best_wpm = entry.best_wpm.max(clamped_wpm);
        entry.completed_count = entry.completed_count.saturating_add(1);

        let total = self.total_stars();
        let mut newly_unlocked = Vec::new();
        for (hat_id, required_stars) in HAT_MILESTONES {
            if total >= *required_stars && !self.unlocked_hats.iter().any(|h| h == hat_id) {
                self.unlocked_hats.push((*hat_id).to_string());
                newly_unlocked.push((*hat_id).to_string());
            }
        }
        newly_unlocked
    }

    pub fn update_settings(
        &mut self,
        selected_mascot: String,
        equipped_hat: Option<String>,
        language: String,
        sound_enabled: bool,
        voice_enabled: bool,
    ) {
        if matches!(
            selected_mascot.as_str(),
            "keycap" | "monkey" | "panda" | "frog" | "elephant"
        ) {
            self.selected_mascot = selected_mascot;
        }

        if let Some(hat) = equipped_hat {
            if self.unlocked_hats.iter().any(|h| h == &hat) {
                self.equipped_hat = Some(hat);
            }
        } else {
            self.equipped_hat = None;
        }

        if matches!(language.as_str(), "en" | "id") {
            self.language = language;
        }

        self.sound_enabled = sound_enabled;
        self.voice_enabled = voice_enabled;
    }
}

pub fn load_progress_from_path(path: &Path) -> PlayerProgress {
    match fs::read_to_string(path) {
        Ok(content) => serde_json::from_str::<PlayerProgress>(&content).unwrap_or_default(),
        Err(_) => PlayerProgress::default(),
    }
}

pub fn save_progress_atomic(path: &Path, progress: &PlayerProgress) -> Result<(), String> {
    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).map_err(|e| format!("failed to create app data dir: {e}"))?;
    }

    let tmp_path = path.with_extension("json.tmp");
    let json = serde_json::to_string_pretty(progress)
        .map_err(|e| format!("failed to serialize progress: {e}"))?;

    fs::write(&tmp_path, json).map_err(|e| format!("failed to write temp progress file: {e}"))?;
    fs::rename(&tmp_path, path)
        .map_err(|e| format!("failed to commit progress file atomically: {e}"))?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::time::{SystemTime, UNIX_EPOCH};

    fn unique_temp_file(name: &str) -> std::path::PathBuf {
        let nanos = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_nanos();
        std::env::temp_dir().join(format!("CMJ-TypingGame-test-{name}-{nanos}.json"))
    }

    #[test]
    fn default_progress_starts_clean() {
        let p = PlayerProgress::default();
        assert_eq!(p.selected_mascot, "keycap");
        assert_eq!(p.equipped_hat, None);
        assert!(p.unlocked_hats.is_empty());
        assert_eq!(p.language, "en");
        assert!(p.sound_enabled);
        assert!(p.voice_enabled);
        assert_eq!(p.total_stars(), 0);
    }

    #[test]
    fn merges_best_scores_and_unlocks_hats_at_star_milestones() {
        let mut p = PlayerProgress::default();
        let unlocked1 = p.record_lesson_result("cub-1".into(), 3, 96.5, 14.0);
        assert_eq!(unlocked1, vec!["crown".to_string()]);
        assert_eq!(p.total_stars(), 3);

        // Replaying with lower stars keeps best stars & accuracy
        let unlocked2 = p.record_lesson_result("cub-1".into(), 1, 80.0, 20.0);
        assert!(unlocked2.is_empty());
        let rec = p.lessons.get("cub-1").unwrap();
        assert_eq!(rec.stars, 3);
        assert_eq!(rec.best_accuracy, 96.5);
        assert_eq!(rec.best_wpm, 20.0);
        assert_eq!(rec.completed_count, 2);

        // Reaching 6 stars unlocks explorer hat
        let unlocked3 = p.record_lesson_result("cub-2".into(), 3, 100.0, 18.0);
        assert_eq!(unlocked3, vec!["explorer".to_string()]);
        assert_eq!(p.total_stars(), 6);
    }

    #[test]
    fn atomic_save_and_corrupted_file_fallback() {
        let path = unique_temp_file("atomic");
        let mut p = PlayerProgress::default();
        p.record_lesson_result("exp-1".into(), 3, 99.0, 25.0);
        p.update_settings(
            "panda".into(),
            Some("crown".into()),
            "id".into(),
            true,
            false,
        );

        save_progress_atomic(&path, &p).expect("atomic save succeeds");
        let loaded = load_progress_from_path(&path);
        assert_eq!(loaded, p);

        // Corrupted JSON falls back cleanly to default instead of crashing
        fs::write(&path, "{not-valid-json").unwrap();
        let recovered = load_progress_from_path(&path);
        assert_eq!(recovered, PlayerProgress::default());

        let _ = fs::remove_file(&path);
    }
}
