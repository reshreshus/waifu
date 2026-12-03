use std::fs::{self, OpenOptions};
use std::io::Write;
use std::path::{Path, PathBuf};
use tauri::Manager;
use uuid::Uuid;

pub fn initialize(app: &tauri::AppHandle) -> Result<PathBuf, String> {
    let app_data_dir = app.path().app_data_dir().map_err(|e| e.to_string())?;

    let storate_dir = app_data_dir.join("WAIfu");
    let workspaces_dir = storate_dir.join("workspaces");

    fs::create_dir_all(&workspaces_dir).map_err(|e| e.to_string())?;

    let personal_dir = workspaces_dir.join("Personal");

    fs::create_dir_all(&personal_dir).map_err(|e| e.to_string())?;

    Ok(storate_dir)
}

// fn get_or_create_id(id_file: &Path) -> Result<String, String> {
//     if id_file.exists() {
//         return read_id(id_file);
//     }
//     let id = Uuid::new_v4().to_string()
//     let mut file = OpenOptions::new().write(true).create_new(true).open(id_file).map_err(|e| format!("Failed to create ID file: {e}"))
// }

#[tauri::command]
pub fn initialize_storage(app: tauri::AppHandle) -> Result<String, String> {
    initialize(&app).map(|path| path.to_string_lossy().into_owned())
}
