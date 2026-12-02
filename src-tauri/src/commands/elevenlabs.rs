use keyring::Entry;
use reqwest::Client;
use serde_json::json;

const SERVICE: &str = "waifu";
const ELEVENLABS_MODEL: &str = "eleven_flash_v2_5";
const ELEVENLABS_VOICE: &str = "EoavQ3RzoyoFMoTeK1Vz";

#[tauri::command]
pub async fn speak_message(text: String) -> Result<Vec<u8>, String> {
    if text.trim().is_empty() {
        return Err("Message is empty".into());
    }

    // Retrieve API key from GNOME Keyring.
    let entry = Entry::new(SERVICE, "elevenlabs").map_err(|e| e.to_string())?;

    let api_key = entry
        .get_password()
        .map_err(|e| format!("ElevenLabs API key not found: {e}"))?;

    // Build ElevenLabs request.
    let client = Client::new();

    let response = client
        .post(format!(
            "https://api.elevenlabs.io/v1/text-to-speech/{}?output_format=mp3_44100_128",
            ELEVENLABS_VOICE
        ))
        .header("xi-api-key", api_key)
        .header("Content-Type", "application/json")
        .header("Accept", "audio/mpeg")
        .header("User-Agent", "WAIfu/1.0")
        .json(&json!({
            "text": text,
            "model_id": ELEVENLABS_MODEL
        }))
        .send()
        .await
        .map_err(|e| format!("ElevenLabs request failed: {e}"))?;

    // Preserve the actual ElevenLabs error response.
    let status = response.status();

    if !status.is_success() {
        let detail = response
            .text()
            .await
            .unwrap_or_else(|_| "Unknown error".into());

        return Err(format!("ElevenLabs HTTP {}: {}", status, detail));
    }

    // Return MP3 bytes to the frontend.
    let audio = response
        .bytes()
        .await
        .map_err(|e| format!("Failed to read audio: {e}"))?;

    if audio.is_empty() {
        return Err("ElevenLabs returned empty audio".into());
    }

    Ok(audio.to_vec())
}
