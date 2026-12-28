use rppal::gpio::{Gpio, OutputPin};
use rppal::pwm::{Channel, Polarity, Pwm};

const RELAY_PIN: u8 = 18;
const PWM_HZ: f64 = 1000.0;

#[derive(Default)]
pub struct Lamp {
    relay: Option<OutputPin>,
    pwm: Option<Pwm>,
}

impl Lamp {
    pub fn apply(&mut self, level: u8) -> Result<(), String> {
        if self.relay.is_none() {
            let pin = Gpio::new()
                .and_then(|gpio| gpio.get(RELAY_PIN))
                .map_err(|err| format!("GPIO {RELAY_PIN}: {err}"))?;
            self.relay = Some(pin.into_output_low());
        }
        let relay = self.relay.as_mut().ok_or("继电器不可用")?;
        if level == 0 {
            relay.set_low();
            if let Some(pwm) = &self.pwm {
                pwm.disable().map_err(|err| err.to_string())?;
            }
            return Ok(());
        }

        // 先设置占空比，避免继电器接通时短暂沿用上次的亮度。
        if self.pwm.is_none() {
            let pwm = Pwm::with_frequency(Channel::Pwm0, PWM_HZ, 0.0, Polarity::Normal, false)
                .map_err(|err| format!("PWM0: {err}"))?;
            self.pwm = Some(pwm);
        }
        let pwm = self.pwm.as_ref().ok_or("PWM 不可用")?;
        pwm.set_duty_cycle(f64::from(level) / 100.0)
            .and_then(|_| pwm.enable())
            .map_err(|err| format!("PWM0: {err}"))?;
        relay.set_high();
        Ok(())
    }
}
