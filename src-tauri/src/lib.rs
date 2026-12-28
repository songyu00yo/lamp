use std::sync::Mutex;
use tauri::State;

#[cfg(all(target_os = "linux", any(target_arch = "arm", target_arch = "aarch64")))]
mod gpio;

#[cfg(all(target_os = "linux", any(target_arch = "arm", target_arch = "aarch64")))]
use gpio::Lamp;

#[cfg(not(all(target_os = "linux", any(target_arch = "arm", target_arch = "aarch64"))))]
use simulation::Lamp;

#[cfg(any(
    test,
    not(all(target_os = "linux", any(target_arch = "arm", target_arch = "aarch64")))
))]
mod simulation {
    #[derive(Default)]
    pub struct Lamp {
        pub brightness: u8,
    }

    impl Lamp {
        pub fn apply(&mut self, level: u8) -> Result<(), String> {
            self.brightness = level;
            Ok(())
        }
    }
}

fn checked_level(level: u8) -> Result<u8, String> {
    if level > 100 {
        return Err(format!("亮度 {level} 超出 0–100 的范围"));
    }
    Ok(level)
}

#[tauri::command]
fn set_brightness(brightness: u8, state: State<'_, Mutex<Lamp>>) -> Result<(), String> {
    let level = checked_level(brightness)?;
    let mut lamp = state.lock().map_err(|_| "灯控状态不可用")?;
    lamp.apply(level)
}

pub fn run() {
    tauri::Builder::default()
        .manage(Mutex::new(Lamp::default()))
        .invoke_handler(tauri::generate_handler![set_brightness])
        .run(tauri::generate_context!())
        .expect("Lamp 启动失败");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn accepts_only_percentages() {
        for value in 0..=u8::MAX {
            assert_eq!(checked_level(value).ok(), (value <= 100).then_some(value));
        }
    }

    #[test]
    fn simulator_tracks_the_last_command() {
        let mut lamp = simulation::Lamp::default();
        for level in [100, 35, 35, 1, 0] {
            lamp.apply(level).unwrap();
            assert_eq!(lamp.brightness, level);
        }
    }
}
