import {config} from './config.js';

export function formatDemoMessage(data) {
  const requirement = data.requirement_type === 'voice'
    ? 'Voice message — please download the original recording and attach it manually in WhatsApp. Audio is not attached by this link.'
    : data.requirement_text;
  return `🙏 NEW PUROHIT SERVICE ENQUIRY\n\nName: ${data.full_name}\n\nAge: ${data.age}\n\nMobile Number: ${data.phone_number}\n\nCity: ${data.city}\n\nVillage: ${data.village?.trim() || 'Not Provided'}\n\nRequirement: ${requirement}\n\nAdditional Requirements: ${data.additional_requirements?.trim() || 'None'}`;
}

export function whatsappUrl(data, number = config.manualWhatsAppNumber) {
  const destination = String(number || '').replace(/^\+/, '');
  if (!/^91[6-9]\d{9}$/.test(destination)) throw Error('WhatsApp demonstration destination is not configured.');
  return `https://wa.me/${destination}?text=${encodeURIComponent(formatDemoMessage(data))}`;
}

export function recordingFilename(mime) {
  const extension = {'audio/webm':'webm','audio/mp4':'m4a','audio/ogg':'ogg','audio/mpeg':'mp3','audio/aac':'aac','audio/wav':'wav','audio/x-wav':'wav'}[String(mime).split(';')[0]];
  return 'purohit-voice-message.' + (extension || 'audio');
}
