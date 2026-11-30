use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use std::time::{SystemTime, UNIX_EPOCH};
use tauri::{AppHandle, Manager};
use tauri_plugin_store::StoreExt;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct OpenRouterModel {
    pub id: String,
    pub name: String,
    pub context_length: Option<u64>,
}

#[derive(Deserialize)]
struct OpenRouterResponse {
    data: Vec<OpenRouterModel>,
}

#[derive(Serialize, Deserialize)]
struct CacheEntry {
    models: Vec<OpenRouterModel>,
    timestamp: u64,
}

const CACHE_KEY: &str = "cache";
const CACHE_TTL_SECS: u64 = 3000;

#[tauri::command]
async fn get_openrouter_models(app: AppHandle) -> Result<Vec<OpenRouterModel>, String> {
    // 1. Open Store (file name can be chosen freely)
    let store = app.store("models_cache.json").map_err(|e| e.to_string())?;

    // 2. Check cache
    if let Some(cached) = store.get(CACHE_KEY) {
        if let Ok(entry) = serde_json::from_value::<CacheEntry>(cached) {
            let now = SystemTime::now()
                .duration_since(UNIX_EPOCH)
                .unwrap()
                .as_secs();
            if now - entry.timestamp < CACHE_TTL_SECS {
                return Ok(entry.models);
            }
        }
    }

    // 3. Cache miss/expired → request API
    let resp = reqwest::get("https://openrouter.ai/api/v1/models")
        .await
        .map_err(|e| e.to_string())?
        .json::<OpenRouterResponse>()
        .await
        .map_err(|e| e.to_string())?;

    // 4. Write back to Store (must be serde_json::Value)
    let entry = CacheEntry {
        models: resp.data.clone(),
        timestamp: SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap()
            .as_secs(),
    };
    let value = serde_json::to_value(&entry).map_err(|e| e.to_string())?;
    store.set(CACHE_KEY.to_string(), value);
    store.save().map_err(|e| e.to_string())?; // Ensure write to disk

    Ok(resp.data)
}
