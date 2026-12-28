export function normalizePhone(value) { const n=String(value||'').replace(/[\s()-]/g,''); const m=n.match(/^(?:\+91|91)?([6-9]\d{9})$/); return m ? '+91'+m[1] : null; }
export function validate(data,audio){
 const errors=[]; if(!data.full_name?.trim() || data.full_name.trim().length>100) errors.push('Enter your full name (maximum 100 characters).');
 if(!/^\d+$/.test(String(data.age)) || +data.age<1 || +data.age>120) errors.push('Enter an age from 1 to 120.');
 if(!normalizePhone(data.phone_number)) errors.push('Enter a valid Indian mobile number.');
 if(!data.city?.trim() || data.city.trim().length>100) errors.push('Enter your city (maximum 100 characters).');
 if((data.village||'').length>100) errors.push('Village must be 100 characters or fewer.');
 if(!['text','voice'].includes(data.requirement_type)) errors.push('Choose a requirement type.');
 if(data.requirement_type==='text' && (!data.requirement_text?.trim() || data.requirement_text.length>2000)) errors.push('Enter your requirement (maximum 2,000 characters).');
 if(data.requirement_type==='voice' && (!audio || audio.size===0)) errors.push('Record or upload a voice message.');
 if(audio && data.requirement_type==='voice' && (audio.size>8*1024*1024 || !allowedMime(audio.type))) errors.push('Choose a supported audio file smaller than 8 MB.');
 if(data.requirement_type==='voice' && (!Number.isFinite(+data.voice_duration_seconds) || +data.voice_duration_seconds<=0 || +data.voice_duration_seconds>120)) errors.push('Audio duration must be between 1 and 120 seconds.');
 if((data.additional_requirements||'').length>2000) errors.push('Additional information must be 2,000 characters or fewer.');
 if(data.consent_given!==true) errors.push('Please agree to share your enquiry details.'); return errors;
}
export function allowedMime(type){return ['audio/webm','audio/mp4','audio/ogg','audio/mpeg','audio/aac','audio/wav','audio/x-wav'].includes((type||'').split(';')[0]);}
