import {whatsappUrl,recordingFilename} from './whatsapp.js';
import {config} from './config.js';import {validate} from './validation.js';import {VoiceRecorder} from './recorder.js';import {submitEnquiry} from './api.js';
const $=id=>document.getElementById(id);const paths=['M5 25h26M9 25c0-8 18-8 18 0M18 19c-8-5 2-8 0-14M14 12c-4 4-2 6 0 7','M18 4v5M18 27v5M4 18h5M27 18h5M9 9l3 3M24 24l3 3M9 27l3-3M24 12l3-3M18 11a7 7 0 1 0 0 14 7 7 0 0 0 0-14','M4 17L18 5l14 12M8 15v16h20V15M15 31V21h6v10','M6 14a7 7 0 1 0 14 0 7 7 0 1 0-14 0M16 22a7 7 0 1 0 14 0 7 7 0 1 0-14 0','M6 8h24v23H6zM6 14h24M12 4v7M24 4v7M12 20h2M21 20h2M12 25h2M21 25h2','M18 5l4 9 10 4-10 4-4 10-4-10-10-4 10-4z'];
[['Daily Pooja','నిత్య పూజలు'],['Muhurtham','శుభ ముహూర్తాలు'],['Gruhapravesam','గృహప్రవేశం'],['Marriage','వివాహాలు'],['Panchangam','పంచాంగం'],['Other Rituals','ఇతర శుభకార్యాలు']].forEach(([en,te],i)=>{const card=document.createElement('div');card.className='service';card.innerHTML=`<svg viewBox="0 0 36 36" aria-hidden="true"><path d="${paths[i]}"/></svg><b>${en}</b><small lang="te">${te}</small>`;$('services').append(card)});
const img=$('ganesha');img.onload=()=>{img.hidden=false;$('art-pending').hidden=true};if(img.complete&&img.naturalWidth)img.onload();
if(!config.submitUrl)$('configuration').textContent='Client demo: enquiries are not saved to a database. Submit opens a WhatsApp draft; review it and press Send manually. Voice recordings must be downloaded and attached manually.';
const form=$('enquiry-form');let pending=false,key=crypto.randomUUID();const recorder=new VoiceRecorder(message=>{$('record-status').textContent=message;$('record').classList.toggle('recording',recorder.recording);$('record').setAttribute('aria-label',recorder.recording?'Stop voice recording':'Start voice recording');$('timer').textContent=`${String(Math.floor(recorder.duration/60)).padStart(2,'0')}:${String(recorder.duration%60).padStart(2,'0')} / 02:00`;$('playback').hidden=!recorder.blob;$('delete-recording').hidden=!recorder.blob;$('download-recording').hidden=!recorder.blob;$('voice-sharing-notice').hidden=!recorder.blob;if(recorder.url){$('download-recording').href=recorder.url;$('download-recording').download=recordingFilename(recorder.blob.type);}else{$('download-recording').removeAttribute('href');}if(recorder.url&&$('playback').getAttribute('src')!==recorder.url)$('playback').src=recorder.url;if(!recorder.blob)$('playback').removeAttribute('src')});
form.querySelectorAll('[name=requirement_type]').forEach(r=>r.addEventListener('change',()=>{const voice=r.value==='voice';$('text-panel').hidden=voice;$('voice-panel').hidden=!voice;if(!voice)recorder.stop()}));$('record').onclick=()=>recorder.recording?recorder.stop():recorder.start();$('delete-recording').onclick=()=>{recorder.clear();$('audio-file').value=''};$('audio-file').onchange=async e=>{try{await recorder.upload(e.target.files[0])}catch(err){$('record-status').textContent=err.message;e.target.value=''}};$('message').oninput=()=>{$('count').textContent=`${$('message').value.length} / 2,000`};window.addEventListener('pagehide',()=>recorder.stop());document.addEventListener('visibilitychange',()=>{if(document.hidden&&recorder.recording)recorder.stop()});
function showManualWhatsApp(data) {
 const link=$('manual-whatsapp');link.href=whatsappUrl(data);link.hidden=false;
 return link.href;
}

form.onsubmit=async e=>{
 e.preventDefault();
 if(pending)return;
 if(recorder.recording||recorder.busy){$('form-status').textContent='Stop the recording and preview it before submitting.';return;}
 const data=Object.fromEntries(new FormData(form));
 data.consent_given=form.elements.consent_given.checked;
 data.voice_duration_seconds=recorder.duration;
 const errors=validate(data,recorder.blob);
 if(data.website)errors.push('Invalid submission.');
 if(errors.length){$('form-status').textContent=errors.join(' ');$('form-status').focus();return;}
 pending=true;
 const button=form.querySelector('.submit');button.disabled=true;
 if(!config.submitUrl){
   try{
     const url=showManualWhatsApp(data);
     $('form-status').textContent='Demo only — your enquiry has not been saved to a database. WhatsApp opens with a draft; review it and press Send manually. Nothing has been sent automatically.'+(data.requirement_type==='voice'?' Download the original audio above and attach it manually in WhatsApp. The recording is preserved on this page.':'');
     // Keep this in the original click handler so browsers allow the new tab.
     // The visible link remains available if pop-ups or WhatsApp are unavailable.
     window.open(url,'_blank','noopener,noreferrer');
   }catch(err){$('form-status').textContent=err.message;}
   finally{setTimeout(()=>{pending=false;button.disabled=false;},1000);$('form-status').focus();}
   return;
 }
 button.textContent='Submitting… / పంపుతున్నాము';$('form-status').textContent='Securely sending your enquiry…';
 try{
   const result=await submitEnquiry(data,recorder.blob,key);
   $('form-status').textContent=`Thank you! Your enquiry has been received. ధన్యవాదాలు! మీ అభ్యర్థన స్వీకరించబడింది. Reference: ${result.enquiry_reference}`;
   if(result.whatsapp_status==='not_configured'&&config.manualWhatsAppNumber){showManualWhatsApp(data);$('form-status').textContent+=' Automatic WhatsApp notifications are not configured. Use the link below and press Send manually.';}
   if(data.requirement_type==='text'){
     form.reset();$('text-panel').hidden=false;$('voice-panel').hidden=true;$('count').textContent='0 / 2,000';
   }
   // Preserve the original voice recording for download/manual sharing after saving.
   key=crypto.randomUUID();
 }catch(err){$('form-status').textContent=err.name==='TimeoutError'?'Connection timed out. Retry to check your submission safely.':err.message;}
 finally{pending=false;button.disabled=false;button.textContent='Submit Enquiry / పంపండి ↗';$('form-status').focus();}
};
